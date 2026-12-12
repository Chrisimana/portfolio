import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import process from 'node:process'
import { imageMeta } from 'image-meta'
import { IMAGE_LIMITS } from '../shared/constants.ts'

const ROOT = process.cwd()
/** Gambar manual (logo teknologi, dsb.) dan unggahan panel admin. */
const SCAN_DIRS = ['public/images', 'public/uploads'].map(dir => join(ROOT, dir))
const ALLOWED = new Set<string>(IMAGE_LIMITS.formats)
/** Unggahan admin boleh JPG/PNG bila kompresi Sveltia dimatikan, asal tetap di bawah batas byte. */
const UPLOAD_ALLOWED = new Set<string>([...IMAGE_LIMITS.formats, 'jpg', 'jpeg', 'png', 'svg'])

const errors: string[] = []
const warnings: string[] = []
const fail = (msg: string): void => void errors.push(msg)
const warn = (msg: string): void => void warnings.push(msg)

function walk(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full))
    else if (entry.isFile()) out.push(full)
  }
  return out
}

function kb(bytes: number): string {
  return `${(bytes / 1024).toFixed(0)} KB`
}

const files = SCAN_DIRS.filter(dir => existsSync(dir)).flatMap(dir => walk(dir))

if (!files.length) {
  console.log('\nimages:check: public/images dan public/uploads kosong, tidak ada gambar untuk diperiksa.\n')
  process.exit(0)
}

for (const file of files) {
  const rel = relative(ROOT, file).replace(/\\/g, '/')
  const ext = extname(file).toLowerCase().replace(/^\./, '')
  const isUpload = rel.startsWith('public/uploads/')
  const size = statSync(file).size

  // File sistem/editor yang kadang ikut tersalin.
  if (/(^|\/)(\.DS_Store|Thumbs\.db|\.gitkeep)$/i.test(rel)) continue

  if (ext === 'pdf') {
    if (!rel.startsWith('public/uploads/cv/')) {
      fail(`${rel}: PDF hanya boleh di public/uploads/cv/.`)
    }
    else if (size > IMAGE_LIMITS.pdfMaxBytes) {
      fail(`${rel}: ${kb(size)} melebihi batas CV ${kb(IMAGE_LIMITS.pdfMaxBytes)}. Kompres PDF-nya dulu.`)
    }
    continue
  }

  if (ext === 'svg') {
    if (size > IMAGE_LIMITS.svgMaxBytes) {
      fail(`${rel}: SVG ${kb(size)} melebihi batas ${kb(IMAGE_LIMITS.svgMaxBytes)}. Ikon vektor harus mungil.`)
    }
    continue
  }

  const allowed = isUpload ? UPLOAD_ALLOWED : ALLOWED
  if (!allowed.has(ext)) {
    fail(`${rel}: format ".${ext}" tidak diizinkan. Pakai ${[...allowed].join(' / ')}.`)
    continue
  }

  const maxBytes = isUpload ? IMAGE_LIMITS.uploadMaxBytes : IMAGE_LIMITS.maxBytes
  if (size > maxBytes) {
    fail(`${rel}: ${kb(size)} melebihi batas ${kb(maxBytes)}. Kompres ulang (WebP, sisi terpanjang ±2000px).`)
  }

  let meta: ReturnType<typeof imageMeta>
  try {
    meta = imageMeta(readFileSync(file))
  }
  catch (e) {
    fail(`${rel}: dimensi gambar gagal dibaca (${(e as Error).message}). Berkas mungkin rusak.`)
    continue
  }

  const { width, height } = meta
  if (!width || !height) {
    fail(`${rel}: dimensi gambar tidak terbaca.`)
    continue
  }

  const longest = Math.max(width, height)
  if (longest > IMAGE_LIMITS.maxLongEdgePx) {
    fail(`${rel}: sisi terpanjang ${longest}px melebihi batas ${IMAGE_LIMITS.maxLongEdgePx}px.`)
  }

  // Cover dipotong 16:9 (object-cover) di kartu, jadi rasio lain hanya peringatan.
  const isCover = /(^|\/)cover\.[^/]+$/.test(rel)
  if (isCover) {
    const ratio = width / height
    if (Math.abs(ratio - IMAGE_LIMITS.cardAspect) > IMAGE_LIMITS.cardAspectTolerance) {
      warn(`${rel}: rasio ${width}×${height} bukan 16:9, tepinya akan terpotong di kartu.`)
    }
  }
}

console.log(`\nimages:check: ${files.length} berkas di public/images + public/uploads`)
console.log('─'.repeat(50))

if (warnings.length) {
  console.log(`\nPeringatan (${warnings.length}):`)
  for (const w of warnings) console.log(`  ! ${w}`)
}

if (errors.length) {
  console.log(`\n✖ IMAGES:CHECK GAGAL — ${errors.length} pelanggaran:\n`)
  for (const e of errors) console.log(`  ✖ ${e}`)
  console.log('\nSatu gambar 8MB yang lolos akan menghancurkan target performa. Perbaiki di atas.\n')
  process.exit(1)
}

console.log(`\n✔ Semua gambar memenuhi batas.\n`)
