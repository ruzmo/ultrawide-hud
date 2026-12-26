// Original test pattern, drawn at 21:9 with its HUD outside the center crop.
function sampleFrame() {
  const c = document.createElement('canvas')
  c.width = 2520
  c.height = 1080
  const g = c.getContext('2d')
  function gradient(y, b, a, z) {
    const f = g.createLinearGradient(0, y, 0, b)
    f.addColorStop(0, a)
    f.addColorStop(1, z)
    return f
  }
  function poly(f, ...pts) {
    g.fillStyle = f
    g.beginPath()
    for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1])
    g.fill()
  }
  function rect(x, y, w, h, f) {
    g.fillStyle = f
    g.fillRect(x, y, w, h)
  }
  function circle(x, y, r, f) {
    g.fillStyle = f
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fill()
  }
  function txt(x, y, s, n, f = 'white') {
    g.font = `italic 900 ${n}px Arial`
    g.fillStyle = f
    g.fillText(s, x, y)
  }
  const sky = g.createLinearGradient(0, 0, 0, 680)
  for (const [p, col] of [
    [0, '#211660'],
    [0.36, '#8442c5'],
    [0.64, '#fe7190'],
    [0.9, '#ffb86f'],
    [1, '#ffc390'],
  ])
    sky.addColorStop(p, col)
  rect(0, 0, 2520, 690, sky)
  let seed = 429
  const rnd = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < 260; i++)
    circle(rnd() * 2520, rnd() * 350, rnd() * 2, '#fffb')
  g.save()
  g.shadowColor = '#ffc465'
  g.shadowBlur = 110
  circle(1430, 394, 230, gradient(155, 620, '#fff6c7', '#ff9162'))
  g.restore()
  for (let i = 0; i < 9; i++) rect(1198, 328 + i * 26, 465, i + 1, '#fa7091')
  for (let i = 0; i < 26; i++) {
    let x = rnd() * 2520,
      y = 210 + rnd() * 300
    poly('#ffd1cc60', x, y, x + 270, y - 9, x + 420, y + 4, x + 155, y + 2)
  }
  for (let j = 0; j < 3; j++) {
    for (let x = -300; x < 2700; x += 80 + rnd() * 170) {
      const y = 425 + j * 84 - 140 * rnd() - Math.abs(x - 1250) * 0.22
      poly(
        ['#ac4e9e', '#6d388b', '#362565'][j],
        x - 300,
        680,
        x,
        y,
        x + 400,
        680,
      )
      poly(
        ['#cd649e', '#924293', '#59317d'][j],
        x,
        y,
        x + 400,
        680,
        x + 154,
        680,
      )
    }
  }
  for (let i = 0; i < 130; i++) {
    let x = rnd() * 2520,
      w = 14 + rnd() * 55,
      b = 675,
      h = rnd() * 90 + Math.abs(x - 1260) * 0.15
    rect(x, b - h, w, h, '#251954')
    rect(x, b - h, 3, h, '#f379a9')
    for (let j = 8; j < h; j += 14)
      if (rnd() > 0.42)
        rect(x + 6, b - h + j, w * 0.46, 4, rnd() > 0.5 ? '#e367c0' : '#8cdfff')
  }
  rect(0, 657, 2520, 423, gradient(657, 1080, '#7a3987', '#100c39'))
  for (let i = 0; i < 35; i++) {
    let y = 663 + rnd() ** 2 * 405
    rect(0, y, 2520, 1 + (y - 660) / 75, '#ff8fcb44')
  }
  for (let k = -10; k <= 10; k++)
    poly('#160d4099', 1260, 655, 1260 + k * 400, 1080, 1290 + k * 400, 1080)
  for (const side of [-1, 1]) {
    g.save()
    g.translate(1260, 0)
    g.scale(side, 1)
    poly('#161039', 0, 655, 1260, 713, 1260, 838)
    poly('#ff56b5', 0, 655, 1260, 751, 1260, 766)
    poly('#8afcff', 0, 657, 1260, 810, 1260, 831)
    poly('#fdca8a', 0, 655, 790, 1080, 827, 1080)
    for (let i = 1; i <= 7; i++) {
      let d = (i / 7) ** 3
      rect(46 + d * 1050, 650 - d * 490, 4 + d * 22, d * 579 + 8, '#201338')
      rect(46 + d * 1050, 650 - d * 490, 4 + d * 14, d * 270 + 5, '#49ffff')
      poly(
        '#fe98d3',
        d * 450 + 20,
        660 + d * 420,
        d * 450 + 20 + d * 25,
        660 + d * 420,
        d * 600 + 26 + d * 26,
        665 + d * 545,
        d * 600 + 26,
        665 + d * 545,
      )
    }
    g.restore()
  }
  // Neon racing coupe
  g.save()
  g.translate(1260, 0)
  g.fillStyle = '#0e062f'
  g.beginPath()
  g.ellipse(0, 949, 314, 41, 0, 0, 7)
  g.fill()
  for (const side of [1, -1]) {
    g.save()
    g.scale(side, 1)
    rect(159, 837, 87, 126, '#080622')
    poly(
      '#ee558a',
      -1,
      709,
      119,
      712,
      163,
      727,
      222,
      799,
      258,
      818,
      245,
      926,
      0,
      942,
    )
    poly('#170d37', -1, 722, 120, 724, 155, 739, 186, 788, 0, 784)
    for (let i = 0; i < 5; i++)
      rect(-1, 737 + i * 10, 139 + i * 7, 4, '#7f4ca9')
    poly('#ffac77', -1, 789, 216, 796, 252, 814, -1, 817)
    poly('#1b0b37', -1, 818, 258, 811, 252, 900, 220, 933, -1, 944)
    poly('#492077', -1, 866, 245, 854, 226, 909, -1, 928)
    poly('#0e082b', -1, 886, 162, 889, 185, 914, -1, 942)
    g.shadowColor = '#ff185f'
    g.shadowBlur = 24
    poly('#ff3078', 53, 833, 242, 823, 226, 850, 73, 859)
    poly('#ffe3c7', 62, 835, 234, 827, 230, 835, 68, 844)
    g.shadowBlur = 0
    rect(135, 889, 65, 10, '#86ffff')
    g.restore()
  }
  txt(-37, 885, 'FF 01', 24)
  g.restore()
  // Source HUD panels
  const lime = '#c0fa64'
  rect(12, 12, 264, 116, '#110d30')
  rect(12, 12, 7, 116, lime)
  txt(36, 53, 'LAP', 26, lime)
  txt(35, 107, '02 / 03', 51)
  rect(2228, 12, 280, 116, '#120e30')
  txt(2250, 53, 'TIME', 26, lime)
  txt(2250, 105, '01:28.46', 48)
  rect(12, 859, 264, 209, '#100e2c')
  g.strokeStyle = '#f7f8ff'
  g.lineWidth = 13
  g.lineJoin = 'round'
  g.beginPath()
  g.moveTo(52, 981)
  g.lineTo(101, 903)
  g.lineTo(238, 918)
  g.lineTo(220, 959)
  g.lineTo(132, 969)
  g.lineTo(113, 1029)
  g.closePath()
  g.stroke()
  circle(184, 911, 14, '#ff50a9')
  poly(lime, 47, 927, 72, 965, 32, 961)
  rect(2228, 920, 280, 148, '#110d30')
  txt(2246, 1008, '248', 76)
  txt(2391, 1007, 'KM/H', 28, lime)
  for (let i = 0; i < 15; i++)
    rect(2249 + i * 16, 1028, 12, 18, i < 12 ? lime : '#595578')
  return c
}
