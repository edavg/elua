import { CREAM, sparse, threshold, trailAt } from "./common.wgsl";

struct Params {
  pixelRatio: f32,
}

@group(0) @binding(0) var<uniform> params: Params;
// Mouse blobs: center in CSS px and radius, 0 for an empty slot.
@group(0) @binding(1) var<uniform> trail: array<vec4f, 32>;

// Measured on lamalama: the trail is weighed in BLOCK px squares, each lighting up its 2 px dots.
const BLOCK = 8.0;

// One fragment per dot: cream where the trail lights it, see-through everywhere else.
@fragment fn fs_main(@builtin(position) position: vec4f) -> @location(0) vec4f {
  let point = position.xy / params.pixelRatio;
  let block = (floor(point / BLOCK) + 0.5) * BLOCK;
  if (sparse(trailAt(trail, block)) > threshold(floor(position.xy))) {
    return vec4f(CREAM, 1.0);
  }
  return vec4f(0.0);
}
