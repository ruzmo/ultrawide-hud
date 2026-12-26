'use strict'
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const W = 16 / 9
function box(r, ratio) {
  r.w = clamp(r.w, 0.01, 1)
  r.h = clamp(r.h, 0.01, 1)
  r.x = clamp(r.x, 0, 1 - r.w)
  r.y = clamp(r.y, 0, 1 - r.h)
  const scale = Math.min(r.s, W / (ratio * r.w), 1 / r.h),
    w = ((r.w * ratio) / W) * scale,
    h = r.h * scale
  r.u = clamp(r.u, 0, Math.max(0, 1 - w))
  r.v = clamp(r.v, 0, Math.max(0, 1 - h))
  return [r.x, r.y, r.w, r.h, r.u, r.v, w, h]
}
function layout(regions, ratio) {
  const f = Math.min(1, W / ratio)
  return [
    [(1 - f) / 2, 0, f, 1, 0, 0, 1, 1],
    ...regions.map((r) => box(r, ratio)),
  ]
}

if (typeof module !== 'undefined') module.exports = { layout, box }
