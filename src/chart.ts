import {
  worlds,
  colors,
  regions,
  edges,
  el,
  fit,
  tr,
  t,
  type World,
} from './model'
const map = el('#map'),
  plane = el('#plane'),
  tip = el('#tip'),
  sky = el('#sky')
let base = 1,
  zoom = 1,
  x = 0,
  y = 0,
  width = 0,
  height = 0,
  active: World | undefined
let select: (w?: World) => void
const circle = (r: number, attrs = '') => `<circle r="${r}" ${attrs}/>`
const rays = (n: number, r: number, d: number) =>
  Array.from(
    { length: n },
    (_, i) =>
      `<path transform="rotate(${(i * 360) / n})" d="M0 -${r}v${i % 3 ? d / 2 : d}"/>`,
  ).join('')
const star = 'M0 -8 1.6 -1.6 7 0 1.6 1.6 0 8 -1.6 1.6 -7 0 -1.6 -1.6Z'
const sigils: Record<string, string> = {
  penumbra:
    'M10 0A10 10 0 1 1-10 0 10 10 0 1 1 10 0M-10 0H10M0 -10V10M0 -10Q-9 0 0 10Q9 0 0 -10',
  dreaming: 'M4 -10A10.7 10.7 0 1 0 10 6Q-5 7 4 -10M7 -6V1M4 -2.5H10',
  spirit_wilds:
    'M0 11V-4M0 4Q-9 4 -10 -6L-7 -3 -9 -11M0 4Q9 4 10 -6L7 -3 9 -11M0 0L-4 -5V-9M0 0L4 -5V-9',
  underworld:
    'M-5 9V4C-14 -4 -6 -11 0 -10C6 -11 14 -4 5 4V9ZM-5 -2L-2 0L-5 1ZM5 -2L2 0L5 1ZM0 6V9M-2 6V9M2 6V9',
  astral_reaches:
    'M-12 0Q0 -14 12 0Q0 14 -12 0M4 0A4 4 0 1 1-4 0 4 4 0 1 1 4 0M0 -12V-8M0 8V12',
  deep_umbra:
    'M0 -12L10 6H-10ZM0 12L10 -6H-10ZM2 0A2 2 0 1 1-2 0 2 2 0 1 1 2 0',
}
const major = (w: World) => w.radius >= 35
const groupTitles: [string, number, number][] = [
  ['deep_umbra', -419, -436],
  ['astral_reaches', 0, -393],
  ['dreaming', 430, -436],
  ['spirit_wilds', -380, 400],
  ['underworld', 394, 400],
  ['special', 0, 417],
]
function background() {
  const cv = el<HTMLCanvasElement>('canvas'),
    ctx = cv.getContext('2d')!
  cv.width = width
  cv.height = height
  let seed = 23
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  // Multi-scale noise gives the sky a soft, cloudy band without a bitmap asset.
  for (let size = 8; size < 360; size *= 2) {
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const p = c.getContext('2d')!
    for (let i = 0; i < size; i++)
      for (let j = 0; j < size; j++) {
        p.fillStyle = 'rgba(134,100,218,' + Math.pow(rnd(), 4) * 0.042 + ')'
        p.fillRect(i, j, 1, 1)
      }
    ctx.drawImage(c, 0, 0, width, height)
  }
  for (let i = 0; i < (width * height) / 560; i++) {
    const a = rnd() * width,
      b = rnd() * height,
      r = rnd()
    ctx.fillStyle = 'rgba(224,215,255,' + (0.09 + r * 0.5) + ')'
    ctx.beginPath()
    ctx.arc(a, b, 0.28 + r ** 5 * 0.94, 0, 7)
    ctx.fill()
    if (r > 0.985) {
      ctx.fillRect(a - 3, b - 0.28, 6, 0.56)
      ctx.fillRect(a - 0.28, b - 4, 0.56, 8)
    }
  }
}
function ornaments() {
  el('#ornament').innerHTML =
    `<g fill="none" stroke="#cfb4ef" stroke-width=".75" opacity=".16">
 ${circle(126)}${circle(130, 'stroke-dasharray="1 5"')}${circle(264, 'stroke-dasharray="2 7"')}${circle(420)}${circle(425)}${rays(240, 420, 9)}
 <ellipse rx="667" ry="423" stroke-dasharray="2 6"/>${circle(78)}${rays(72, 78, 8)}
 </g><g stroke="#d7b87b" opacity=".55" fill="none">${circle(60)}${circle(64, 'stroke-dasharray="1 4"')}${rays(12, 65, 10)}</g>
 <rect x="-139" y="324" width="278" height="72" rx="34" fill="#14111f" stroke="#c29f6a" stroke-dasharray="2 4" opacity=".64"/>
 ${groupTitles.map(([key, x, y]) => `<g transform="translate(${x} ${y})" fill="${colors[key] || '#e3c48f'}"><text class="region">${key === 'special' ? t('Особые миры', 'Special realms') : tr(regions[key])}</text></g>`).join('')}`
}
// Bend longer connections around intervening medallions. Keep both ends
// tangent to the node boundaries, including the space for a single arrowhead.
function route(a: World, b: World) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    d = Math.hypot(dx, dy)
  const candidates = worlds.filter(
    (p) =>
      p !== a &&
      p !== b &&
      Math.hypot(a.x - p.x, a.y - p.y) + Math.hypot(b.x - p.x, b.y - p.y) <
        d + 120,
  )
  let best = Infinity,
    control = [0, 0]
  for (const offset of [0, 32, -32, 64, -64, 96, -96, 138, -138, 190, -190]) {
    if (Math.abs(offset) > d * 0.68) continue
    const cx = (a.x + b.x) / 2 - (offset * dy) / d,
      cy = (a.y + b.y) / 2 + (offset * dx) / d
    let score = Math.abs(offset) * 0.045
    for (const p of candidates) {
      const u = Math.max(
        0,
        Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (d * d)),
      )
      const qx = a.x + dx * u - (2 * (1 - u) * u * offset * dy) / d
      const qy = a.y + dy * u + (2 * (1 - u) * u * offset * dx) / d
      const intrusion = p.radius + 6 - Math.hypot(p.x - qx, p.y - qy)
      if (intrusion > 0) score += intrusion
    }
    if (score < best) {
      best = score
      control = [cx, cy]
    }
    if (score === 0) break
  }
  const [cx, cy] = control
  function rim(w: World) {
    const k = (w.radius + 2) / Math.hypot(cx - w.x, cy - w.y)
    return [w.x + (cx - w.x) * k, w.y + (cy - w.y) * k].join(' ')
  }
  return 'M' + rim(a) + ' Q' + control.join(' ') + ' ' + rim(b)
}
function makeWeb() {
  el('#defs').innerHTML =
    Object.entries(colors)
      .map(
        ([k, c]) =>
          `<radialGradient id="g${k}" cx="50%" cy="35%" r="70%"><stop stop-color="#161423"/><stop offset="1" stop-color="${c}" stop-opacity=".29"/></radialGradient>`,
      )
      .join('') +
    '<marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 8 4 0 8 2 4Z" fill="#d2c4dc"/></marker>'
  el('#web').innerHTML = edges
    .map(({ a, b, both }) => {
      return `<path fill="none" d="${route(a, b)}" stroke="${a.region === b.region ? colors[a.region] : '#b6a9c5'}" ${both ? '' : 'marker-end="url(#arrow)"'}/>`
    })
    .join('')
}
function makeNodes() {
  el('#stars').innerHTML = worlds
    .map((w) => {
      const r = w.radius,
        c = colors[w.region],
        big = r >= 26
      return `<g id="w-${w.id}" data-key="${w.id}" transform="translate(${w.x} ${w.y})" style="color:${c}" class="node" role="button" aria-label="${tr(w.name)}">
 ${circle(r + 4, 'class="halo" fill="none" stroke="currentColor"')}
 ${circle(r, 'fill="#100f1c" stroke="currentColor" stroke-width="1.25"')}
 ${circle(r - 1, 'fill="url(#g' + w.region + ')"')}
 ${circle(r - (big ? 4 : 2.6), 'fill="none" stroke="currentColor" opacity=".55" stroke-width=".65"')}
 ${big ? '<g stroke="currentColor" fill="none" opacity=".8" stroke-width=".8">' + rays(24, r + 2, 3) + '</g>' : ''}
 <g class="symbol">${major(w) ? `<path transform="translate(0 ${w.id === 'earth' ? -11 : -12})" d="${sigils[w.region]}" fill="none" stroke="currentColor" stroke-width="1.2"/>` : `<path d="${star}" transform="scale(${r / 22})" fill="currentColor"/>`}</g><text></text></g>`
    })
    .join('')
}
const ctx = document.createElement('canvas').getContext('2d')!
let measured = false
function label(w: World) {
  const n = el('#w-' + w.id),
    r = w.radius,
    txt = el('#w-' + w.id + ' text')
  const show = r >= 26 || zoom >= 2.4 || n.classList.contains('lit')
  const labelKey = String(show) + String(measured)
  if (txt.dataset.state === labelKey) return
  txt.dataset.state = labelKey
  const symbol = n.querySelector<SVGElement>('.symbol')!
  symbol.style.display = show && !major(w) ? 'none' : ''
  if (!show) {
    txt.innerHTML = ''
    return
  }
  const name = tr(w.name),
    max = major(w) ? 2 : 4
  ctx.font = '100px Merriweather'
  let size = major(w) ? r * 0.33 : r * 0.44,
    lines: string[] = []
  for (; size > 1; size -= 0.15) {
    lines = ['']
    for (const word of name.split(' ')) {
      let s = (lines.at(-1) + ' ' + word).trim()
      if (lines.at(-1) && (ctx.measureText(s).width * size) / 100 > r * 1.43)
        lines.push(word)
      else lines[lines.length - 1] = s
    }
    if (
      lines.length <= max &&
      lines.every((s) => (ctx.measureText(s).width * size) / 100 < r * 1.44) &&
      lines.length * size * 1.15 < r * (major(w) ? 0.65 : 1.28)
    )
      break
  }
  txt.setAttribute('font-size', String(size))
  txt.innerHTML = lines
    .map(
      (l, i) =>
        `<tspan x="0" y="${(major(w) ? r * 0.23 : 0) + (i - (lines.length - 1) / 2) * size * 1.14 + size * 0.34}">${l}</tspan>`,
    )
    .join('')
}
export function paint(w?: World) {
  active = w
  const lit = new Set<World>()
  if (w) lit.add(w)
  edges.forEach(({ a, b }, i) => {
    let on = a === w || b === w
    if (on) {
      lit.add(a)
      lit.add(b)
    }
    el('#web').children[i].setAttribute('class', on ? 'lit' : w ? 'dim' : '')
  })
  for (const v of worlds) {
    const node = el('#w-' + v.id)
    node.classList.toggle('dim', !!w && !lit.has(v))
    node.classList.toggle('lit', lit.has(v))
    node.classList.toggle('selected', w === v)
    label(v)
  }
}
function update() {
  const s = base * zoom
  plane.setAttribute(
    'transform',
    `translate(${width / 2 + x} ${height / 2 + y}) scale(${s})`,
  )
  el('#scale').textContent = Math.round(zoom * 100) + '%'
  tip.hidden = true
}
export function reset() {
  zoom = 1
  x = y = 0
  update()
  worlds.forEach(label)
}
export function focusWorld(w: World) {
  zoom = Math.max(1.7, Math.min(7, 62 / (w.radius * base)))
  x = -w.x * base * zoom
  y = -w.y * base * zoom
  update()
  worlds.forEach(label)
}
function magnify(f: number, px = 0, py = 0) {
  const old = zoom
  zoom = Math.max(0.65, Math.min(18, zoom * f))
  x = px + ((x - px) * zoom) / old
  y = py + ((y - py) * zoom) / old
  update()
  if (old < 2.4 !== zoom < 2.4) worlds.forEach(label)
}
export function translateChart() {
  ornaments()
  makeNodes()
  paint(active)
  for (let [id, str] of [
    ['fit', t('Вся карта', 'Fit map')],
    ['minus', t('Отдалить', 'Zoom out')],
    ['plus', t('Приблизить', 'Zoom in')],
  ]) {
    el('#' + id).title = str
    el('#' + id).setAttribute('aria-label', str)
  }
  el('#fit').innerHTML = fit
  el('#count').textContent =
    `${worlds.length} ${t('миров', 'realms')}  ·  ${edges.length} ${t('связь', 'links')}`
}
export function initChart(fn: typeof select) {
  select = fn
  makeWeb()
  translateChart()
  new ResizeObserver(() => {
    width = map.clientWidth
    height = map.clientHeight
    const next = Math.min((width - 32) / 1370, (height - 24) / 940)
    x *= next / base
    y *= next / base
    base = next
    background()
    update()
  }).observe(map)
  document.fonts.ready.then(() => {
    measured = true
    worlds.forEach(label)
  })
  el('#fit').onclick = reset
  el('#plus').onclick = () => magnify(1.45)
  el('#minus').onclick = () => magnify(1 / 1.45)
  map.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      const rect = map.getBoundingClientRect()
      magnify(
        Math.exp(-Math.max(-180, Math.min(180, e.deltaY)) * 0.0021),
        e.clientX - rect.x - width / 2,
        e.clientY - rect.y - height / 2,
      )
    },
    { passive: false },
  )
  let drag:
    | { a: number; b: number; x: number; y: number; w?: World; moved: boolean }
    | undefined
  function hit(e: PointerEvent) {
    const id = (e.target as Element).closest<SVGGElement>('.node')?.dataset.key
    return id ? worlds.find((w) => w.id === id) : undefined
  }
  sky.onpointerdown = (e) => {
    if (e.button !== 0) return
    drag = { a: e.clientX, b: e.clientY, x, y, w: hit(e), moved: false }
    sky.setPointerCapture(e.pointerId)
    tip.hidden = true
  }
  sky.onpointermove = (e) => {
    if (drag) {
      let dx = e.clientX - drag.a,
        dy = e.clientY - drag.b
      if (Math.hypot(dx, dy) > 3) drag.moved = true
      if (drag.moved) {
        x = drag.x + dx
        y = drag.y + dy
        update()
      }
      return
    }
    const w = hit(e)
    tip.hidden = !w
    if (w) {
      tip.textContent = tr(w.name)
      tip.style.borderColor = colors[w.region]
      const b = map.getBoundingClientRect()
      tip.style.left =
        Math.max(
          4,
          Math.min(width - tip.offsetWidth - 6, e.clientX - b.x + 14),
        ) + 'px'
      tip.style.top =
        Math.max(4, e.clientY - b.y - tip.offsetHeight - 12) + 'px'
    }
  }
  sky.onpointerleave = () => (tip.hidden = true)
  sky.onpointerup = (e) => {
    if (drag && !drag.moved) select(drag.w)
    drag = undefined
  }
  sky.onpointercancel = () => {
    drag = undefined
  }
  map.onkeydown = (e) => {
    if (e.key === '+' || e.key === '=') magnify(1.4)
    if (e.key === '-') magnify(1 / 1.4)
    if (e.key === '0') reset()
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      x += e.key === 'ArrowLeft' ? 60 : e.key === 'ArrowRight' ? -60 : 0
      y += e.key === 'ArrowUp' ? 60 : e.key === 'ArrowDown' ? -60 : 0
      update()
    }
  }
}
