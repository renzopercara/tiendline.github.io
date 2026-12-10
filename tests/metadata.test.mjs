import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import crypto from 'node:crypto'

const html = fs.readFileSync('index.html', 'utf8')
const LEGACY = new RegExp('festi\\s?caja', 'i')

function property(prop) {
  const match = html.match(new RegExp(`<meta\\s+property="${prop}"\\s+content="([^"]*)"`))
  return match?.[1]
}

function named(name) {
  const match = html.match(new RegExp(`<meta\\s+name="${name}"\\s+content="([^"]*)"`))
  return match?.[1]
}

test('SEO title and descriptions are PuntoVenta', () => {
  assert.match(html, /<title>[^<]*PuntoVenta[^<]*<\/title>/)
  assert.match(named('description') ?? '', /PuntoVenta/)
  assert.match(property('og:title') ?? '', /PuntoVenta/)
  assert.match(property('og:description') ?? '', /PuntoVenta/)
  assert.match(named('twitter:title') ?? '', /PuntoVenta/)
  assert.match(named('twitter:description') ?? '', /PuntoVenta/)
})

test('social images use the official PuntoVenta OG asset', () => {
  const expected = 'https://www.tiendline.com/assets/images/brand/puntoventa/og-image.png'
  assert.equal(property('og:image'), expected)
  assert.equal(named('twitter:image'), expected)
})

test('JSON-LD SoftwareApplication points to PuntoVenta', () => {
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
  assert.ok(match, 'missing JSON-LD block')
  const data = JSON.parse(match[1])
  const app = data['@graph'].find((node) => node['@type'] === 'SoftwareApplication')
  assert.ok(app, 'missing SoftwareApplication node')
  assert.equal(app.name, 'PuntoVenta')
  assert.equal(app.url, 'https://www.puntoventa.com.ar/')
  assert.ok(!LEGACY.test(JSON.stringify(data)))
})

test('manifest keeps Tiendline company identity with a PuntoVenta description', () => {
  const manifest = JSON.parse(
    fs.readFileSync('assets/images/brand/web/site.webmanifest', 'utf8')
  )
  assert.equal(manifest.name, 'Tiendline')
  assert.equal(manifest.short_name, 'Tiendline')
  assert.match(manifest.description, /PuntoVenta/)
  assert.ok(!LEGACY.test(JSON.stringify(manifest)))
})

test('language dictionaries use PuntoVenta', () => {
  for (const file of ['assets/lang/es.json', 'assets/lang/en.json']) {
    const dict = JSON.parse(fs.readFileSync(file, 'utf8'))
    assert.equal(dict['nav-product'], 'PuntoVenta')
    assert.match(dict['hero-title'], /PuntoVenta/)
    assert.ok(!LEGACY.test(JSON.stringify(dict)), file)
  }
})

test('official PuntoVenta assets are byte-identical to www.puntoventa.com.ar', () => {
  const expected = {
    'assets/images/brand/puntoventa/puntoventa-icon.svg':
      '3db37839b60836f162d028899dc73a52c92c666bbae90dd7d0e13accc5d7721f',
    'assets/images/brand/puntoventa/icon-192.png':
      'db7281633cfc82153db731f9604f9bce2030e0aa47642ac2e49a9c23e667358d',
    'assets/images/brand/puntoventa/icon-512.png':
      'dbfe64760bd486db090954c3ee419b39fea12901d4e771de57e078c3f0361f48',
    'assets/images/brand/puntoventa/og-image.png':
      '614a2eccde7967f2d5fa158f760ce5d873b710a81a27be3ea285eb0f70174212'
  }

  for (const [file, hash] of Object.entries(expected)) {
    const actual = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
    assert.equal(actual, hash, file)
  }
})
