import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
// Built dynamically so this file never matches its own guard.
const LEGACY = new RegExp('festi\\s?caja', 'i')
const SKIP_DIRS = new Set(['.git', 'node_modules', 'sites', '.next'])
const TEXT_EXT = new Set([
  '.html', '.css', '.js', '.mjs', '.cjs', '.json', '.md', '.txt',
  '.xml', '.webmanifest', '.svg', '.yml', '.yaml', '.toml'
])

const allowEntries = JSON.parse(
  fs.readFileSync(path.join(root, 'tests/rebrand-allowlist.json'), 'utf8')
).allow
const allowPaths = allowEntries.map((entry) => entry.path)

function isAllowed(rel) {
  return allowPaths.some(
    (entry) => rel === entry || (entry.endsWith('/**') && rel.startsWith(entry.slice(0, -2)))
  )
}

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue
      const relDir = path.relative(root, path.join(dir, entry.name))
      if (isAllowed(`${relDir}/`)) continue
      walk(path.join(dir, entry.name), acc)
    } else if (entry.isFile()) {
      acc.push(path.relative(root, path.join(dir, entry.name)))
    }
  }
  return acc
}

const files = walk(root)
const contentViolations = []
const pathViolations = []

for (const rel of files) {
  if (isAllowed(rel)) continue
  if (LEGACY.test(rel)) pathViolations.push(rel)

  // Tests and lint scripts intentionally describe the guard; skip them.
  if (rel.startsWith('tests/') || rel.startsWith('scripts/')) continue
  if (!TEXT_EXT.has(path.extname(rel).toLowerCase())) continue

  const text = fs.readFileSync(path.join(root, rel), 'utf8')
  if (LEGACY.test(text)) contentViolations.push(rel)
}

test('active UI/metadata files contain no legacy product name', () => {
  assert.deepEqual(contentViolations, [])
})

test('only allowlisted paths carry the legacy asset name', () => {
  assert.deepEqual(pathViolations, [])
})

test('allowlist entries exist and document a reason', () => {
  assert.ok(allowEntries.length <= 5, 'allowlist must stay small')
  for (const entry of allowEntries) {
    assert.ok(entry.reason && entry.reason.length > 20, `${entry.path} needs a reason`)
    assert.ok(fs.existsSync(path.join(root, entry.path)), `${entry.path} must exist`)
  }
})
