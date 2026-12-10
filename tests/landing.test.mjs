import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const html = fs.readFileSync('index.html', 'utf8')
const CTA = 'https://www.puntoventa.com.ar'
const LEGACY = new RegExp('festi\\s?caja', 'i')

test('landing renders the PuntoVenta product brand', () => {
  assert.ok(html.includes('PuntoVenta'))
  assert.ok(!LEGACY.test(html))
})

test('product CTA is a real anchor to the PuntoVenta origin (works without JS)', () => {
  const anchors =
    html.match(new RegExp(`<a\\b[^>]*href="${CTA.replace(/[.]/g, '\\.')}"[^>]*>`, 'g')) || []
  assert.ok(anchors.length >= 1, 'expected at least one real <a href> product CTA')
})

test('uses the official PuntoVenta product icon with alt text', () => {
  assert.ok(html.includes('/assets/images/brand/puntoventa/puntoventa-icon.svg'))
  assert.match(
    html,
    /<img[^>]*src="\/assets\/images\/brand\/puntoventa\/puntoventa-icon\.svg"[^>]*alt="PuntoVenta"/
  )
})

test('top header exposes a single PuntoVenta action and no duplicated login/start CTAs', () => {
  const header = html.match(/<header\b[\s\S]*?<\/header>/i)?.[0]
  assert.ok(header, 'missing <header>')
  assert.ok(!/\bIngresar\b/.test(header), 'header must not render Ingresar')
  assert.ok(!/Empezar ahora/.test(header), 'header must not render Empezar ahora')

  const productAnchors =
    header.match(/<a\b[^>]*href="https:\/\/www\.puntoventa\.com\.ar"[^>]*>/g) || []
  assert.equal(productAnchors.length, 1, 'header must expose exactly one product action')
  assert.match(header, /Ir a PuntoVenta/, 'header product action must name PuntoVenta')
})

test('has no wrong-domain or legacy product links', () => {
  assert.ok(!/puntoventa\.com(?!\.ar)/.test(html), 'puntoventa.com without .ar')
  assert.ok(!html.includes('tiendline.com/event-pos'), 'must not link to tiendline.com/event-pos')
  assert.ok(
    !/href="https:\/\/tiendline\.com\/(auth|nueva-organizacion)/.test(html),
    'product entry must not use tiendline.com app routes'
  )
  assert.ok(!html.includes('http://www.puntoventa.com.ar'), 'product URL must be https')
})
