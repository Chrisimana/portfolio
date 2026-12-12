import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = fileURLToPath(new URL('../..', import.meta.url))

function vueFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? vueFiles(join(dir, entry.name)) : entry.name.endsWith('.vue') ? [join(dir, entry.name)] : [],
  )
}

/**
 * Ukuran judul/paragraf, line-height, dan lebar baris wajib lewat token di main.css
 * (type-h1/h2/h3/body/small, text-micro, --measure, spacing section/block/heading).
 */
const FORBIDDEN = [
  { re: /\btext-\[\d+(?:\.\d+)?(?:px|rem|em)\]/g, hint: 'pakai text-micro / type-small' },
  { re: /\btext-(?:lg|xl|[2-9]xl)\b/g, hint: 'pakai type-h1/h2/h3' },
  { re: /\bleading-(?:none|tight|snug|normal|relaxed|loose|\[[^\]]+\])/g, hint: 'line-height sudah termasuk di type-*' },
  { re: /\bmax-w-(?:prose|xl|[2-7]xl)\b/g, hint: 'lebar baris pakai type-body / --measure; lebar halaman pakai page-container' },
  { re: /\bmt-(?:10|12|14|16)\b|\bspace-y-(?:12|14|16)\b|\bpt-14\b/g, hint: 'pakai mt-section / mt-block / space-y-section' },
]

describe('token tipografi & spasi', () => {
  it('komponen dan halaman tidak memakai ukuran font, line-height, max-width, atau margin section hardcode', () => {
    const offenders: string[] = []
    for (const file of vueFiles(join(root, 'app'))) {
      const text = readFileSync(file, 'utf8')
      for (const { re, hint } of FORBIDDEN) {
        for (const match of text.matchAll(re)) offenders.push(`${relative(root, file)}: "${match[0]}" (${hint})`)
      }
    }
    expect(offenders).toEqual([])
  })
})
