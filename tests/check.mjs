import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = (f) => JSON.parse(readFileSync(f, 'utf8'))
const { worlds, actions, rewards, perks } = read('src/atlas.json')
const notes = read('src/notes.json'),
  refs = read('audit/refs.json')
const ids = new Set(worlds.map((w) => w.id))
const pairs = new Set()
const pair = (p) =>
  assert.ok(
    Array.isArray(p) &&
      p.length === 2 &&
      p.every(
        (x) =>
          typeof x === 'string' &&
          x.trim() &&
          !/undefined|\[|\$|#TOOLTIP/.test(x),
      ),
    JSON.stringify(p),
  )
assert.equal(worlds.length, 220)
assert.equal(ids.size, 220)
for (const k of Object.keys(notes)) assert.ok(ids.has(k))
for (const p of [
  ...Object.values(notes),
  ...Object.values(actions),
  ...Object.values(rewards),
  ...Object.values(perks).flat(),
])
  pair(p)
for (const a of worlds) {
  pair(a.name)
  assert.deepEqual(
    Object.keys(a.opens).sort(),
    Object.keys(refs[a.id].targets).sort(),
  )
  assert.equal(a.region, refs[a.id].region)
  for (const [b, c] of Object.entries(a.opens)) {
    assert.ok(ids.has(b) && a.id !== b)
    if (c !== null) pair(c)
    pairs.add([a.id, b].sort().join('/'))
  }
  for (const k of a.actions) pair(actions[k])
  for (const k of a.finds) pair(rewards[k])
  for (const b of worlds)
    if (a.id < b.id)
      assert.ok(
        Math.hypot(a.x - b.x, a.y - b.y) > a.radius + b.radius + 9,
        a.id + ' / ' + b.id,
      )
}
assert.equal(pairs.size, 344)
console.log(
  ids.size,
  'realms,',
  pairs.size,
  'pairs, bilingual content and layout OK',
)
