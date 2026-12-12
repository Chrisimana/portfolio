import { join } from 'node:path'
import process from 'node:process'
import { CODE_DIRS, collectNeedles, scanForHardcoded } from './lib/hardcoded.ts'

// Gagal bila kode (app/, server/, shared/, i18n/) memuat data pribadi dari content/.
const ROOT = process.cwd()
const needles = collectNeedles(join(ROOT, 'content'))
const hits = scanForHardcoded(ROOT, CODE_DIRS, needles)

if (hits.length) {
  console.log(`\n✖ DATA PRIBADI DI DALAM KODE: ${hits.length} temuan\n`)
  for (const hit of hits) {
    console.log(`  ✖ ${hit.file}:${hit.line} memuat "${hit.needle.value}" (dari content/${hit.needle.source})`)
  }
  console.log('\nPindahkan data ini ke content/ dan baca lewat composable (useSiteConfig, useProfile, dll.).\n')
  process.exit(1)
}

console.log(`\n✔ check-hardcoded: ${needles.length} string data pribadi dicek, tidak ada di ${CODE_DIRS.join('/, ')}/.\n`)
