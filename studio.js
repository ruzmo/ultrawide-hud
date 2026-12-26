'use strict'
const $ = (id) => document.getElementById(id),
  demo = sampleFrame(),
  video = document.createElement('video')

let image = demo,
  ratio = 21 / 9,
  stream,
  projector,
  regions = [],
  active = 0,
  drag,
  frame = 0
const note = (s) => ($('info').textContent = s)
const fields = [
  ['w', 'Width'],
  ['h', 'Height'],
  ['x', 'Source X'],
  ['y', 'Source Y'],
  ['u', 'Output X'],
  ['v', 'Output Y'],
  ['s', 'Scale'],
]
const defaults = () =>
  [
    ['Lap', 12, 12, 264, 116, 0.018, 0.028],
    ['Timer', 2228, 12, 280, 116, 0.836, 0.028],
    ['Map', 12, 859, 264, 209, 0.018, 0.78],
    ['Speed', 2228, 920, 280, 148, 0.836, 0.835],
  ].map(([name, x, y, w, h, u, v]) => ({
    name,
    x: x / 2520,
    y: y / 1080,
    w: w / 2520,
    h: h / 1080,
    u,
    v,
    s: 1,
  }))

const dimensions = () =>
  image === video
    ? [video.videoWidth, video.videoHeight]
    : [image.width, image.height]
function layers() {
  return layout(regions, ratio)
}
function render() {
  const [w, h] = dimensions()
  if (!w || !h) return
  ratio = w / h
  const out = $('out'),
    src = $('src'),
    a = out.getContext('2d'),
    b = src.getContext('2d')
  if (src.width !== w || src.height !== h) {
    src.width = w
    src.height = h
    $('size').textContent = w + ' × ' + h
  }
  const boxes = layers()
  for (const [x, y, r, t, u, v, m, n] of boxes)
    a.drawImage(
      image,
      x * w,
      y * h,
      r * w,
      t * h,
      u * out.width,
      v * out.height,
      m * out.width,
      n * out.height,
    )
  b.drawImage(image, 0, 0, w, h)
  const edge = boxes[0][0] * w
  b.fillStyle = '#090c16a8'
  b.fillRect(0, 0, edge, h)
  b.fillRect(w - edge, 0, edge, h)
  b.lineWidth = w / 480
  b.strokeStyle = '#fff9'
  b.strokeRect(edge, 0, w - edge * 2, h)
  regions.forEach((r, i) => {
    b.strokeStyle = i === active ? '#c0ff60' : '#fff'
    b.lineWidth = w / (i === active ? 270 : 475)
    b.strokeRect(r.x * w, r.y * h, r.w * w, r.h * h)
  })
  if (projector && !projector.closed) {
    let c
    try {
      c = projector.document.querySelector('canvas')
    } catch {
      projector = null
      return
    }
    if (c) {
      if (c.width !== out.width) {
        c.width = out.width
        c.height = out.height
      }
      c.getContext('2d').drawImage(out, 0, 0)
    }
  }
}
function tick() {
  if (image === video && stream) {
    render()
    frame = video.requestVideoFrameCallback(tick)
  }
}
function refresh() {
  render()
  const r = regions[active]
  $('name').value = r?.name || ''
  $('layers').replaceChildren(
    ...regions.map((p, i) => {
      const e = document.createElement('button')
      e.className = 'layer' + (i === active ? ' on' : '')
      const name = document.createElement('b'),
        count = document.createElement('span')
      name.textContent = p.name
      count.textContent =
        Math.round(p.w * $('src').width) +
        ' × ' +
        Math.round(p.h * $('src').height)
      e.append('▣ ', name, count)
      e.onclick = () => {
        active = i
        refresh()
      }
      return e
    }),
  )
  sync()
}
function sync() {
  const r = regions[active]
  for (const [k] of fields) {
    $('f' + k).value = r[k] * 1000
    $('o' + k).textContent = +(r[k] * 100).toFixed(1) + '%'
  }
}
for (const [k, label] of fields) {
  const e = document.createElement('div')
  e.innerHTML = `<label for="f${k}">${label}<output id="o${k}"></output></label><input id="f${k}" type="range" min="${k === 's' ? 100 : k === 'h' || k === 'w' ? 10 : 0}" max="${k === 's' ? 3000 : 1000}">`
  $('ranges').append(e)
  $('f' + k).oninput = (ev) => {
    regions[active][k] = +ev.target.value / 1000
    refresh()
  }
}
$('name').oninput = (e) => {
  regions[active].name = e.target.value
  $('layers').children[active].querySelector('b').textContent = e.target.value
}
$('add').onclick = () => {
  if (regions.length >= 12) return note('Maximum of 12 regions.')
  active =
    regions.push({
      name: 'Region ' + (regions.length + 1),
      w: 0.14,
      h: 0.14,
      x: 0.4,
      y: 0.4,
      u: 0.4,
      v: 0.4,
      s: 1,
    }) - 1
  refresh()
}
$('remove').onclick = () => {
  if (regions.length === 1) return note('Keep at least one HUD region.')
  regions.splice(active, 1)
  active = 0
  refresh()
}
for (const canvas of [$('src'), $('out')]) {
  const dest = canvas === $('out'),
    [X, Y] = dest ? ['u', 'v'] : ['x', 'y']
  function point(e) {
    let b = canvas.getBoundingClientRect()
    return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]
  }
  canvas.onpointerdown = (e) => {
    const [x, y] = point(e)
    for (let i = regions.length - 1; i >= 0; i--) {
      const r = regions[i],
        a = box(r, ratio).slice(dest ? 4 : 0)
      if (x >= a[0] && y >= a[1] && x <= a[0] + a[2] && y <= a[1] + a[3]) {
        drag = { canvas, i, x: x - r[X], y: y - r[Y] }
        active = i
        canvas.setPointerCapture(e.pointerId)
        refresh()
        break
      }
    }
  }
  canvas.onpointermove = (e) => {
    if (drag?.canvas !== canvas) return
    const [x, y] = point(e),
      r = regions[drag.i]
    r[X] = x - drag.x
    r[Y] = y - drag.y
    render()
    sync()
  }
  canvas.onpointercancel =
    canvas.onlostpointercapture =
    canvas.onpointerup =
      () => {
        drag = null
      }
}
function reset() {
  regions = defaults()
  active = 0
  $('presets').value = ''
  note('')
  refresh()
}
function stop() {
  if (stream) {
    for (const t of stream.getTracks()) t.stop()
    stream = null
    video.cancelVideoFrameCallback(frame)
    video.srcObject = null
  }
  $('capture').textContent = '＋　Capture'
}
function show(source, label) {
  image = source
  $('mode').textContent =
    source === demo ? 'Demo' : source === video ? 'Live' : 'Still'
  $('status').textContent = label
  refresh()
  if (ratio < W - 0.001)
    note('Use a 16:9 or wider source. Narrow inputs stretch in this preview.')
  else note('')
}
function sample() {
  stop()
  image = demo
  reset()
  show(demo, 'Sample feed')
}
$('capture').onclick = async () => {
  if (stream) return sample()
  try {
    stream = await navigator.mediaDevices.getDisplayMedia({
      video: { frameRate: { ideal: 60 } },
      audio: false,
    })
    video.srcObject = stream
    video.muted = true
    stream.getVideoTracks()[0].onended = sample
    await video.play()
    if (!stream) return
    $('capture').textContent = 'Stop capture'
    show(video, 'Window capture')
    tick()
  } catch {
    sample()
    note(
      'Capture cancelled or unavailable. Try Chrome or Edge, or open an image.',
    )
  }
}
$('file').onclick = () => $('picker').click()
$('picker').onchange = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  e.target.value = ''
  try {
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size > 50000000
    )
      throw Error()
    const bitmap = await createImageBitmap(file)
    if (bitmap.width > 8192 || bitmap.height > 8192) throw Error()
    stop()
    show(bitmap, 'Local image')
  } catch {
    note('Choose a PNG, JPEG or WebP up to 50 MB and 8192 px per side.')
  }
}
$('pop').onclick = () => {
  if (projector && !projector.closed) {
    projector.focus()
    return
  }
  projector = window.open('', '_blank', 'popup,width=960,height=540')
  if (!projector) return note('Allow pop-up windows to use the projector.')
  const d = projector.document
  d.title = 'FrameFold • 16×9'
  d.body.style.cssText =
    'background:black;margin:0;display:grid;place-items:center;height:100vh;overflow:hidden'
  const c = d.createElement('canvas')
  c.style.cssText = 'width:min(100vw,177.77778vh);aspect-ratio:16/9'
  d.body.append(c)
  render()
}
window.addEventListener('pagehide', () => {
  stop()
  if (projector && !projector.closed) projector.close()
})
const layouts = new Map()
try {
  for (const [k, v] of JSON.parse(localStorage.getItem('framefold.1') || '[]'))
    if (
      typeof k === 'string' &&
      Array.isArray(v) &&
      v.length &&
      v.length <= 12 &&
      v.every(
        (r) =>
          typeof r.name === 'string' &&
          fields.every(
            ([f]) => Number.isFinite(r[f]) && r[f] >= 0 && r[f] <= 3,
          ) &&
          r.s >= 0.1,
      )
    )
      layouts.set(k, v)
} catch {}
function choices(key = '') {
  $('presets').replaceChildren(
    new Option('Current layout', ''),
    ...[...layouts.keys()].map((k) => new Option(k, k)),
  )
  $('presets').value = key
}
function persist(key) {
  choices(key)
  try {
    localStorage.setItem('framefold.1', JSON.stringify([...layouts]))
    note(key ? 'Saved on this device.' : 'Layout removed.')
  } catch {
    note('Storage unavailable. Changes last until this window closes.')
  }
}
$('save').onclick = () => {
  const k = prompt('Layout name', $('presets').value)?.trim().slice(0, 64)
  if (!k || (layouts.has(k) && !confirm('Replace this saved layout?'))) return
  layouts.set(k, structuredClone(regions))
  persist(k)
}
$('presets').onchange = (e) => {
  if (e.target.value) {
    regions = structuredClone(layouts.get(e.target.value))
    active = 0
    refresh()
  }
}
$('forget').onclick = () => {
  const k = $('presets').value
  if (k && confirm('Delete this saved layout?')) {
    layouts.delete(k)
    persist('')
  }
}
function save(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
$('export').onclick = () => {
  save(
    new Blob([sceneScript(layers(), ratio)], { type: 'text/plain' }),
    'framefold.lua',
  )
  note('In OBS, add framefold.lua under Tools → Scripts. See Quick guide.')
}
$('png').onclick = () => $('out').toBlob((b) => save(b, 'framefold.png'))
$('res').onchange = () => {
  const c = $('out')
  c.width = +$('res').value
  c.height = c.width / W
  $('dimensions').textContent = c.width + ' × ' + c.height
  render()
}
$('help').onclick = () => $('guide').showModal()
$('sample').onclick = sample
$('reset').onclick = reset
choices()
sample()
$('res').onchange()
