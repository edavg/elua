import { DOT, INK, noise, sparse, threshold, trailAt } from "./common.wgsl";

struct Params {
  // The box the photo fills, in CSS px.
  size: vec2f,
  photoSize: vec2f,
  viewport: vec2f,
  // The box's top-left corner in the viewport, in CSS px.
  origin: vec2f,
  // In the viewport, in CSS px. Only read while held.
  cursor: vec2f,
  // -1 as the box enters at the bottom of the viewport, 1 as it leaves at the top.
  parallax: f32,
  // 0 is a grey block; from 1 on, the whole photo.
  reveal: f32,
  // How far the dots have spread from the cursor while the mouse is held down, from 0 to 1.
  hold: f32,
  pixelRatio: f32,
}

@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var photo: texture_2d<f32>;
@group(0) @binding(2) var photoSampler: sampler;
// Mouse blobs over the box: center in the viewport, in CSS px, and radius, 0 for an empty slot.
@group(0) @binding(3) var<uniform> trail: array<vec4f, 32>;

// Measured on lamalama. The photo is drawn 1.25× its box, so it has room to drift as the box scrolls by.
const SCALE = 1.25;
// The dot version is made of BLOCK px squares, each a 4×4 pattern of PIXEL px dots, dimly lit by the plain average
// of the square's color, so the photo's blues and reds still show.
const BLOCK = 8.0;
const PIXEL = 2.0;
// Share of the held disc's radius its dithered rim takes.
const RIM = 0.3;

// Where `uv` in the box samples the photo: cover-fit, scaled up and shifted by the parallax.
fn photoUV(uv: vec2f) -> vec2f {
  let fit = (params.size.x / params.size.y) / (params.photoSize.x / params.photoSize.y);
  let cover = select(vec2f(1.0, 1.0 / fit), vec2f(fit, 1.0), fit < 1.0);
  return 0.5 + (uv - 0.5) * cover / SCALE - vec2f(0.0, params.parallax * (SCALE - 1.0) / 4.0);
}

fn colorAt(point: vec2f) -> vec3f {
  return textureSampleLevel(photo, photoSampler, photoUV(point / params.size), 0.0).rgb;
}

// How strongly the dots show at `screen` while the mouse is held down: a disc spreading from the cursor with a
// ragged, dithered rim. Fully held, it is wide enough to cover the screen from anywhere.
fn held(screen: vec2f) -> f32 {
  let height = params.viewport.y;
  let ragged = 0.1 * pow(noise(screen / height * 8.0), 2.0) * vec2f(params.viewport.x, -height);
  let reach = length(vec2f(params.viewport.x / 2.0, height)) / height;
  let away = length(screen + ragged - params.cursor) / height / ((1.0 + RIM) * reach);
  let radius = params.hold * reach;
  return min(1.0, params.hold * 10.0) * (1.0 - smoothstep(radius * (1.0 - RIM), radius, away));
}

// How much of a layer has come in at `progress`, each block a little later by its `delay`.
fn arrived(progress: f32, delay: f32) -> f32 {
  return 1.0 - smoothstep(0.0, 1.0, (1.0 - clamp(progress, 0.0, 1.0)) * (1.0 + delay));
}

@fragment fn fs_main(@builtin(position) position: vec4f) -> @location(0) vec4f {
  let point = position.xy / params.pixelRatio;
  let block = (floor(point / BLOCK) + 0.5) * BLOCK;
  let screen = params.origin + block;
  let slot = threshold(floor(point / PIXEL));

  let dots = select(INK, DOT, sparse(dot(colorAt(block), vec3f(1.0 / 3.0))) > slot);
  // Holding the mouse down, or just moving it across, turns the photo back into dots.
  let image = select(colorAt(point), dots, max(held(screen), trailAt(trail, screen)) > slot);

  // The way in, measured on lamalama: the grey block scatters into dots, and the dots into the photo.
  let delay = 0.5 * pow(noise(block / params.size * 8.0), 2.0);
  if (arrived(params.reveal * 1.5 - 0.5, delay) > slot) {
    return vec4f(image, 1.0);
  }
  if (arrived(params.reveal * 1.5, delay) > slot) {
    return vec4f(dots, 1.0);
  }
  return vec4f(DOT, 1.0);
}
