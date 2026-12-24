import { FADE_FLOOR, MAX_DENSITY, bufferSize, gridSize, type Size, type Tier } from "./math";
import { FRAGMENTS, MAX_SPLATS, VERTEX, type Pass } from "./shaders";

/** A source of smoke, of wind, or of both, along a line. Measured in window heights, with y pointing up. */
export interface Splat {
  from: [number, number];
  to: [number, number];
  density: number;
  radius: number;
  /** Moves the air here. A strength of 1 makes it go at exactly this speed. */
  wind?: { speed: [number, number]; strength: number; radius: number };
}

export interface Engine {
  /** Width divided by height of the drawn area. */
  readonly aspect: number;
  resize(size: Size): void;
  setTier(tier: Tier): void;
  /** Advances time and draws. The shift is how far the page scrolled, in window heights. */
  step(input: { dt: number; keep: number; shift: number; splats: Splat[] }): void;
  clear(): void;
  show(visible: boolean): void;
  destroy(): void;
}

const QUALITY = {
  high: { air: 128, smoke: 360, rounds: 14, scale: 0.5 },
  low: { air: 96, smoke: 256, rounds: 8, scale: 0.35 },
};

interface Target { texture: WebGLTexture; frame: WebGLFramebuffer; size: Size }
interface Pair { read: Target; write: Target }
interface Program { program: WebGLProgram; at: Record<string, WebGLUniformLocation> }

/** Null when this browser or graphics chip can't do it. The page is complete without it. */
export async function createEngine(
  host: HTMLElement,
  options: { tier: Tier; allowSlow: boolean; onLost: () => void },
): Promise<Engine | null> {
  // Made here rather than by React, because a canvas can't be used again after its context is given up.
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: !options.allowSlow,
  });
  if (!gl) return null;

  const giveUp = () => {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  };

  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return giveUp();
  const formats = {
    one: pickFormat(gl, [gl.R16F, gl.RG16F, gl.RGBA16F]),
    two: pickFormat(gl, [gl.RG16F, gl.RGBA16F]),
  };
  const { one, two } = formats;
  if (!one || !two) return giveUp();

  const programs = await buildPrograms(gl);
  if (!programs) return giveUp();

  let tier = options.tier;
  let size: Size = { width: 1, height: 1 };
  let aspect = 1;
  /** The shape the grids were made for. */
  let builtFor = 1;
  let grids: { air: Pair; smoke: Pair; pressure: Pair; spin: Target; pile: Target } | null = null;
  let time = 0;
  const quality = () => QUALITY[tier === "high" ? "high" : "low"];

  function rebuild() {
    if (grids) [grids.air.read, grids.air.write, grids.smoke.read, grids.smoke.write, grids.pressure.read, grids.pressure.write, grids.spin, grids.pile].forEach(discard);
    aspect = builtFor = size.width / size.height;
    const air = gridSize(aspect, quality().air);
    const smoke = gridSize(aspect, quality().smoke);
    grids = {
      air: pair(two!, air, gl!.LINEAR),
      smoke: pair(one!, smoke, gl!.LINEAR),
      pressure: pair(one!, air, gl!.NEAREST),
      spin: target(one!, air, gl!.NEAREST),
      pile: target(one!, air, gl!.NEAREST),
    };
    clear();
  }

  function target(format: number, { width, height }: Size, filter: number): Target {
    const texture = gl!.createTexture()!;
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, texture);
    gl!.texStorage2D(gl!.TEXTURE_2D, 1, format, width, height);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, filter);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, filter);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
    const frame = gl!.createFramebuffer()!;
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, frame);
    gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, texture, 0);
    return { texture, frame, size: { width, height } };
  }

  const pair = (format: number, at: Size, filter: number): Pair => ({ read: target(format, at, filter), write: target(format, at, filter) });

  function discard({ texture, frame }: Target) {
    gl!.deleteTexture(texture);
    gl!.deleteFramebuffer(frame);
  }

  function clear() {
    if (!grids) return;
    gl!.clearColor(0, 0, 0, 0);
    const all = [grids.air.read, grids.air.write, grids.smoke.read, grids.smoke.write, grids.pressure.read, grids.pressure.write, grids.spin, grids.pile];
    for (const frame of [...all.map((t) => t.frame), null]) {
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, frame);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
    }
  }

  /** Runs one program over a whole texture, or over the canvas when there is no target. */
  function run(pass: Pass, into: Target | null, textures: Record<string, Target>, numbers: Record<string, number | [number, number]>, texel?: Target) {
    const { program, at } = programs![pass];
    gl!.useProgram(program);
    Object.entries(textures).forEach(([name, { texture }], unit) => {
      gl!.activeTexture(gl!.TEXTURE0 + unit);
      gl!.bindTexture(gl!.TEXTURE_2D, texture);
      gl!.uniform1i(at[name], unit);
    });
    for (const [name, value] of Object.entries(numbers)) {
      if (typeof value === "number") gl!.uniform1f(at[name], value);
      else gl!.uniform2f(at[name], value[0], value[1]);
    }
    if (texel) gl!.uniform2f(at.uTexel, 1 / texel.size.width, 1 / texel.size.height);
    const { width, height } = into?.size ?? canvas;
    gl!.viewport(0, 0, width, height);
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, into?.frame ?? null);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  const lines = new Float32Array(MAX_SPLATS * 4);
  const winds = new Float32Array(MAX_SPLATS * 4);
  const inks = new Float32Array(MAX_SPLATS * 2);

  const engine: Engine = {
    get aspect() {
      return aspect;
    },

    resize(next) {
      if (next.width < 1 || next.height < 1) return;
      size = next;
      const buffer = bufferSize(size.width, size.height, quality().scale);
      if (canvas.width !== buffer.width || canvas.height !== buffer.height) Object.assign(canvas, buffer);
      // A small change of shape only stretches the smoke. A real one, like turning a phone, starts it afresh.
      const change = size.width / size.height / builtFor;
      if (!grids || change > 1.1 || change < 0.9) rebuild();
      else aspect = size.width / size.height;
    },

    setTier(next) {
      tier = next;
      engine.resize(size);
      rebuild();
    },

    step({ dt, keep, shift, splats }) {
      if (!grids || gl.isContextLost()) return;
      const { air, smoke, pressure, spin, pile } = grids;
      const used = splats.slice(0, MAX_SPLATS);
      time += dt;
      used.forEach((s, i) => {
        lines.set([...s.from, ...s.to], i * 4);
        winds.set(s.wind ? [...s.wind.speed, s.wind.radius, s.wind.strength] : [0, 0, 1, 0], i * 4);
        inks.set([s.density, s.radius], i * 2);
      });

      const move = { uDt: dt, uAspect: aspect, uShift: [0, shift] as [number, number] };
      run("moveAir", air.write, { uAir: air.read }, move);
      swap(air);
      run("spin", spin, { uAir: air.read }, {}, spin);

      gl.useProgram(programs.push.program);
      gl.uniform1i(programs.push.at.uCount, used.length);
      gl.uniform4fv(programs.push.at.uLine, lines);
      gl.uniform4fv(programs.push.at.uWind, winds);
      run("push", air.write, { uAir: air.read, uSpin: spin, uSmoke: smoke.read }, { uDt: dt, uAspect: aspect, uTime: time }, spin);
      swap(air);

      run("pile", pile, { uAir: air.read }, {}, pile);
      for (let i = 0; i < quality().rounds; i++) {
        // Starting from the last frame's answer gets there in fewer rounds.
        run("pressure", pressure.write, { uPressure: pressure.read, uPile: pile }, { uStart: i === 0 ? 0.8 : 1 }, pile);
        swap(pressure);
      }
      run("balance", air.write, { uAir: air.read, uPressure: pressure.read }, {}, pile);
      swap(air);

      gl.useProgram(programs.moveSmoke.program);
      gl.uniform1i(programs.moveSmoke.at.uCount, used.length);
      gl.uniform4fv(programs.moveSmoke.at.uLine, lines);
      gl.uniform2fv(programs.moveSmoke.at.uInk, inks);
      run("moveSmoke", smoke.write, { uAir: air.read, uSmoke: smoke.read }, { ...move, uKeep: keep, uFloor: FADE_FLOOR, uMost: MAX_DENSITY });
      swap(smoke);

      run("show", null, { uSmoke: smoke.read }, {}, smoke.read);
    },

    clear,

    show(visible) {
      canvas.style.visibility = visible ? "visible" : "hidden";
    },

    destroy() {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.remove();
      // Frees everything on the graphics chip at once.
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };

  const lost = (event: Event) => {
    event.preventDefault();
    options.onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);
  engine.show(false);
  host.append(canvas);
  return engine;
}

function swap(p: Pair) {
  [p.read, p.write] = [p.write, p.read];
}

/** The first format this graphics chip can draw into. */
function pickFormat(gl: WebGL2RenderingContext, options: number[]): number | null {
  for (const format of options) {
    const texture = gl.createTexture();
    const frame = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, format, 4, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    const works = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.deleteTexture(texture);
    gl.deleteFramebuffer(frame);
    if (works) return format;
  }
  return null;
}

/** Starts every program before checking any, so the browser can build them side by side without freezing the page. */
async function buildPrograms(gl: WebGL2RenderingContext): Promise<Record<Pass, Program> | null> {
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const vertex = compile(gl.VERTEX_SHADER, VERTEX);
  const started = (Object.keys(FRAGMENTS) as Pass[]).map((pass) => {
    const program = gl.createProgram()!;
    const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENTS[pass]);
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    return { pass, program, fragment };
  });

  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  if (parallel) {
    const ready = () => started.every(({ program }) => gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR));
    while (!gl.isContextLost() && !ready()) await new Promise((next) => setTimeout(next, 30));
  }

  const result = {} as Record<Pass, Program>;
  for (const { pass, program, fragment } of started) {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      if (process.env.NODE_ENV !== "production") console.warn(`Smoke: ${pass}`, gl.getProgramInfoLog(program), gl.getShaderInfoLog(fragment));
      return null;
    }
    const at: Program["at"] = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < count; i++) {
      const name = gl.getActiveUniform(program, i)!.name.replace("[0]", "");
      at[name] = gl.getUniformLocation(program, name)!;
    }
    result[pass] = { program, at };
  }
  return result;
}
