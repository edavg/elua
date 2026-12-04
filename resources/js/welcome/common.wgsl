// The site's palette (`@theme` in app.css), and the noise and dither the WebGPU scenes build their pixels from.

export const CREAM = vec3f(0.976, 0.957, 0.922);
export const INK = vec3f(0.102, 0.110, 0.110);
// Dots drawn on the ink: a fifth of the way from ink to cream, the same grey lamalama uses.
export const DOT = vec3f(0.277, 0.279, 0.272);

export fn hash(p: vec2f) -> f32 {
  return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453);
}

export fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2f(1.0, 0.0)), u.x),
    mix(hash(i + vec2f(0.0, 1.0)), hash(i + vec2f(1.0, 1.0)), u.x),
    u.y,
  );
}

// 4×4 ordered dither: a cell lights up once its level passes its slot's threshold.
export fn threshold(cell: vec2f) -> f32 {
  var bayer = array<f32, 16>(0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  let slot = vec2u(cell) % 4u;
  return (bayer[slot.y * 4u + slot.x] + 0.5) / 16.0;
}

// lamalama's dim dither, for a level to compare with `threshold`: it lights up to 7 of a 4×4 block's 16 dots.
export fn sparse(level: f32) -> f32 {
  return floor(clamp(level, 0.0, 1.0) * 7.0) / 16.0;
}

// How strongly the mouse's trail (see trail.ts) covers `point`: 1 at a blob's center, fading to 0 at its edge.
export fn trailAt(trail: array<vec4f, 32>, point: vec2f) -> f32 {
  var blobs = trail;
  var spot = 0.0;
  for (var i = 0; i < 32; i++) {
    let blob = blobs[i];
    if (blob.z > 0.0) {
      spot = max(spot, 1.0 - distance(point, blob.xy) / blob.z);
    }
  }
  return spot;
}
