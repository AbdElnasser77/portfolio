import type { Engine, Splat } from "./engine";
import {
  CLEARING,
  GROWING,
  MAX_DENSITY,
  MOST_PIECES,
  SHORTEST_FRAME_MS,
  clampStep,
  fade,
  growth,
  keepFor,
  median,
  nextTier,
  type Tier,
} from "./math";
import { plume } from "./plume";
import { listen, puff, smokeSwitch, type Emitter } from "./signals";

/** The smoke never starts, and isn't even downloaded, while one of these is true. */
const BLOCKERS = ["(prefers-reduced-motion: reduce)", "(prefers-contrast: more)", "(forced-colors: active)"];

/** After this long without moving, the pointer starts a new trail instead of continuing the last one. */
const NEW_TRAIL_MS = 100;

/** A piece of the pointer's trail that is still growing from a thin line into a cloud. Measured like a splat. */
interface Piece {
  from: [number, number];
  to: [number, number];
  smoke: number;
  age: number;
}

/** Places without smoke: the recreated screens and the footer. */
const isCalm = (target: Element | null) => Boolean(target?.closest("[data-calm]"));

/** Decides when there is smoke, and where. Returns a function that ends it all. */
export function startSmoke(host: HTMLElement): () => void {
  const ending = new AbortController();
  const { signal } = ending;
  const blockers = BLOCKERS.map((query) => matchMedia(query));
  const coarse = matchMedia("(pointer: coarse)");

  let engine: Engine | null = null;
  let loading = false;
  let failed = false;
  let losses = 0;
  let tier: Tier = coarse.matches || (navigator.hardwareConcurrency || 8) <= 4 ? "low" : "high";

  let frameId = 0;
  let last = 0;
  let intervals: number[] = [];
  let warmup = 0;
  let scrollY = 0;
  /** The most smoke there can be anywhere. At zero there is nothing left to draw. */
  let thickest = 0;
  /** Seconds left of faster fading, and of wind. */
  let clearing = 0;
  let gustLeft = 0;

  const pointer = { x: 0, y: 0, at: 0, target: null as Element | null };
  /** Where the trail has been drawn up to, and how far the page has scrolled since, in window heights. */
  let drawn: { x: number; y: number; scrolled: number } | null = null;
  let pieces: Piece[] = [];
  const emitters = new Map<Emitter, number>();
  /** The home page's first screen, which has smoke of its own for as long as it's in view. */
  const hero = document.querySelector("[data-plume]");
  let heroInView = false;
  let heroSeconds = 0;

  const blocked = () => blockers.some((b) => b.matches);
  const wanted = () => !signal.aborted && !failed && !blocked() && smokeSwitch.read() !== "off";
  const active = () => engine !== null && wanted();
  /** The opening holds the hero's smoke back until it has said its words. */
  const held = () => document.documentElement.matches(".opening:not(.curtain-up)");
  const heroSmokes = () => heroInView && active() && !held();

  /** Loads or drops the engine, whichever fits the visitor's settings right now. */
  async function sync() {
    if (blocked() || failed || signal.aborted) return drop();
    if (!wanted()) {
      // Switched off: let what's in the air clear quickly.
      emitters.clear();
      pieces = [];
      clearing = CLEARING.seconds;
      return;
    }
    if (engine) return startHero();
    if (loading) return;

    loading = true;
    const made = await import("./engine")
      .then((m) => m.createEngine(host, { tier, allowSlow: process.env.NODE_ENV !== "production", onLost }))
      .catch(() => null);
    loading = false;
    if (blocked() || signal.aborted) return void made?.destroy();
    if (!made) return fail();
    engine = made;
    engine.resize({ width: host.clientWidth, height: host.clientHeight });
    // Drawn once unseen, because the first time makes a slow phone pause, and that would show once the smoke rises.
    engine.step({ dt: 1 / 60, keep: 1, shift: 0, splats: [] });
    if (smokeSwitch.read() === "hidden") smokeSwitch.set("on");
    startHero();
  }

  function startHero() {
    if (heroSmokes()) wake();
  }

  function drop() {
    sleep();
    engine?.destroy();
    engine = null;
    emitters.clear();
  }

  function fail() {
    failed = true;
    drop();
    smokeSwitch.set("hidden");
  }

  function onLost() {
    drop();
    losses += 1;
    if (losses > 2) fail();
    else setTimeout(sync, 1000);
  }

  function wake() {
    if (frameId || !active() || document.hidden) return;
    engine!.clear();
    engine!.show(true);
    thickest = 0;
    clearing = 0;
    gustLeft = 0;
    // The pointer may have moved a long way since it last left a trail.
    drawn = null;
    pieces = [];
    last = 0;
    warmup = 0;
    intervals = [];
    scrollY = window.scrollY;
    frameId = requestAnimationFrame(frame);
  }

  function sleep() {
    cancelAnimationFrame(frameId);
    frameId = 0;
    drawn = null;
    engine?.show(false);
  }

  function frame(now: number) {
    if (!engine) return;
    frameId = requestAnimationFrame(frame);
    const passed = last ? now - last : 1000 / 60;
    if (passed < SHORTEST_FRAME_MS) return;
    last = now;
    if (tooSlow(passed)) return;

    const dt = clampStep(passed);
    const height = host.clientHeight;
    const shift = (window.scrollY - scrollY) / height;
    scrollY = window.scrollY;
    const splats = [...rising(dt, height), ...sources(dt, height), ...trail(dt, height, shift)];
    clearing = Math.max(0, clearing - dt);
    const keep = keepFor(dt, clearing > 0 ? CLEARING.speed : 1);

    engine.step({ dt, keep, shift, splats });

    thickest = Math.min(MAX_DENSITY, fade(thickest, keep) + splats.reduce((sum, s) => sum + s.density, 0));
    // A pointer that has only just moved may be starting a trail.
    const settled = performance.now() - pointer.at > NEW_TRAIL_MS;
    if (thickest === 0 && emitters.size === 0 && pieces.length === 0 && settled && !heroSmokes()) sleep();
  }

  /** Lowers the quality, or stops for good, when this computer can't keep up. */
  function tooSlow(ms: number): boolean {
    // Browsers slow down windows in the background, which says nothing about the computer.
    if (!document.hasFocus()) {
      warmup = 0;
      intervals = [];
      return false;
    }
    // The first frames after waking are always uneven.
    if (warmup++ < 10) return false;
    intervals.push(ms);
    if (intervals.length < 30) return false;
    const next = nextTier(tier, median(intervals));
    intervals = [];
    if (next === tier) return false;
    tier = next;
    warmup = 0;
    if (tier === "off") {
      fail();
      return true;
    }
    engine!.setTier(tier);
    return false;
  }

  const toUnits = (x: number, y: number, height: number): [number, number] => [x / height, 1 - y / height];

  /** Smoke along the pointer's path: a thin line at its tip, wider the longer ago the pointer passed. */
  function trail(dt: number, height: number, shift: number): Splat[] {
    // The page may have scrolled, and the smoke with it.
    for (const piece of pieces) {
      piece.age += dt;
      piece.from[1] += shift;
      piece.to[1] += shift;
    }
    pieces = pieces.filter((piece) => piece.age < GROWING);
    if (drawn) drawn.scrolled += shift;

    const tip = toUnits(pointer.x, pointer.y, height);
    // No wind: the pointer leaves smoke behind without pushing it, and the smoke drifts up on its own.
    const splats: Splat[] = pieces.map(({ from, to, smoke, age }) => {
      const { radius, share } = growth(age, Math.hypot(tip[0] - to[0], tip[1] - to[1]));
      return { from, to, density: smoke * share * dt, radius };
    });

    if (!drawn || (drawn.x === pointer.x && drawn.y === pointer.y)) return splats;
    const from = toUnits(drawn.x, drawn.y, height);
    from[1] += drawn.scrolled;
    const to = toUnits(pointer.x, pointer.y, height);
    const moved = Math.hypot(pointer.x - drawn.x, pointer.y - drawn.y);
    drawn = { x: pointer.x, y: pointer.y, scrolled: 0 };
    if (!wanted() || isCalm(pointer.target)) return splats;

    splats.push({ from, to, density: Math.min(0.9, 0.2 + moved * 0.03), radius: growth(0, 0).radius });
    pieces.push({ from: [...from], to: [...to], smoke: Math.min(1, moved * 0.022), age: 0 });
    pieces = pieces.slice(-MOST_PIECES);
    return splats;
  }

  function rising(dt: number, height: number): Splat[] {
    heroSeconds = heroSmokes() ? heroSeconds + dt : 0;
    if (heroSeconds === 0) return [];
    // Smoke per second becomes smoke per frame.
    return plume(heroSeconds, hero!.getBoundingClientRect(), height).map((s) => ({ ...s, density: s.density * dt }));
  }

  function sources(dt: number, height: number): Splat[] {
    const splats: Splat[] = [];
    for (const [emitter, elapsed] of emitters) {
      if (elapsed >= emitter.seconds) {
        emitters.delete(emitter);
        continue;
      }
      emitters.set(emitter, elapsed + dt);
      const at = emitter.place();
      if (!at) continue;
      const point = toUnits(at.x, at.y, height);
      // Sways a little, so a steady source doesn't draw a straight column.
      const sway = Math.sin(elapsed * 5 + at.x) * 0.25 * emitter.rise;
      splats.push({
        from: point,
        to: point,
        density: emitter.density * dt,
        radius: emitter.radius,
        wind: { speed: [sway, emitter.rise], strength: 0.5, radius: emitter.radius * 1.6 },
      });
    }
    if (gustLeft > 0) {
      gustLeft -= dt;
      splats.push({ from: [0, 0.5], to: [engine!.aspect, 0.5], density: 0, radius: 1, wind: { speed: [1.6, 0.1], strength: 0.25, radius: 0.6 } });
    }
    return splats;
  }

  const unlisten = listen({
    emit(emitter) {
      if (!active()) return () => {};
      emitters.set(emitter, 0);
      wake();
      return () => void emitters.delete(emitter);
    },
    gust() {
      if (!frameId) return;
      gustLeft = 0.4;
      clearing = 0.8;
    },
    begin: startHero,
  });

  const on = <K extends keyof WindowEventMap>(type: K, handler: (event: WindowEventMap[K]) => void) =>
    window.addEventListener(type, handler, { passive: true, signal });

  on("pointermove", (e) => {
    // A finger that moves is scrolling. Browsers also repeat the event when the page moves under a still pointer.
    if (e.pointerType === "touch" || (e.clientX === pointer.x && e.clientY === pointer.y)) return;
    const now = performance.now();
    const continues = drawn !== null && now - pointer.at < NEW_TRAIL_MS;
    Object.assign(pointer, { x: e.clientX, y: e.clientY, at: now, target: e.target instanceof Element ? e.target : null });
    if (!isCalm(pointer.target)) wake();
    if (!continues || !drawn) drawn = { x: e.clientX, y: e.clientY, scrolled: 0 };
  });
  on("pointerout", (e) => {
    if (!e.relatedTarget) drawn = null;
  });
  on("blur", () => {
    drawn = null;
  });

  // Touch: a tap gives one puff.
  let press: { x: number; y: number } | null = null;
  on("pointerdown", (e) => {
    press = e.pointerType === "touch" ? { x: e.clientX, y: e.clientY } : null;
  });
  on("pointercancel", () => {
    press = null;
  });
  on("pointerup", (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 10 && !isCalm(target)) puff(e.clientX, e.clientY);
    press = null;
  });

  // Keyboard: a puff behind whatever gets focus.
  const onScreen = (box: DOMRect) => box.bottom > 0 && box.top < window.innerHeight;
  const puffBehind = (target: Element) => {
    const box = target.getBoundingClientRect();
    if (onScreen(box)) puff(box.left + box.width / 2, box.bottom);
  };
  on("focusin", (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target?.matches(":focus-visible") || isCalm(target)) return;
    if (onScreen(target.getBoundingClientRect())) return puffBehind(target);
    // The browser is about to scroll there.
    document.addEventListener("scrollend", () => document.activeElement === target && puffBehind(target), { once: true, signal });
  });

  // Without a mouse, each project gives a puff as it comes by.
  const trayWatcher = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting || !active()) continue;
        trayWatcher.unobserve(target);
        const box = target.getBoundingClientRect();
        puff(box.left + box.width / 2, box.top);
      }
    },
    { rootMargin: "-50% 0px" },
  );
  if (coarse.matches) document.querySelectorAll("[data-tray]").forEach((tray) => trayWatcher.observe(tray));

  // The hero stops smoking a little before it's gone, so the page can go back to sleep while people read on.
  const heroWatcher = new IntersectionObserver(
    ([entry]) => {
      heroInView = entry.isIntersecting;
      startHero();
    },
    { rootMargin: "-20% 0px 0px" },
  );
  if (hero) heroWatcher.observe(hero);

  let resizing: ReturnType<typeof setTimeout>;
  const sizeWatcher = new ResizeObserver(() => {
    clearTimeout(resizing);
    resizing = setTimeout(() => engine?.resize({ width: host.clientWidth, height: host.clientHeight }), 150);
  });
  sizeWatcher.observe(host);

  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) sleep();
      // Smoke that was asked for while the page was in a background tab.
      else if (emitters.size > 0 || heroSmokes()) wake();
    },
    { signal },
  );
  blockers.forEach((b) => b.addEventListener("change", sync, { signal }));
  const unwatch = smokeSwitch.watch(sync);

  // The back button can return this page exactly as it was, while the smoke was switched on another one.
  on("pageshow", (e) => {
    const choice = e.persisted ? smokeSwitch.saved() : null;
    if (choice && smokeSwitch.read() !== "hidden") smokeSwitch.set(choice);
  });

  // Start after the page has loaded, when the browser has a moment.
  const begin = () => {
    const idle = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 200));
    idle(() => {
      if (signal.aborted) return;
      const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
      const choice = smokeSwitch.saved() ?? (saveData ? "off" : null);
      if (choice === "off" && "WebGL2RenderingContext" in window) smokeSwitch.set("off");
      sync();
    });
  };
  if (document.readyState === "complete") begin();
  else on("load", begin);

  return () => {
    ending.abort();
    clearTimeout(resizing);
    [trayWatcher, heroWatcher, sizeWatcher].forEach((w) => w.disconnect());
    unwatch();
    unlisten();
    drop();
  };
}
