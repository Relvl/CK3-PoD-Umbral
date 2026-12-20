import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const server = createServer((req, res) => {
  const file =
    req.url === '/atlas/' ? 'index.html' : req.url.replace(/^\/atlas\//, '')
  if (
    !/^\/atlas\//.test(req.url) ||
    !/^(index\.html|assets\/[\w.-]+)$/.test(file)
  ) {
    res.writeHead(404)
    res.end()
    return
  }
  try {
    const contents = readFileSync('dist/' + file)
    res.setHeader(
      'content-type',
      {
        html: 'text/html',
        js: 'text/javascript',
        css: 'text/css',
        woff2: 'font/woff2',
      }[file.split('.').pop()] || 'application/octet-stream',
    )
    res.end(contents)
  } catch {
    res.writeHead(404)
    res.end()
  }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
let browser
try {
  browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || 'chrome',
  })
  const p = await browser.newPage({ locale: 'ru-RU' })
  const errors = []
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  const url = 'http://127.0.0.1:' + server.address().port + '/atlas/'
  await p.goto(url)
  await p.evaluate(() => document.fonts.ready)
  assert.equal(await p.locator('h1').innerText(), 'Атлас Умбры')
  assert.equal(await p.locator('#stars .node').count(), 220)
  assert.equal(await p.locator('#web path').count(), 341)
  for (const [width, height] of [
    [1366, 768],
    [1920, 1080],
    [2560, 1440],
    [3840, 2160],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(180)
    const bad = await p.evaluate(() => {
      const rect = document.querySelector('#map').getBoundingClientRect()
      return [...document.querySelectorAll('.node,.region')]
        .filter((n) => {
          const b = n.getBoundingClientRect()
          return (
            b.left < rect.left ||
            b.right > rect.right ||
            b.top < rect.top ||
            b.bottom > rect.bottom
          )
        })
        .map((n) => n.id || n.textContent)
    })
    assert.deepEqual(bad, [])
    assert.ok(
      await p.locator('aside').evaluate((n) => n.scrollWidth <= n.clientWidth),
    )
    console.log(width, height, 'OK')
  }
  await p.setViewportSize({ width: 1920, height: 1080 })
  await p.waitForTimeout(150)
  const transform = () => p.getAttribute('#plane', 'transform')
  const start = await transform()
  await p.click('#w-earth')
  await p.click('[data-world="astral_plane"]')
  assert.equal(await transform(), start)
  await p.click('#languages [lang=en]')
  assert.equal(await p.locator('h2').innerText(), 'Astral Plane')
  assert.equal(await transform(), start)
  await p.click('#back')
  assert.equal(await p.locator('h2').innerText(), 'Earth')
  await p.fill('#query', 'великая пропасть')
  await p.press('#query', 'Enter')
  assert.equal(await p.locator('h2').innerText(), 'Great Chasm')
  assert.notEqual(await transform(), start)
  const close = await transform()
  await p.click('#languages [lang=ru]')
  assert.equal(await transform(), close)
  await p.fill('#query', 'Shadowlands')
  await p.press('#query', 'Enter')
  assert.equal(await p.locator('h2').innerText(), 'Загробные миры')
  await p.click('#fit')
  assert.equal(await transform(), start)
  await p.mouse.move(260, 260)
  await p.mouse.down()
  await p.mouse.move(290, 300)
  await p.mouse.up()
  assert.notEqual(await transform(), start)
  await p.click('#close')
  assert.ok(await p.locator('#welcome').isVisible())
  for (const lang of ['ru', 'en']) {
    await p.click('#languages [lang=' + lang + ']')
    const problems = await p.evaluate(() => {
      const issues = []
      for (const node of document.querySelectorAll('.node')) {
        {
          const query = document.querySelector('#query')
          query.value = node.getAttribute('aria-label')
          query.dispatchEvent(new Event('input'))
          document.querySelector('#option-0')?.click()
        }
        const card = document.querySelector('article')
        if (
          !card ||
          card.querySelector('h2').textContent !==
            node.getAttribute('aria-label') ||
          /undefined|\[Glossary|\$|NaN/.test(card.textContent) ||
          card.scrollWidth > card.clientWidth
        )
          issues.push(node.id)
      }
      return issues
    })
    assert.deepEqual(problems, [])
  }
  await p.reload()
  assert.equal(await p.locator('h1').innerText(), 'Umbral Atlas')
  const other = await browser.newPage({ locale: 'de-DE' })
  await other.goto(url)
  assert.equal(await other.locator('h1').innerText(), 'Umbral Atlas')
  assert.deepEqual(errors, [])
  console.log(
    '440 cards, both search languages, navigation, locale and subpath OK',
  )
} finally {
  await browser?.close()
  server.close()
}
