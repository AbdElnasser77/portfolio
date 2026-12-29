import { afterEach, describe, expect, it, vi } from "vitest";
import { CLEARING, GROWING, MAX_DENSITY, MOST_PIECES, bufferSize, clampStep, fade, gridSize, growth, keepFor, median, nextTier } from "@/lib/smoke/math";
import { plume } from "@/lib/smoke/plume";
import { FRAGMENTS, MAX_SPLATS, VERTEX } from "@/lib/smoke/shaders";
import { begin, emit, gust, listen, puff, smokeSwitch } from "@/lib/smoke/signals";

describe("fading", () => {
  const secondsToClear = (fps: number, speed = 1) => {
    let density = MAX_DENSITY;
    let frames = 0;
    while (density > 0 && frames < 10_000) {
      density = fade(density, keepFor(1 / fps, speed));
      frames++;
    }
    return frames / fps;
  };

  it("ends within five seconds, so the page can go back to sleep", () => {
    expect(secondsToClear(60)).toBeLessThan(5);
    expect(secondsToClear(60)).toBeGreaterThan(3);
  });

  it("takes as long at 30 frames a second as at 120", () => {
    expect(secondsToClear(30)).toBeCloseTo(secondsToClear(120), 1);
  });

  it("clears completely in the time it gets when the smoke is switched off", () => {
    expect(secondsToClear(60, CLEARING.speed)).toBeLessThan(CLEARING.seconds);
  });
});

describe("the trail", () => {
  it("starts as thin as the pointer's tip and only gets wider", () => {
    const widths = Array.from({ length: 21 }, (_, i) => growth((GROWING * i) / 20, 1).radius);
    // In a window 800 pixels high, a few pixels against a cloud.
    expect(widths[0] * 800).toBeLessThan(4);
    expect(widths[20] * 800).toBeGreaterThan(25);
    widths.slice(1).forEach((width, i) => expect(width).toBeGreaterThan(widths[i]));
  });

  it("stays thin close to a pointer that moves slowly or stops", () => {
    expect(growth(GROWING, 0).radius).toBe(growth(0, 0).radius);
    expect(growth(GROWING, 0.02).radius).toBeLessThan(growth(GROWING, 1).radius / 2);
  });

  it("adds the same smoke in the end, however many frames that takes", () => {
    const total = (fps: number) => {
      let sum = 0;
      for (let age = 1 / fps; age < GROWING; age += 1 / fps) sum += growth(age, 1).share / fps;
      return sum;
    };
    expect(total(1000)).toBeCloseTo(1, 1);
    for (const fps of [30, 60]) expect(Math.abs(total(fps) - 1)).toBeLessThan(0.15);
  });

  it("stops adding smoke once it has grown", () => {
    expect(growth(GROWING, 1).share).toBe(0);
    expect(growth(GROWING * 5, 1).radius).toBe(growth(GROWING, 1).radius);
  });
});

describe("the hero's smoke", () => {
  const wide = { left: 100, top: 90, width: 1200, height: 800 };
  const narrow = { left: 0, top: 140, width: 390, height: 1100 };
  const seconds = Array.from({ length: 400 }, (_, i) => i / 4);

  it("starts from nothing", () => {
    for (const s of plume(0, wide, 900)) expect(s.density).toBe(0);
  });

  it("never stops for long, and never blows harder than the air may move", () => {
    for (const box of [wide, narrow]) {
      for (const t of seconds.slice(8)) {
        const splats = plume(t, box, 900);
        expect(splats.reduce((sum, s) => sum + s.density, 0)).toBeGreaterThan(0.3);
        for (const { wind } of splats) if (wind) expect(Math.hypot(...wind.speed)).toBeLessThan(4);
      }
    }
  });

  it("rises from the lower edge of the hero, or of the window while the hero is longer", () => {
    for (const t of seconds) {
      for (const { from } of plume(t, wide, 1000)) expect(from[1]).toBeCloseTo(0.11, 0.9);
      for (const { from } of plume(t, narrow, 844)) expect(Math.abs(from[1])).toBeLessThan(0.05);
    }
  });

  it("leaves room for the pointer's trail and for the letters that go up in smoke", () => {
    expect(plume(5, wide, 900).length + MOST_PIECES).toBeLessThanOrEqual(MAX_SPLATS - 7);
  });
});

describe("time steps", () => {
  it("stay sensible after a pause, a first frame or a clock that jumps back", () => {
    expect(clampStep(16)).toBeCloseTo(0.016);
    expect(clampStep(60_000)).toBeCloseTo(1 / 30);
    expect(clampStep(0)).toBeCloseTo(1 / 120);
    expect(clampStep(-5)).toBeCloseTo(1 / 120);
    expect(clampStep(NaN)).toBeCloseTo(1 / 120);
  });
});

describe("sizes", () => {
  it("keep the short side fixed whichever way the screen is held", () => {
    expect(gridSize(16 / 9, 128)).toEqual({ width: 228, height: 128 });
    expect(gridSize(0.5, 128)).toEqual({ width: 128, height: 256 });
  });

  it("draw fewer pixels than the screen has, with a limit on huge screens", () => {
    expect(bufferSize(1920, 1080, 0.5)).toEqual({ width: 960, height: 540 });
    expect(bufferSize(3840, 2160, 0.5)).toEqual({ width: 1280, height: 720 });
    expect(bufferSize(0, 0, 0.5)).toEqual({ width: 1, height: 1 });
  });
});

describe("keeping up", () => {
  it("steps down on slow computers and never back up", () => {
    expect(nextTier("high", 17)).toBe("high");
    expect(nextTier("high", 30)).toBe("low");
    expect(nextTier("low", 10)).toBe("low");
    expect(nextTier("low", 50)).toBe("off");
    expect(nextTier("off", 10)).toBe("off");
  });

  it("carries on when a phone saves battery by drawing every 33 ms", () => {
    expect(nextTier("low", 33.4)).toBe("low");
  });

  it("isn't fooled by a single slow frame", () => {
    expect(median([16, 16, 400, 17, 16])).toBe(16);
    expect(median([10, 20])).toBe(15);
  });
});

describe("the shaders", () => {
  it.each(Object.entries({ vertex: VERTEX, ...FRAGMENTS }))("%s starts with its version", (_name, source) => {
    expect(source.startsWith("#version 300 es\n")).toBe(true);
  });

  it.each(Object.entries(FRAGMENTS))("%s calculates precisely on phones too", (_name, source) => {
    expect(source).toContain("precision highp float;");
    expect(source).toContain("precision highp sampler2D;");
  });
});

describe("asking for smoke", () => {
  it("does nothing while there is no smoke", () => {
    expect(() => puff(1, 2)()).not.toThrow();
    expect(() => gust()).not.toThrow();
    expect(() => begin()).not.toThrow();
  });

  it("reaches the smoke until it stops listening", () => {
    const stop = vi.fn();
    const smoke = { emit: vi.fn(() => stop), gust: vi.fn(), begin: vi.fn() };
    const unlisten = listen(smoke);
    const source = { place: () => null, seconds: 1, density: 1, rise: 1, radius: 1 };
    emit(source)();
    expect(smoke.emit).toHaveBeenCalledWith(source);
    expect(stop).toHaveBeenCalledOnce();
    unlisten();
    emit(source);
    expect(smoke.emit).toHaveBeenCalledOnce();
  });
});

describe("the switch", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    smokeSwitch.set("hidden");
  });

  it("starts hidden, tells its watchers, and remembers a choice", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) });
    const watcher = vi.fn();
    const unwatch = smokeSwitch.watch(watcher);
    expect(smokeSwitch.read()).toBe("hidden");
    expect(smokeSwitch.saved()).toBeNull();
    smokeSwitch.choose("off");
    expect(smokeSwitch.read()).toBe("off");
    expect(smokeSwitch.saved()).toBe("off");
    expect(watcher).toHaveBeenCalledOnce();
    unwatch();
  });

  it("still works when storage is blocked", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
    expect(smokeSwitch.saved()).toBeNull();
    smokeSwitch.choose("on");
    expect(smokeSwitch.read()).toBe("on");
  });
});
