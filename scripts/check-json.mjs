import fs from 'node:fs'

const jsonFiles = [
  'assets/lang/es.json',
  'assets/lang/en.json',
  'assets/images/brand/web/site.webmanifest',
  'tests/rebrand-allowlist.json',
  'package.json'
]

let failed = false
for (const file of jsonFiles) {
  try {
    JSON.parse(fs.readFileSync(file, 'utf8'))
    console.log(`ok  ${file}`)
  } catch (error) {
    failed = true
    console.error(`bad ${file}: ${error.message}`)
  }
}

if (failed) process.exit(1)
