import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { parse } from 'yaml'
import { checkCmsConfig, type CmsConfig } from './lib/cms-config.ts'

// Gagal bila form admin (public/admin/config.yml) tidak cocok dengan schema zod.
const CONFIG = join(process.cwd(), 'public/admin/config.yml')
const config = parse(readFileSync(CONFIG, 'utf8')) as CmsConfig
const errors = checkCmsConfig(config)

if (errors.length) {
  console.log(`\n✖ FORM ADMIN TIDAK COCOK DENGAN SCHEMA: ${errors.length} masalah di public/admin/config.yml\n`)
  for (const error of errors) console.log(`  ✖ ${error}`)
  console.log('\nSamakan config.yml dengan shared/content-schema.ts (atau sebaliknya).\n')
  process.exit(1)
}

console.log(`\n✔ check:cms: ${config.collections?.length ?? 0} koleksi admin cocok dengan schema zod.\n`)
