import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import matter from 'gray-matter'
import { parse as parseYaml } from 'yaml'
import type { z } from 'zod'
import {
  achievementSchema,
  blogSchema,
  educationSchema,
  experienceSchema,
  LIMITS,
  profileSchema,
  projectSchema,
  SIDEBAR_SOCIALS_MAX,
  siteSchema,
  technologySchema,
} from '../shared/content-schema.ts'
import { sharedFieldIssues } from '../shared/locale-shared.ts'
import { projectDetailKey, projectImagePaths } from '../shared/project.ts'
import { idErrorMap } from '../shared/zod-id.ts'
import type { CmsConfig } from './lib/cms-config.ts'
import { decimalCommaFindings, duplicateFieldPaths } from './lib/decimal-comma.ts'

/*
 * Gerbang konten sebelum build (`prebuild` / `pregenerate`). Konten yang tidak
 * valid MENGGAGALKAN build dengan pesan yang menunjuk file dan field-nya.
 */

const ROOT = process.cwd()
const CONTENT = join(ROOT, 'content')
const PUBLIC = join(ROOT, 'public')
const LOCALES = ['id', 'en'] as const
type Locale = (typeof LOCALES)[number]

const errors: string[] = []
const warnings: string[] = []
const fail = (msg: string): void => void errors.push(msg)
const warn = (msg: string): void => void warnings.push(msg)

function zodIssues(err: z.ZodError): string {
  return err.issues
    .map((i) => {
      const path = i.path.join('.') || '(seluruh file)'
      return `      - ${path}: ${i.message}`
    })
    .join('\n')
}

function parseWith<T extends z.ZodTypeAny>(schema: T, raw: unknown, rel: string): z.infer<T> | undefined {
  const parsed = schema.safeParse(raw, { errorMap: idErrorMap })
  if (!parsed.success) {
    fail(`${rel}: isi tidak sesuai aturan:\n${zodIssues(parsed.error)}`)
    return undefined
  }
  return parsed.data
}

function readJson(rel: string): unknown {
  try {
    return JSON.parse(readFileSync(join(CONTENT, rel), 'utf8'))
  }
  catch (e) {
    fail(`content/${rel}: bukan JSON yang valid (${(e as Error).message}).`)
    return undefined
  }
}

function readFrontmatter(abs: string, rel: string): { data: Record<string, unknown>, body: string } | undefined {
  try {
    const file = matter(readFileSync(abs, 'utf8'))
    return { data: file.data, body: file.content }
  }
  catch (e) {
    fail(`${rel}: frontmatter (bagian di antara ---) gagal dibaca: ${(e as Error).message}`)
    return undefined
  }
}

/** Path di /public harus menunjuk ke file yang benar-benar ada. */
function assertPublicFile(src: string | undefined, rel: string, field: string): void {
  if (!src || /^https?:\/\//i.test(src)) return
  if (!existsSync(join(PUBLIC, src.replace(/^\//, '')))) {
    fail(`${rel}: ${field} "${src}" tidak ditemukan di folder public/.`)
  }
}

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/* ---------- Pengaturan situs ---------- */

const siteRel = 'settings/site.json'
let siteName = ''
if (!existsSync(join(CONTENT, siteRel))) {
  fail(`content/${siteRel} tidak ada. File ini wajib (nama, foto, kontak, menu).`)
}
else {
  const site = parseWith(siteSchema, readJson(siteRel), `content/${siteRel}`)
  if (site) {
    siteName = site.name
    assertPublicFile(site.photo?.src, `content/${siteRel}`, 'photo.src')
    assertPublicFile(site.cvUrl, `content/${siteRel}`, 'cvUrl')
    assertPublicFile(site.seo.ogImage, `content/${siteRel}`, 'seo.ogImage')
    if (!site.email) warn(`content/${siteRel}: email masih kosong.`)
    const platforms = site.socials.map(s => s.platform)
    const dupes = platforms.filter((p, i) => p !== 'other' && platforms.indexOf(p) !== i)
    if (dupes.length) warn(`content/${siteRel}: platform sosial ganda: ${[...new Set(dupes)].join(', ')}.`)
    const inSidebar = site.socials.filter(s => s.showInSidebar).length
    if (inSidebar > SIDEBAR_SOCIALS_MAX) {
      warn(`content/${siteRel}: ${inSidebar} akun dicentang "Tampilkan di sidebar"; hanya ${SIDEBAR_SOCIALS_MAX} teratas yang tampil.`)
    }
  }
}

/* ---------- Profil ---------- */

const profileRecords: Array<{ rel: string, data: Record<string, unknown> }> = []

for (const locale of LOCALES) {
  const rel = `content/${locale}/settings/profile.md`
  const abs = join(ROOT, rel)
  if (!existsSync(abs)) {
    if (locale === 'id') fail(`${rel} tidak ada. Profil Bahasa Indonesia wajib.`)
    else warn(`${rel} belum ada: halaman EN memakai profil Bahasa Indonesia.`)
    continue
  }
  const file = readFrontmatter(abs, rel)
  if (!file) continue
  const profile = parseWith(profileSchema, file.data, rel)
  if (profile) profileRecords.push({ rel, data: profile })
  if (!file.body.trim()) warn(`${rel}: bio lengkap (isi markdown) masih kosong.`)
}

/* ---------- Teknologi ---------- */

const validTechSlugs = new Set<string>()
const techDir = join(CONTENT, 'technologies')
const techFiles = existsSync(techDir) ? readdirSync(techDir).filter(f => f.endsWith('.json')).sort() : []
if (!techFiles.length) warn('content/technologies/ kosong: bagian Keahlian tidak akan tampil.')

for (const file of techFiles) {
  const rel = `content/technologies/${file}`
  const stem = file.replace(/\.json$/, '')
  const tech = parseWith(technologySchema, readJson(`technologies/${file}`), rel)
  if (!tech) continue
  if (tech.slug !== stem) {
    fail(`${rel}: slug "${tech.slug}" harus sama dengan nama file ("${stem}").`)
  }
  validTechSlugs.add(tech.slug)
  assertPublicFile(tech.logo, rel, 'logo')
}

/* ---------- Koleksi berterjemahan ---------- */

/** Gabungan longgar field yang dibaca lintas koleksi (setelah lolos schema). */
interface Entry {
  published?: boolean
  cover?: { src: string }
  gallery?: { src: string }[]
  images?: { src: string }[]
  image?: { src: string }
  logo?: string
  technologies?: string[]
  featured?: boolean
  featuredOrder?: number
  placeholder?: boolean
}

interface CollectionSpec {
  name: string
  label: string
  schema: z.ZodTypeAny
  /** Path gambar yang harus ada di public/ (dicek untuk entri published). */
  images: (d: Entry) => (string | undefined)[]
  /** Slug teknologi yang direferensikan. */
  techs?: (d: Entry) => string[]
}

const COLLECTIONS: CollectionSpec[] = [
  {
    name: 'projects',
    label: 'proyek',
    schema: projectSchema,
    // Cover, galeri, dan gambar di field khusus bidang (diagram, screenshot, persona, …).
    images: d => projectImagePaths(d as Record<string, unknown>),
    techs: d => d.technologies ?? [],
  },
  {
    name: 'experience',
    label: 'pengalaman',
    schema: experienceSchema,
    images: d => [d.logo],
    techs: d => d.technologies ?? [],
  },
  { name: 'education', label: 'pendidikan', schema: educationSchema, images: d => [d.logo] },
  { name: 'achievements', label: 'pencapaian', schema: achievementSchema, images: d => [d.image?.src] },
  { name: 'blog', label: 'blog', schema: blogSchema, images: d => [d.cover?.src] },
]

interface EntryRecord {
  slug: string
  locale: Locale
  data: Entry
}

const records = new Map<string, EntryRecord[]>()
const completeness: string[] = []

for (const spec of COLLECTIONS) {
  const list: EntryRecord[] = []
  const slugs: Record<Locale, Set<string>> = { id: new Set(), en: new Set() }

  for (const locale of LOCALES) {
    const dir = join(CONTENT, locale, spec.name)
    if (!existsSync(dir)) continue
    for (const file of readdirSync(dir).filter(f => f.endsWith('.md')).sort()) {
      const slug = file.replace(/\.md$/, '')
      const rel = `content/${locale}/${spec.name}/${file}`
      slugs[locale].add(slug)

      if (slug.length > LIMITS.slugMax) {
        fail(`${rel}: nama file (slug) ${slug.length} karakter, maksimal ${LIMITS.slugMax}.`)
      }
      if (!KEBAB.test(slug)) {
        fail(`${rel}: nama file "${slug}" harus huruf kecil, angka, dan tanda hubung (mis. proyek-saya).`)
      }

      const file_ = readFrontmatter(join(dir, file), rel)
      if (!file_) continue
      const data = parseWith(spec.schema, file_.data, rel) as Entry | undefined
      if (!data) continue
      list.push({ slug, locale, data })

      for (const t of spec.techs?.(data) ?? []) {
        if (!validTechSlugs.has(t)) {
          fail(`${rel}: teknologi "${t}" tidak ada di content/technologies/ (buat ${t}.json atau perbaiki slug-nya).`)
        }
      }
      if (data.published) {
        for (const src of spec.images(data)) assertPublicFile(src, rel, 'gambar')
      }
    }
  }

  for (const slug of slugs.en) {
    if (!slugs.id.has(slug)) {
      fail(`content/en/${spec.name}/${slug}.md ada, tetapi versi Indonesia (content/id/${spec.name}/${slug}.md) tidak. Versi ID wajib jadi dasar.`)
    }
  }

  records.set(spec.name, list)
  const missingEn = [...slugs.id].filter(s => !slugs.en.has(s)).sort()
  const line = `  ${spec.label.padEnd(12)} ${String(slugs.id.size).padStart(3)} ID  ${String(slugs.en.size).padStart(3)} EN`
  completeness.push(missingEn.length ? `${line}   belum diterjemahkan: ${missingEn.join(', ')}` : line)
}

/* ---------- Aturan khusus proyek ---------- */

const projects = records.get('projects') ?? []
const featuredOrders = new Map<number, string[]>()
for (const p of projects) {
  if (p.locale !== 'id') continue
  if (p.data.placeholder) {
    warn(`content/id/projects/${p.slug}.md: berkas contoh (placeholder: true), ganti dengan proyek asli.`)
  }
  if (!p.data.featured || p.data.featuredOrder === undefined) continue
  const list = featuredOrders.get(p.data.featuredOrder) ?? []
  list.push(p.slug)
  featuredOrders.set(p.data.featuredOrder, list)
}
for (const [order, slugs] of featuredOrders) {
  if (slugs.length > 1) {
    fail(`Urutan unggulan ${order} dipakai lebih dari satu proyek: ${slugs.join(', ')}. Beri nomor berbeda.`)
  }
}
const featuredCount = projects.filter(p => p.locale === 'id' && p.data.featured).length
if (featuredCount > LIMITS.homeFeaturedMax) {
  warn(`${featuredCount} proyek unggulan; Beranda hanya menampilkan ${LIMITS.homeFeaturedMax} teratas.`)
}

// Field "ikut ID" (Dataset, Nama metrik, Nilai; lihat shared/locale-shared.ts) harus sama di
// file EN, termasuk jumlah item Metrik evaluasi. Admin menyalinnya otomatis (i18n: duplicate);
// ini menangkap file yang diedit manual atau dibuat sebelum aturan ini ada.
for (const en of projects) {
  if (en.locale !== 'en') continue
  const id = projects.find(p => p.locale === 'id' && p.slug === en.slug)
  if (!id) continue
  for (const issue of sharedFieldIssues(projectDetailKey(id.data.category), id.data, en.data)) {
    fail(`content/en/projects/${en.slug}.md: ${issue.message}. Isi field ini di tab ID saja (tab EN mengikuti), atau samakan dengan content/id/projects/${en.slug}.md.`)
  }
}

/* ---------- Aturan khusus blog ---------- */

// Isi markdown hanya boleh kosong untuk artikel eksternal (Link eksternal diisi).
for (const locale of LOCALES) {
  const dir = join(CONTENT, locale, 'blog')
  if (!existsSync(dir)) continue
  for (const file of readdirSync(dir).filter(f => f.endsWith('.md'))) {
    const rel = `content/${locale}/blog/${file}`
    const entry = readFrontmatter(join(dir, file), rel)
    if (!entry || entry.data.externalUrl || entry.data.published !== true) continue
    if (!entry.body.trim()) {
      fail(`${rel}: isi artikel kosong. Tulis isinya, atau isi "Link eksternal" bila artikel ada di Medium/platform lain.`)
    }
  }
}

/* ---------- Koma desimal di field yang EN-nya mengikuti ID ---------- */
// Daftar field diambil dari public/admin/config.yml (`i18n: duplicate`, termasuk bersarang).
// Nilai Metrik evaluasi dengan koma desimal menggagalkan build; field duplicate lain hanya
// diperingatkan (koma + 3 digit seperti "32,580" bisa jadi pemisah ribuan).

const cmsConfig = parseYaml(readFileSync(join(ROOT, 'public/admin/config.yml'), 'utf8')) as CmsConfig
const duplicatePaths = duplicateFieldPaths(cmsConfig)
const decimalTargets: Array<{ rel: string, data: Record<string, unknown>, key: string }> = [
  ...profileRecords.map(r => ({ ...r, key: 'settings.profile' })),
  ...[...records.entries()].flatMap(([name, list]) => list.map(r => ({
    rel: `content/${r.locale}/${name}/${r.slug}.md`,
    data: r.data as Record<string, unknown>,
    key: name === 'projects' ? `projects-${String(r.data.category)}` : name,
  }))),
]
for (const { rel, data, key } of decimalTargets) {
  for (const finding of decimalCommaFindings(rel, data, duplicatePaths.get(key) ?? [])) {
    if (finding.level === 'error') fail(finding.message)
    else warn(finding.message)
  }
}

/* ---------- Entri contoh ---------- */

const samples = [...records.entries()]
  .flatMap(([name, list]) => list.filter(r => r.locale === 'id' && r.slug.startsWith('contoh-')).map(r => `${name}/${r.slug}`))
if (samples.length) {
  warn(`${samples.length} entri contoh ("Contoh —") masih ada: ganti atau hapus lewat admin sebelum rilis.`)
}

/* ---------- Output ---------- */

console.log('\nKonten per koleksi')
console.log('─'.repeat(60))
console.log(completeness.join('\n'))
console.log(`  ${'teknologi'.padEnd(12)} ${String(validTechSlugs.size).padStart(3)}`)

if (warnings.length) {
  console.log(`\nPeringatan (${warnings.length}), tidak menggagalkan build:`)
  for (const w of warnings) console.log(`  ! ${w}`)
}

if (errors.length) {
  console.log(`\n✖ VALIDASI GAGAL: ${errors.length} masalah:\n`)
  for (const e of errors) console.log(`  ✖ ${e}`)
  console.log('\nPerbaiki di atas (lewat panel admin atau langsung di file). Build tidak dijalankan dengan konten tidak valid.\n')
  process.exit(1)
}

const total = [...records.values()].reduce((n, list) => n + list.length, 0)
console.log(`\n✔ Validasi lolos: ${total} berkas konten, ${validTechSlugs.size} teknologi${siteName ? `, profil "${siteName}"` : ''}.\n`)
