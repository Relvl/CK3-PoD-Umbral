import raw from './atlas.json'
export type Pair = string[]
export type World = {
  special?: boolean
  id: string
  name: Pair
  region: string
  opens: Partial<Record<string, Pair | null>>
  actions: string[]
  finds: string[]
  tags: string[]
  x: number
  y: number
  radius: number
}
type Dictionary = Record<string, Pair>
export const { worlds, actions, rewards, perks } = raw as {
  worlds: World[]
  actions: Dictionary
  rewards: Dictionary
  perks: Record<string, Pair[]>
}
export const regions: Dictionary = {
  deep_umbra: ['Глубокая Умбра', 'Deep Umbra'],
  spirit_wilds: ['Духовные дебри', 'Spirit Wilds'],
  dreaming: ['Грёзы', 'Dreaming'],
  underworld: ['Загробный мир', 'Underworld'],
  astral_reaches: ['Астральные рубежи', 'Astral Reaches'],
  zone: ['Зоны', 'Zones'],
  penumbra: ['Пенумбра', 'Penumbra'],
}
export const colors: Record<string, string> = {
  penumbra: '#efc982',
  deep_umbra: '#9cadff',
  spirit_wilds: '#78d6b3',
  dreaming: '#c89afa',
  underworld: '#e78d9b',
  astral_reaches: '#83d5f1',
  zone: '#ecc79a',
}
export const byId = new Map(worlds.map((w) => [w.id, w]))
export const incoming = (id: string) => worlds.filter((w) => id in w.opens)
export const edges = worlds.flatMap((a) =>
  Object.keys(a.opens).flatMap((id) => {
    const b = byId.get(id)!,
      both = a.id in b.opens
    if ((a.special && id === 'earth') || (b.special && a.id === 'earth'))
      return []
    return both && id < a.id ? [] : [{ a, b, both }]
  }),
)
const pref = navigator.languages
  .map((l) => l.split('-')[0])
  .find((l) => l === 'ru' || l === 'en')
export let lang = Number(pref !== 'ru')
try {
  const s = localStorage.getItem('atlas.lang')
  if (s === 'ru' || s === 'en') lang = Number(s === 'en')
} catch {}
export function language(n: number) {
  lang = n
  try {
    localStorage.setItem('atlas.lang', n ? 'en' : 'ru')
  } catch {}
}
export const t = (ru: string, en: string) => (lang ? en : ru)
export const tr = (a: Pair) => a[lang]
export const el = <T extends Element = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!
export const icon = (path: string) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  path +
  '"/></svg>'
export const lens = icon('M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6')
export const fit = icon('M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5')
export const target = icon(
  'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 1v5m0 12v5M1 12h5m12 0h5M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
)
