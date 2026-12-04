import { CREAM, DOT, INK, hash, noise, threshold, trailAt } from "./common.wgsl";

struct Params {
  origin: vec2f,
  size: vec2f,
  front: f32,
  exit: f32,
  pixelRatio: f32,
}

@group(0) @binding(0) var<uniform> params: Params;
// Pointer blobs: center in CSS px and radius, 0 for an empty slot.
@group(0) @binding(1) var<uniform> trail: array<vec4f, 32>;
@group(0) @binding(2) var photo: texture_2d<f32>;
@group(0) @binding(3) var photoSampler: sampler;

const SIDE_FADE = 160.0;

// The front the photo rises behind, measured on lamalama: ragged by up to RAGGED px either way in steps of
// STEP px over runs of BLOCK px, and filling in over RAMP px below it.
const BLOCK = 32.0;
const STEP = 8.0;
const RAGGED = 80.0;
const RAMP = 80.0;

// How far `point` sits past `front`: the hero's dissolve run backwards. Nothing above the front, then
// square blocks that each fill in at a slightly different depth below it.
fn below(point: vec2f, front: f32) -> f32 {
  let run = floor(point.x / BLOCK);
  let ragged = noise(vec2f(run * 0.3, 0.0)) + 0.5 * noise(vec2f(run * 0.9, 7.0)) - 0.75;
  let edge = floor((front + ragged * RAGGED) / STEP) * STEP;
  let jitter = (hash(floor(point / STEP)) - 0.5) * 0.6;
  return clamp((point.y - edge) / RAMP + jitter, 0.0, 1.0);
}

// How much of the photo shows at `point`: it fills in below the entry front and dissolves away again below
// the exit front, which follows the section's bottom edge up the same way.
fn revealed(point: vec2f) -> f32 {
  return below(point, params.front) * (1.0 - below(point, params.exit));
}

// One fragment per dither cell: the photo as dim dots, and cream dots where the pointer's trail lights it up.
@fragment fn fs_main(@builtin(position) position: vec4f) -> @location(0) vec4f {
  let cell = floor(position.xy);
  let point = position.xy / params.pixelRatio;

  let uv = (point - params.origin) / params.size;
  let luma = dot(textureSampleLevel(photo, photoSampler, uv, 0.0).rgb, vec3f(0.2126, 0.7152, 0.0722));
  // Melts the photo's left edge into the ink, and leaves nothing beyond it.
  let side = smoothstep(0.0, SIDE_FADE, point.x - params.origin.x);
  // Shadows keep a sparse dot and highlights stay short of solid, so the photo always reads as dots.
  let tone = mix(0.1, 0.8, smoothstep(0.08, 0.8, luma)) * side;

  let shown = revealed(point);
  let spot = trailAt(trail, point);

  let slot = threshold(cell);
  var color = INK;
  if (tone * shown > slot) {
    color = DOT;
  }
  if (mix(0.3, 1.0, tone) * spot * shown > slot) {
    color = CREAM;
  }
  return vec4f(color, 1.0);
}
