/*
  The programs that run on the graphics chip. Together they are a small fluid simulation: smoke is carried by moving
  air, and the air is kept from piling up anywhere, which is what makes it curl.

  Units: positions and speeds are measured in window heights, with y pointing up.
  The smoke is black, so all that's stored is how dense it is.
*/
import { MAX_ALPHA, MOST_PIECES } from "./math";

/** Sources of smoke or wind per frame: the pointer's trail, and some room for the others. */
export const MAX_SPLATS = MOST_PIECES + 12;

/** One triangle that covers the screen. */
export const VERTEX = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

// Without these, phones may calculate too coarsely.
const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
`;

/** Where the air at this point came from. Scrolling moves the smoke along with the page. */
const TRACE = `
uniform sampler2D uAir;
uniform vec2 uShift;
uniform float uDt, uAspect;
vec2 origin() {
  vec2 air = texture(uAir, uv - uShift).xy;
  return uv - uShift - uDt * air / vec2(uAspect, 1.0);
}
float inside(vec2 p) {
  vec2 q = step(vec2(0.0), p) * step(p, vec2(1.0));
  return q.x * q.y;
}
`;

/** Sources, each a soft-edged line from a to b. */
const SPLATS = `
uniform int uCount;
uniform vec4 uLine[${MAX_SPLATS}];
float distanceTo(vec4 line, vec2 p) {
  vec2 along = line.zw - line.xy;
  float t = clamp(dot(p - line.xy, along) / max(dot(along, along), 1e-8), 0.0, 1.0);
  return length(p - line.xy - along * t);
}
float soft(float d, float radius) {
  return exp(-d * d / (radius * radius));
}
`;

const NEIGHBOURS = `
uniform vec2 uTexel;
#define L (uv - vec2(uTexel.x, 0.0))
#define R (uv + vec2(uTexel.x, 0.0))
#define B (uv - vec2(0.0, uTexel.y))
#define T (uv + vec2(0.0, uTexel.y))
`;

export const FRAGMENTS = {
  /** The air carries itself. */
  moveAir: `${HEAD}${TRACE}
out vec2 result;
void main() {
  vec2 from = origin();
  result = texture(uAir, from).xy * inside(from) * exp(-0.6 * uDt);
}`,

  /** How fast the air spins at each point. */
  spin: `${HEAD}${NEIGHBOURS}
uniform sampler2D uAir;
out float result;
void main() {
  result = 0.5 * ((texture(uAir, R).y - texture(uAir, L).y) - (texture(uAir, T).x - texture(uAir, B).x));
}`,

  /** Keeps small curls alive, lifts smoke, stirs it a little, and lets sources blow. */
  push: `${HEAD}${NEIGHBOURS}${SPLATS}
uniform sampler2D uAir, uSpin, uSmoke;
uniform float uDt, uAspect, uTime;
/** Speed in xy, radius in z, strength in w. */
uniform vec4 uWind[${MAX_SPLATS}];
out vec2 result;
void main() {
  vec2 air = texture(uAir, uv).xy;
  vec2 p = vec2(uv.x * uAspect, uv.y);
  float density = texture(uSmoke, uv).x;

  float spin = texture(uSpin, uv).x;
  vec2 toward = vec2(abs(texture(uSpin, R).x) - abs(texture(uSpin, L).x), abs(texture(uSpin, T).x) - abs(texture(uSpin, B).x));
  toward /= length(toward) + 1e-4;
  air += uDt * 4.0 * spin * vec2(toward.y, -toward.x);

  // Slow, wide waves, so the smoke folds into large curls instead of fine ripples.
  vec2 stir = vec2(sin(p.y * 8.0 + uTime * 0.9) + 0.6 * sin(p.y * 15.0 + p.x * 5.0 - uTime * 1.3), sin(p.x * 9.0 - uTime * 1.1) + 0.6 * sin(p.x * 17.0 + p.y * 6.0 + uTime * 0.7));
  air += uDt * min(density, 1.0) * (vec2(0.0, 0.3) + 0.24 * stir);

  for (int i = 0; i < uCount; i++) {
    if (uWind[i].w > 0.0) air = mix(air, uWind[i].xy, soft(distanceTo(uLine[i], p), uWind[i].z) * uWind[i].w);
  }
  result = clamp(air, -4.0, 4.0);
}`,

  /** Where air is piling up. */
  pile: `${HEAD}${NEIGHBOURS}
uniform sampler2D uAir;
out float result;
void main() {
  result = 0.5 * ((texture(uAir, R).x - texture(uAir, L).x) + (texture(uAir, T).y - texture(uAir, B).y));
}`,

  /** The pressure that evens it out, found in small steps. */
  pressure: `${HEAD}${NEIGHBOURS}
uniform sampler2D uPressure, uPile;
uniform float uStart;
out float result;
void main() {
  float around = texture(uPressure, L).x + texture(uPressure, R).x + texture(uPressure, B).x + texture(uPressure, T).x;
  result = (around * uStart - texture(uPile, uv).x) * 0.25;
}`,

  balance: `${HEAD}${NEIGHBOURS}
uniform sampler2D uAir, uPressure;
out vec2 result;
void main() {
  vec2 slope = vec2(texture(uPressure, R).x - texture(uPressure, L).x, texture(uPressure, T).x - texture(uPressure, B).x);
  result = texture(uAir, uv).xy - 0.5 * slope;
}`,

  /** The air carries the smoke, which fades. New smoke is added at the sources. */
  moveSmoke: `${HEAD}${TRACE}${SPLATS}
uniform sampler2D uSmoke;
uniform float uKeep, uFloor, uMost;
/** Density in x, radius in y. */
uniform vec2 uInk[${MAX_SPLATS}];
out float result;
void main() {
  vec2 from = origin();
  float smoke = max(texture(uSmoke, from).x, 0.0) * inside(from);
  smoke = max(0.0, (smoke + uFloor) * uKeep - uFloor);

  vec2 p = vec2(uv.x * uAspect, uv.y);
  for (int i = 0; i < uCount; i++) {
    if (uInk[i].x > 0.0) smoke += uInk[i].x * soft(distanceTo(uLine[i], p), uInk[i].y);
  }
  result = min(smoke, uMost);
}`,

  /**
   * Smoke to black pixels. Light from the upper left makes the far side thinner, never thicker, so nothing is
   * darker than MAX_ALPHA allows.
   */
  show: `${HEAD}${NEIGHBOURS}
uniform sampler2D uSmoke;
out vec4 result;
float noise(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}
void main() {
  float smoke = texture(uSmoke, uv).x;
  // Measured over a few steps, so the thin line at the pointer's tip doesn't get a hard edge.
  vec2 far = uTexel * 5.0;
  vec2 slope = vec2(
    texture(uSmoke, uv + vec2(far.x, 0.0)).x - texture(uSmoke, uv - vec2(far.x, 0.0)).x,
    texture(uSmoke, uv + vec2(0.0, far.y)).x - texture(uSmoke, uv - vec2(0.0, far.y)).x
  );
  float shade = smoothstep(0.0, 1.2, dot(slope, vec2(-0.7, 0.7)));
  float a = min(${MAX_ALPHA}, (1.0 - exp(-3.2 * smoke)) * (1.0 - 0.3 * shade));

  // A little grain hides the steps between shades.
  float grain = (noise(gl_FragCoord.xy) + noise(gl_FragCoord.xy + 17.0) - 1.0) / 255.0 * smoothstep(0.0, 0.04, a);
  result = vec4(0.0, 0.0, 0.0, clamp(a + grain, 0.0, ${MAX_ALPHA}));
}`,
} as const;

export type Pass = keyof typeof FRAGMENTS;
