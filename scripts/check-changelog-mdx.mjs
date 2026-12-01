#!/usr/bin/env node
/**
 * Fail if locale changelogs contain known Mintlify-breaking patterns.
 *   node scripts/check-changelog-mdx.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const LOCALES = ['zh-Hans', 'zh-Hant', 'de-DE', 'fr-FR', 'es-MX', 'ja-JP', 'ko-KR']
const RULES = [
  { re: /<!-{2,}/, msg: 'invalid <!--- marker (use fix-changelog-mdx)' },
  { re: /<Update[^>]+>[^ \n<\t]/, msg: 'inline content on same line as <Update>' },
  { re: /MODELO:|ZZQ9400ZJC|Numéro de pièce/, msg: 'translation corruption token' },
  { re: /<Update[^>]+><!/, msg: '<Update> followed by <! junk' },
]

let failed = false
for (const loc of LOCALES) {
  const fp = path.join(root, loc, 'changelog.mdx')
  const text = fs.readFileSync(fp, 'utf8')
  const lines = text.split('\n')
  for (const { re, msg } of RULES) {
    lines.forEach((line, i) => {
      if (re.test(line)) {
        console.error(`${loc}:${i + 1}: ${msg}`)
        console.error(`  ${line.trim().slice(0, 140)}`)
        failed = true
      }
    })
  }
}
if (failed) process.exit(1)
console.log('changelog MDX checks passed')