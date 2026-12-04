import { CREAM, INK, hash, noise } from "./common.wgsl";

struct Params {
  resolution: vec2f,
  time: f32,
  intro: f32,
  pixelRatio: f32,
  aspect: f32,
  columns: f32,
  rows: f32,
  edge: f32,
  band: f32,
  // Where the mouse rests, in viewport CSS px, and the radius it holds the particles back by.
  pointer: vec3f,
}

@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<uniform> trail: array<vec4f, 32>;

const WIDTH = 34.0;
const DEPTH = 34.0;
const NEAR = 0.6;
const SPEED = 0.55;
const CAMERA_Y = 2.6;
const PITCH = 0.2;
const FOCAL = 1.6;
const CELL = 5.0;
const MIST = vec3f(0.32, 0.38, 0.44);
// The mouse sweeps particles away out to REACH times a trail blob's radius, clearing a hole half that wide.
const REACH = 1.6;
const CLEAR = 0.5;

// Ridged fractal noise: sharp crests, soft valleys.
fn ridges(p: vec2f) -> f32 {
  var sum = 0.0;
  var amplitude = 0.5;
  var q = p;
  for (var i = 0; i < 4; i++) {
    let n = 1.0 - abs(noise(q) * 2.0 - 1.0);
    sum += n * n * amplitude;
    q = q * 2.03 + vec2f(17.0, 9.0);
    amplitude *= 0.5;
  }
  return sum;
}

// Rises from 0 to 1 as the intro spreads out from the screen's center, where the loader's mark was,
// each particle at a slightly different moment...
fn emerge(ndc: vec2f, seed: f32) -> f32 {
  let reach = min(length(ndc * vec2f(params.aspect, 1.0)) / length(vec2f(params.aspect, 1.0)), 1.0);
  let order = mix(reach, seed, 0.35);
  return smoothstep(order, order + 0.12, params.intro * 1.12);
}

struct Sweep {
  direction: vec2f,
  strength: f32,
}

fn repel(sweep: Sweep, point: vec2f, blob: vec3f) -> Sweep {
  let away = point - blob.xy;
  let reach = blob.z * REACH;
  let share = 1.0 - length(away) / reach;
  if (share <= 0.0) {
    return sweep;
  }
  return Sweep(sweep.direction + normalize(away + 1e-4) * share, max(sweep.strength, share * reach));
}

// How far, in CSS px, the mouse pushes the particle at `point` out of its way. Directions add up across the
// blobs so a particle in the trail's wake moves out sideways, and each blob lets go as it shrinks away.
fn swept(point: vec2f) -> vec2f {
  var sweep = repel(Sweep(vec2f(0.0), 0.0), point, params.pointer);
  for (var i = 0; i < 32; i++) {
    let blob = trail[i];
    // The trail fills its slots from the first, so the first empty one ends it.
    if (blob.z <= 0.0) {
      break;
    }
    sweep = repel(sweep, point, blob.xyz);
  }
  if (sweep.strength <= 0.0) {
    return vec2f(0.0);
  }
  return normalize(sweep.direction) * sweep.strength * CLEAR;
}

struct VertexOut {
  @builtin(position) position: vec4f,
  @location(0) local: vec2f,
  @location(1) color: vec3f,
  @location(2) alpha: f32,
}

@vertex fn vs_main(@builtin(vertex_index) vertex: u32, @builtin(instance_index) instance: u32) -> VertexOut {
  var quad = array<vec2f, 6>(
    vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(-1.0, 1.0),
    vec2f(-1.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0),
  );
  let corner = quad[vertex];

  let column = f32(instance % u32(params.columns));
  let row = f32(instance / u32(params.columns));
  let jitter = vec2f(hash(vec2f(column, row)), hash(vec2f(row, column))) - 0.5;
  let travel = params.time * SPEED;

  let x = ((column + jitter.x) / params.columns - 0.5) * WIDTH;
  let z = fract(((row + jitter.y) / params.rows * DEPTH - travel) / DEPTH) * DEPTH + NEAR;
  let ground = vec2f(x, z + travel);

  // Low in the middle so the card sits in a valley, mountains toward the sides.
  let sides = smoothstep(1.5, 13.0, abs(x));
  let crest = ridges(ground * 0.16);
  let y = (crest * (0.7 + sides * 4.6) + sides * 1.6) * smoothstep(0.0, 1.0, params.intro);

  // Camera at (0, CAMERA_Y, 0), looking down +z and pitched toward the ground.
  let relative = vec3f(x, y - CAMERA_Y, z);
  let depth = relative.z * cos(PITCH) - relative.y * sin(PITCH);
  let up = relative.y * cos(PITCH) + relative.z * sin(PITCH);
  let seen = vec2f(relative.x * FOCAL / params.aspect, up * FOCAL) / depth;
  let css = params.resolution / params.pixelRatio;
  let ndc = seen + swept((seen * vec2f(0.5, -0.5) + 0.5) * css) * vec2f(2.0, -2.0) / css;

  let far = 1.0 - smoothstep(DEPTH * 0.45, DEPTH, z);
  let near = smoothstep(NEAR + 1.0, NEAR + 9.0, z);
  let height = clamp(crest * 1.25, 0.0, 1.0);
  let born = emerge(seen, hash(vec2f(column, row) + 71.0));

  var out: VertexOut;
  out.local = corner;
  out.color = mix(MIST, CREAM, smoothstep(0.2, 0.8, height));
  out.alpha = far * near * (0.25 + height * 0.45) * born;

  let size = clamp(11.0 / depth, 0.9, 3.6) * params.pixelRatio * born;

  out.position = vec4f(ndc + corner * size / params.resolution, 0.0, 1.0);

  if (depth <= 0.1) {
    out.position = vec4f(2.0, 2.0, 0.0, 1.0);
  }
  return out;
}

@fragment fn fs_main(in: VertexOut) -> @location(0) vec4f {
  let alpha = (1.0 - smoothstep(0.55, 1.0, length(in.local))) * in.alpha;
  return vec4f(in.color * alpha, alpha);
}

@vertex fn vs_cover(@builtin(vertex_index) vertex: u32) -> @builtin(position) vec4f {
  var corners = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  return vec4f(corners[vertex], 0.0, 1.0);
}

// Eats the scene away in square pixels from the hero's bottom edge up: each cell shows the scene
// through a square that shrinks toward the edge, along a ragged front that drifts slowly...
@fragment fn fs_dissolve(@builtin(position) position: vec4f) -> @location(0) vec4f {
  let point = position.xy / params.pixelRatio;
  let cell = floor(point / CELL);
  let offset = abs(fract(point / CELL) - 0.5) * 2.0;

  let drift = params.time * 0.1;
  let ragged = noise(vec2f(cell.x * 0.035, drift)) + 0.5 * noise(vec2f(cell.x * 0.11, drift + 7.0)) - 0.75;
  let above = params.edge - (cell.y + 0.5) * CELL + ragged * params.band * 0.7;
  let open = clamp(above / max(params.band, 1.0) + (hash(cell) - 0.5) * 0.35, 0.0, 1.0);

  let ink = select(1.0, 0.0, max(offset.x, offset.y) < open);
  return vec4f(INK * ink, ink);
}
