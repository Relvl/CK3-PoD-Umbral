import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/cyrillic-400.css'
import '@fontsource/merriweather/latin-400.css'
import '@fontsource/merriweather/cyrillic-400.css'
import './style.css'
import {
  el,
  worlds,
  colors,
  regions,
  byId,
  language,
  lang,
  tr,
  t,
  icon,
  lens,
  type World,
} from './model'
import { initChart, translateChart, paint, focusWorld } from './chart'
import { card } from './guide'

const panel = el('#panel'),
  query = el<HTMLInputElement>('#query'),
  results = el('#results')
let selected: World | undefined
const history: World[] = []
const artwork = `<svg id="art" viewBox="0 0 320 144" aria-hidden="true">
 <defs><radialGradient id="moonlight"><stop stop-color="#bca2ed" stop-opacity=".42"/><stop offset="1" stop-color="#9072e4" stop-opacity="0"/></radialGradient></defs>
 <g transform="translate(160 74)" stroke="#ae96d6" fill="none" stroke-width=".8">
 <circle r="73" fill="url(#moonlight)" stroke="none"/>
 <circle r="53" opacity=".55"/><circle r="59" stroke-dasharray="1 4"/>
 <ellipse rx="99" ry="27" transform="rotate(-16)" opacity=".7"/><ellipse rx="99" ry="27" transform="rotate(16)" opacity=".7"/>
 <path d="M-148 0H148M0 -70V68" opacity=".4"/>
 <path d="M0 -65 9 -15 66 0 9 15 0 65 -9 15 -66 0 -9 -15Z" stroke="#dcba79"/>
 <circle r="37" fill="#19152b" stroke="#dfbd80"/>
 <path d="M-31 0Q0 -32 31 0Q0 32 -31 0Z" stroke="#e1c287"/>
 <circle r="13" stroke="#ebcc8d"/><path d="M0 -10 2 -2 9 0 2 2 0 10 -2 2 -9 0 -2 -2Z" fill="#ebcc8d" stroke="none"/>
 ${[-122, -93, -74, 74, 93, 122].map((x, i) => `<path transform="translate(${x} ${[0, -31, 39, -39, 31, 0][i]})" d="M0 -5 1 -1 4 0 1 1 0 5 -1 1 -4 0 -1 -1Z" fill="#e1c58f" stroke="none"/>`).join('')}
 </g></svg>`
function welcome() {
  const row = (symbol: string, description: string) =>
    '<div class="row">' + symbol + '<div>' + description + '</div></div>'
  const linkIcon = (arrow: boolean) =>
    icon(
      'M5 12h14M5 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0' +
        (arrow ? 'm11 -4 5 4-5 4' : 'M23 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0'),
    )
  return `<div id="welcome">${artwork}
 <h2>${t('Карта открытий', 'Discovery map')}</h2>
 <p>${t('Выберите мир на карте, чтобы узнать, как его открыть, что потребуется для входа и какие награды можно найти.', 'Select a realm to explore its discovery conditions, entry requirements and possible rewards.')}</p>
 <h3>${t('Связи', 'Connections')}</h3>
 ${row(linkIcon(false), t('Миры открывают друг друга', 'Each realm reveals the other'))}
 ${row(linkIcon(true), t('Открытие по направлению стрелки', 'Discovery follows the arrow'))}
 <p class="hint">${t('В уже известный мир можно отправиться напрямую, если выполнены условия входа.', 'Once a realm is known, you can visit it directly if you meet its entry requirements.')}</p>
 <h3>${t('Области Умбры', 'Regions of the Umbra')}</h3>
 <div id="regions">${Object.entries(regions)
   .map(
     ([id, name]) =>
       `<div><i style="color:${colors[id]}"></i>${tr(name)}</div>`,
   )
   .join('')}</div>
 <h3>${t('Управление', 'Controls')}</h3>
 ${row(icon('M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 6v5'), t('Колесо мыши меняет масштаб', 'Scroll to zoom'))}
 ${row(icon('M3 12h18M12 3v18M6 9l-3 3 3 3M18 9l3 3-3 3M9 6l3-3 3 3M9 18l3 3 3-3'), t('Зажмите кнопку мыши и тяните карту', 'Drag to pan the map'))}
 </div>`
}
function render() {
  panel.innerHTML = selected ? card(selected, history.length > 0) : welcome()
  panel.scrollTop = 0
}
function choose(w?: World, save = true) {
  if (!w) history.length = 0
  else if (selected && w !== selected && save) history.push(selected)
  selected = w
  paint(w)
  render()
}
panel.onclick = (e) => {
  const b = (e.target as Element).closest('button')
  if (!b) return
  if (b.id === 'close') choose()
  if (b.id === 'back') choose(history.pop(), false)
  if (b.id === 'locate' && selected) focusWorld(selected)
  if (b.dataset.world) choose(byId.get(b.dataset.world))
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/ё/g, 'е')
    .normalize('NFD')
    .replace(/[\u0300-\u036f'’"-]/g, '')
    .trim()
let matches: World[] = [],
  cursor = 0
function hide() {
  results.hidden = true
  query.setAttribute('aria-expanded', 'false')
  query.removeAttribute('aria-activedescendant')
}
function highlight() {
  const options = results.querySelectorAll('button')
  options.forEach((b, i) =>
    b.setAttribute('aria-selected', String(i === cursor)),
  )
  options[cursor]?.scrollIntoView({ block: 'nearest' })
  if (options[cursor])
    query.setAttribute('aria-activedescendant', options[cursor].id)
}
function search() {
  const term = normalize(query.value)
  if (!term) {
    hide()
    return
  }
  const score = (w: World) =>
    Math.min(
      ...w.name.map((name) => {
        const s = normalize(name)
        return s === term
          ? 0
          : s.startsWith(term)
            ? 1
            : s.includes(term)
              ? 2
              : 3
      }),
    )
  matches = worlds
    .filter((w) => score(w) < 3)
    .sort((a, b) => score(a) - score(b) || tr(a.name).localeCompare(tr(b.name)))
  cursor = 0
  results.innerHTML =
    matches
      .map(
        (w, i) =>
          `<button role="option" id="option-${i}" data-index="${i}"><i style="color:${colors[w.region]}"></i><span>${tr(w.name)}<small>${w.name[1 - lang]}</small></span></button>`,
      )
      .join('') || '<p>' + t('Миры не найдены', 'No realms found') + '</p>'
  results.hidden = false
  results.scrollTop = 0
  query.setAttribute('aria-expanded', 'true')
  highlight()
}
function submit(i: number) {
  if (!matches[i]) return
  choose(matches[i])
  focusWorld(matches[i])
  query.value = ''
  hide()
  query.blur()
}
query.oninput = search
query.onfocus = search
query.onkeydown = (e) => {
  if (e.key === 'Escape') {
    e.stopPropagation()
    query.value = ''
    hide()
    query.blur()
    return
  }
  if (results.hidden) return
  if (e.key === 'Enter') {
    submit(cursor)
    return
  }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    cursor = Math.max(
      0,
      Math.min(matches.length - 1, cursor + (e.key === 'ArrowDown' ? 1 : -1)),
    )
    highlight()
  }
}
results.onclick = (e) => {
  const index = (e.target as Element).closest('button')?.dataset.index
  if (index) submit(Number(index))
}
document.addEventListener('pointerdown', (e) => {
  if (!(e.target as Element).closest('#searchBox')) hide()
})
document.addEventListener('keydown', (e) => {
  if (e.target === query) return
  if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
    e.preventDefault()
    query.focus()
  }
  if (e.key === 'Escape') {
    hide()
    choose()
  }
})
function ui() {
  document.documentElement.lang = lang ? 'en' : 'ru'
  const name = t('Атлас Умбры', 'Umbral Atlas')
  document.title = name + ' · Princes of Darkness'
  el('h1').textContent = name
  el('#lens').innerHTML = lens
  query.placeholder = t(
    'Поиск миров на русском и английском',
    'Search realms in English or Russian',
  )
  query.setAttribute('aria-label', query.placeholder)
  el('#map').setAttribute('aria-label', name)
  el('footer').innerHTML =
    '<span>PoD 1.21.2 · ' +
    t('Атлас', 'Atlas') +
    ' 0.1.0</span><span>' +
    t('Данные от 21.12.2026', 'Data · 21 Dec 2026') +
    '</span>'
  document
    .querySelectorAll<HTMLButtonElement>('#languages button')
    .forEach((b, i) => {
      b.setAttribute('aria-pressed', String(i === lang))
      b.onclick = () => {
        if (i === lang) return
        language(i)
        translateChart()
        ui()
      }
    })
  render()
}
initChart(choose)
ui()
