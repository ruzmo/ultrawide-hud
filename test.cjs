const test = require('node:test'),
  assert = require('node:assert/strict')
const { layout } = require('./layout.js')
test('fits every crop and overlay in frame', () => {
  for (const ratio of [16 / 9, 21 / 9, 3440 / 1440, 32 / 9]) {
    const presets = Array.from({ length: 4 }, (_, i) => ({
      w: 0.1,
      h: 0.2,
      x: i / 3,
      y: 1 - i / 3,
      u: i / 3,
      v: 1 - i / 3,
      s: 1,
    }))
    const stack = layout(presets, ratio)
    assert.equal(stack.length, 5)
    assert.ok(Math.abs(stack[0][2] * ratio - 16 / 9) < 1e-6)
    for (const [x, y, w, h, u, v, d, e] of stack) {
      assert.ok(x >= 0 && y >= 0 && x + w <= 1.000001 && y + h <= 1.000001)
      assert.ok(u >= 0 && v >= 0 && u + d <= 1.000001 && v + e <= 1.000001)
      assert.ok(Math.abs((w * ratio) / h - (d * 16) / 9 / e) < 1e-6)
    }
  }
})
test('bounds extreme moves and scaling', () => {
  const layers = [{ x: -1, y: 2, w: 1, h: 1, u: 1, v: 1, s: 3 }]

  assert.deepEqual(
    Array.from(layout(layers, 32 / 9)[1]),
    [0, 0, 1, 1, 0, 0.5, 1, 0.5],
  )
})
