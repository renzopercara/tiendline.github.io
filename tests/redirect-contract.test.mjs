import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const html = fs.readFileSync('index.html', 'utf8')

test('no product link points at the legacy /event-pos route', () => {
  assert.ok(!/href="[^"]*event-pos/.test(html), 'landing must link directly to PuntoVenta')
})

test('architecture doc records the permanent /event-pos redirect contract', () => {
  const doc = fs.readFileSync('docs/architecture.md', 'utf8')
  assert.ok(doc.includes('/event-pos'))
  assert.ok(doc.includes('308'))
  assert.ok(doc.includes('https://www.puntoventa.com.ar/'))
})

test(
  'live /event-pos redirects in a single hop to PuntoVenta',
  { skip: process.env.RUN_LIVE_REDIRECT !== '1' },
  async () => {
    const response = await fetch('https://www.tiendline.com/event-pos', {
      redirect: 'manual'
    })
    assert.equal(response.status, 308)
    assert.equal(response.headers.get('location'), 'https://www.puntoventa.com.ar/')
  }
)
