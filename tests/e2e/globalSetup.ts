import { execFile } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, rm, stat, symlink, unlink, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import { tmpdir } from 'node:os'
import { basename, extname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import matter from 'gray-matter'
import type { TestProject } from 'vitest/node'
import { BASE_URL, E2E_PORT, FIXTURE_BLOG, FIXTURE_EXPERIENCE, FIXTURE_FOCUS_AREAS, FIXTURE_SOCIALS, FIXTURE_TECHNOLOGIES, SITE_URL } from './config'

/*
 * E2E membangun situs dari SALINAN SEMENTARA repo (di folder temp OS), bukan
 * dari repo asli. Proyek di salinan diganti fikstur yang isinya pasti, lalu
 * `nuxt generate` dijalankan di sana dan hasilnya disajikan di localhost.
 * Folder content/, public/, dist/, dan .nuxt/ milikmu tidak pernah disentuh,
 * meskipun test dihentikan di tengah jalan.
 */

const run = promisify(execFile)
const root = fileURLToPath(new URL('../..', import.meta.url))
const PORT = E2E_PORT

/** Tidak ikut disalin: berat, hasil build, atau tidak dibutuhkan build. */
const SKIP = new Set(['node_modules', '.nuxt', '.output', 'dist', '.git', '.data', '.cache', 'coverage', 'test-results'])

/** Gambar tambahan fikstur (diagram, screenshot, dsb.) di /uploads/projects/<slug>/. */
interface ExtraImage {
  name: string
  portrait?: boolean
}

interface Fixture {
  slug: string
  category: 'web' | 'mobile' | 'data-analysis' | 'business-intelligence' | 'data-science' | 'ui-ux' | 'other'
  subcategory: string
  status: 'COMPLETED' | 'IN_PROGRESS'
  featuredOrder?: number
  /** Tanggal mulai; proyek COMPLETED memakai tanggal yang sama sebagai tanggal selesai. */
  start: string
  tech: string[]
  /** Jumlah gambar galeri (slider = sampul + galeri). */
  gallery?: number
  /** Nomor gambar galeri yang tegak (screenshot HP 9:19,5), untuk cek "tidak terpotong". */
  portraitGallery?: number[]
  id: { title: string, short: string }
  en: { title: string, short: string } | null
  /** Baris YAML objek field khusus bidang (tanpa indentasi awal), per bahasa. */
  details?: (loc: 'id' | 'en') => string[]
  images?: ExtraImage[]
}

/** Teks fikstur dua bahasa. */
const tx = (loc: 'id' | 'en', id: string, en: string) => JSON.stringify(loc === 'en' ? en : id)

const FIXTURES: Fixture[] = [
  {
    slug: 'toko-hijau',
    category: 'web',
    subcategory: 'fullstack',
    status: 'COMPLETED',
    featuredOrder: 1,
    start: '2026-01-15',
    // Sengaja tidak urut abjad: situs harus menampilkannya A–Z.
    tech: ['typescript', 'tailwind', 'nuxt', 'nodejs', 'd3'],
    gallery: 3,
    portraitGallery: [2],
    id: { title: 'Toko Hijau', short: 'Etalase produk ramah lingkungan dengan checkout cepat.' },
    en: { title: 'Green Store', short: 'An eco-friendly product storefront with fast checkout.' },
    images: [{ name: 'arsitektur.webp' }],
    details: loc => [
      'web:',
      `  problem: ${tx(loc, 'Penjual kecil sulit membuka toko daring sendiri.', 'Small sellers struggle to run their own online store.')}`,
      '  features:',
      `    - ${tx(loc, 'Checkout satu halaman', 'One-page checkout')}`,
      `    - ${tx(loc, 'Katalog dengan filter', 'Filterable catalog')}`,
      `  architecture: ${tx(loc, 'Nuxt di depan, API REST di belakang.', 'Nuxt in front, a REST API behind it.')}`,
      '  architectureDiagram:',
      '    src: /uploads/projects/toko-hijau/arsitektur.webp',
      `    alt: ${tx(loc, 'Diagram arsitektur Toko Hijau', 'Green Store architecture diagram')}`,
      '  endpoints:',
      '    - method: GET',
      '      path: /api/products',
      `      description: ${tx(loc, 'Daftar produk', 'List products')}`,
      '    - method: POST',
      '      path: /api/orders',
      `      description: ${tx(loc, 'Buat pesanan', 'Create an order')}`,
      '  database: PostgreSQL',
      `  impact: ${tx(loc, 'Waktu checkout turun 40%.', 'Checkout time dropped by 40%.')}`,
    ],
  },
  {
    slug: 'panel-cuaca',
    category: 'web',
    subcategory: 'frontend',
    status: 'IN_PROGRESS',
    featuredOrder: 2,
    start: '2025-06-01',
    tech: ['vue', 'typescript'],
    id: { title: 'Panel Cuaca Kota', short: 'Dasbor prakiraan cuaca kota secara real-time.' },
    en: { title: 'City Weather Panel', short: 'A real-time city weather forecast dashboard.' },
  },
  {
    slug: 'arsip-foto',
    category: 'web',
    subcategory: 'frontend',
    status: 'COMPLETED',
    start: '2024-11-20',
    tech: ['nuxt-content', 'typescript'],
    id: { title: 'Arsip Foto', short: 'Galeri foto statis dengan pencarian metadata di browser.' },
    en: null,
  },
  {
    slug: 'aplikasi-lapangan',
    category: 'mobile',
    subcategory: 'android',
    status: 'COMPLETED',
    start: '2025-02-10',
    tech: ['typescript'],
    id: { title: 'Aplikasi Survei Lapangan', short: 'Pencatatan data survei lapangan yang bekerja luring.' },
    en: { title: 'Field Survey App', short: 'Offline-first field survey data capture.' },
    images: [{ name: 'layar-1.webp', portrait: true }, { name: 'layar-2.webp', portrait: true }],
    details: loc => [
      'mobile:',
      '  platforms: [android, ios]',
      '  features:',
      `    - ${tx(loc, 'Bekerja tanpa sinyal', 'Works offline')}`,
      '  screenshots:',
      '    - src: /uploads/projects/aplikasi-lapangan/layar-1.webp',
      `      alt: ${tx(loc, 'Layar formulir survei', 'Survey form screen')}`,
      '    - src: /uploads/projects/aplikasi-lapangan/layar-2.webp',
      `      alt: ${tx(loc, 'Layar sinkronisasi', 'Sync screen')}`,
    ],
  },
  {
    slug: 'analisis-penjualan',
    category: 'data-analysis',
    subcategory: 'exploratory',
    status: 'COMPLETED',
    start: '2025-09-01',
    tech: ['typescript'],
    id: { title: 'Analisis Penjualan Ritel', short: 'Menggali pola penjualan musiman dari data transaksi.' },
    en: { title: 'Retail Sales Analysis', short: 'Finding seasonal sales patterns in transaction data.' },
    details: loc => [
      'dataAnalysis:',
      '  questions:',
      `    - ${tx(loc, 'Bulan apa penjualan tertinggi?', 'Which month sells the most?')}`,
      '  dataset:',
      `    name: ${tx(loc, 'Transaksi toko 2024', 'Store transactions 2024')}`,
      '    source: Kaggle',
      '    url: https://www.kaggle.com/datasets',
      `    size: ${tx(loc, '12.000 baris', '12,000 rows')}`,
      '  insights:',
      `    - title: ${tx(loc, 'Puncak di bulan Desember', 'December peak')}`,
      `      detail: ${tx(loc, 'Penjualan Desember dua kali rata-rata.', 'December sales are twice the average.')}`,
      '  recommendations:',
      `    - ${tx(loc, 'Tambah stok sejak November.', 'Stock up from November.')}`,
    ],
  },
  {
    slug: 'dasbor-penjualan',
    category: 'business-intelligence',
    subcategory: 'dashboard',
    status: 'COMPLETED',
    start: '2025-08-01',
    tech: ['typescript'],
    id: { title: 'Dasbor Kinerja Penjualan', short: 'Dasbor KPI penjualan untuk manajer cabang.' },
    en: { title: 'Sales Performance Dashboard', short: 'A sales KPI dashboard for branch managers.' },
    details: loc => [
      'businessIntelligence:',
      '  embedUrl: https://lookerstudio.google.com/embed/reporting/e2e-fixture',
      '  stakeholders:',
      `    - ${tx(loc, 'Manajer cabang', 'Branch manager')}`,
      '  kpis:',
      `    - name: ${tx(loc, 'Pendapatan bulanan', 'Monthly revenue')}`,
      `      description: ${tx(loc, 'Total penjualan per bulan', 'Total sales per month')}`,
      '  insights:',
      `    - title: ${tx(loc, 'Cabang timur tertinggal', 'East branch lags behind')}`,
      `      detail: ${tx(loc, 'Pendapatannya 20% di bawah target.', 'Revenue is 20% below target.')}`,
    ],
  },
  {
    slug: 'prediksi-churn',
    category: 'data-science',
    subcategory: 'machine-learning',
    status: 'COMPLETED',
    start: '2025-07-01',
    tech: ['typescript'],
    images: [{ name: 'confusion-matrix.webp' }],
    id: { title: 'Prediksi Churn Pelanggan', short: 'Model klasifikasi untuk memprediksi pelanggan yang berhenti.' },
    en: { title: 'Customer Churn Prediction', short: 'A classification model that predicts which customers leave.' },
    details: loc => [
      'dataScience:',
      `  problemStatement: ${tx(loc, 'Memprediksi pelanggan yang akan berhenti berlangganan.', 'Predict which customers will cancel.')}`,
      '  taskType: classification',
      '  dataset:',
      '    name: Telco Churn',
      '  models:',
      '    - name: Logistic Regression',
      '    - name: Random Forest',
      `      notes: ${tx(loc, 'Paling stabil', 'Most stable')}`,
      '  selectedModel: Random Forest',
      '  metrics:',
      '    - name: F1-score',
      `      value: ${tx(loc, '0,87', '0.87')}`,
      '    - name: ROC AUC',
      `      value: ${tx(loc, '0,91', '0.91')}`,
      '  resultImages:',
      '    - src: /uploads/projects/prediksi-churn/confusion-matrix.webp',
      `      alt: ${tx(loc, 'Confusion matrix model terpilih', 'Confusion matrix of the selected model')}`,
    ],
  },
  {
    slug: 'desain-klinik',
    category: 'ui-ux',
    subcategory: 'ui-design',
    status: 'COMPLETED',
    start: '2025-05-01',
    tech: ['typescript'],
    images: [{ name: 'wireframe.webp' }, { name: 'final.webp' }],
    id: { title: 'Desain Aplikasi Klinik', short: 'Desain alur reservasi klinik yang ringkas.' },
    en: { title: 'Clinic App Design', short: 'A streamlined clinic booking flow design.' },
    details: loc => [
      'uiUx:',
      `  problem: ${tx(loc, 'Pasien bingung memesan jadwal dokter.', 'Patients get lost booking a doctor.')}`,
      '  researchMethods:',
      `    - ${tx(loc, 'Wawancara 5 pasien', 'Interviews with 5 patients')}`,
      '  stages:',
      '    - stage: wireframe',
      '      images:',
      '        - src: /uploads/projects/desain-klinik/wireframe.webp',
      `          alt: ${tx(loc, 'Wireframe halaman reservasi', 'Booking page wireframe')}`,
      '    - stage: final',
      '      images:',
      '        - src: /uploads/projects/desain-klinik/final.webp',
      `          alt: ${tx(loc, 'Desain akhir halaman reservasi', 'Final booking page design')}`,
      '  usability:',
      '    - name: SUS',
      '      value: 82/100',
    ],
  },
  {
    slug: 'sensor-kebun',
    category: 'other',
    subcategory: 'IoT',
    status: 'COMPLETED',
    start: '2024-10-01',
    tech: ['typescript'],
    id: { title: 'Sensor Kebun', short: 'Pemantau kelembapan tanah berbasis mikrokontroler.' },
    en: { title: 'Garden Sensor', short: 'A microcontroller soil moisture monitor.' },
  },
]

function frontmatter(f: Fixture, loc: 'id' | 'en'): string {
  const t = loc === 'en' && f.en ? f.en : f.id
  const lines = [
    '---',
    `title: "${t.title}"`,
    `shortDescription: "${t.short}"`,
    `category: ${f.category}`,
    `subcategory: ${f.subcategory}`,
    'projectType: personal',
    `status: ${f.status}`,
  ]
  if (f.featuredOrder !== undefined) {
    lines.push('featured: true', `featuredOrder: ${f.featuredOrder}`)
  }
  lines.push(
    `start: ${f.start}`,
    ...(f.status === 'COMPLETED' ? [`end: ${f.start}`] : []),
    'published: true',
    'cover:',
    `  src: /uploads/projects/${f.slug}/cover.webp`,
    `  alt: "Tangkapan layar ${t.title}"`,
    `technologies: [${f.tech.join(', ')}]`,
  )
  if (f.gallery) {
    lines.push('gallery:')
    for (let i = 1; i <= f.gallery; i++) {
      lines.push(`  - src: /uploads/projects/${f.slug}/galeri-${i}.webp`, `    alt: "Galeri ${t.title} ${i}"`)
    }
  }
  // Field khusus bidang: lengkap bila fikstur menyediakannya, selain itu minimal yang wajib.
  if (f.details) lines.push(...f.details(loc))
  else if (f.category === 'web') {
    lines.push('web:', `  problem: "Masalah ${t.title}"`, '  features:', '    - "Fitur utama"')
  }
  lines.push(
    '---',
    '',
    '## Overview',
    '',
    `${t.title} — ${t.short}`,
    '',
    '## Proses',
    '',
    'Paragraf singkat tentang bagaimana project ini dikerjakan.',
    '',
  )
  return lines.join('\n')
}

async function makeImage(dir: string, name: string, hue: number, portrait = false): Promise<void> {
  await mkdir(dir, { recursive: true })
  // sharp tersedia lewat @nuxt/image (ipx).
  const sharp = (await import('sharp')).default
  const w = portrait ? 540 : 1200
  const h = portrait ? 1170 : 675
  const buf = Buffer.alloc(w * h * 3)
  for (let i = 0; i < buf.length; i += 3) {
    buf[i] = (i / h) % 255
    buf[i + 1] = hue
    buf[i + 2] = 170
  }
  await sharp(buf, { raw: { width: w, height: h, channels: 3 } })
    .webp({ quality: 70 })
    .toFile(join(dir, name))
}

let server: Server | undefined
let workdir: string | undefined

/** Salin repo ke folder temp; node_modules ditautkan (junction), tidak disalin. */
async function makeWorkdir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'portfolio-e2e-'))
  await cp(root, dir, {
    recursive: true,
    filter: src => src === root || !SKIP.has(basename(src)),
  })
  await symlink(join(root, 'node_modules'), join(dir, 'node_modules'), 'junction')
  return dir
}

async function removeWorkdir(): Promise<void> {
  if (!workdir) return
  if (process.env.E2E_KEEP_WORKDIR === '1') {
    console.log(`[e2e] salinan sementara disimpan di ${workdir} (hapus manual bila sudah selesai)`)
    return
  }
  // Lepas tautan node_modules dulu supaya penghapusan tidak menyentuh aslinya.
  await unlink(join(workdir, 'node_modules')).catch(() => {})
  await rm(workdir, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 })
  workdir = undefined
}

/**
 * Pengaturan yang diuji e2e dipatok di salinan, supaya hasil test tidak berubah saat
 * pemilik mengubahnya lewat admin: Blog aktif (dengan artikel fikstur), Pencapaian mati
 * (uji menu dimatikan), dan Bidang profil tetap.
 */
async function pinSettings(dir: string): Promise<void> {
  const sitePath = join(dir, 'content/settings/site.json')
  const site = JSON.parse(await readFile(sitePath, 'utf8'))
  site.navigation = { ...site.navigation, blog: true, achievements: false }
  // Hanya "Lainnya" yang memakai Teks tampilan; platform lain memakai nama merek.
  site.socials = FIXTURE_SOCIALS.map(s => ({
    platform: s.platform,
    url: s.url,
    label: 'custom' in s ? s.label : '',
    showInSidebar: 'sidebar' in s,
  }))
  // Urutan Kontak dibiarkan default (Abjad) agar default-nya ikut teruji.
  delete site.contactSocialOrder
  await writeFile(sitePath, JSON.stringify(site, null, 2))
  for (const locale of ['id', 'en'] as const) {
    const profilePath = join(dir, `content/${locale}/settings/profile.md`)
    const profile = matter(await readFile(profilePath, 'utf8'))
    profile.data.focusAreas = [...FIXTURE_FOCUS_AREAS]
    await writeFile(profilePath, matter.stringify(profile.content, profile.data))
  }
}

/** Artikel blog fikstur: satu ditulis di situs, satu eksternal (Medium) tanpa isi. */
async function writeBlogFixtures(dir: string): Promise<void> {
  for (const locale of ['id', 'en'] as const) {
    const blogDir = join(dir, `content/${locale}/blog`)
    await rm(blogDir, { recursive: true, force: true })
    await mkdir(blogDir, { recursive: true })
    for (const post of FIXTURE_BLOG) {
      const data = {
        title: post.title[locale],
        date: post.date,
        summary: post.summary[locale],
        tags: ['nuxt'],
        published: true,
        ...(post.externalUrl ? { externalUrl: post.externalUrl, platform: 'medium' } : {}),
      }
      await writeFile(join(blogDir, `${post.slug}.md`), matter.stringify(post.externalUrl ? '' : `\n${post.summary[locale]}\n`, data))
    }
  }
}

/** Pengalaman fikstur (hanya ID; EN jatuh ke versi ID). Logo lebar dibuat dengan sharp. */
async function writeExperienceFixtures(dir: string): Promise<void> {
  for (const locale of ['id', 'en'] as const) await rm(join(dir, `content/${locale}/experience`), { recursive: true, force: true })
  const target = join(dir, 'content/id/experience')
  await mkdir(target, { recursive: true })
  for (const e of FIXTURE_EXPERIENCE) {
    const data: Record<string, unknown> = {
      position: e.position,
      organization: 'Organisasi Contoh',
      group: e.group,
      type: e.type,
      start: e.start,
      end: e.end,
      technologies: 'tech' in e ? [...e.tech] : [],
      published: true,
    }
    if ('logo' in e) {
      await makeImage(join(dir, 'public/uploads/experience'), 'logo-lebar.webp', 200)
      data.logo = '/uploads/experience/logo-lebar.webp'
    }
    await writeFile(join(target, `${e.slug}.md`), matter.stringify('\nTugas contoh.\n', data))
  }
}

/** Ganti koleksi Teknologi dengan fikstur (tanpa logo: ubin inisial). */
async function writeTechnologyFixtures(dir: string): Promise<void> {
  const target = join(dir, 'content/technologies')
  await rm(target, { recursive: true, force: true })
  await mkdir(target, { recursive: true })
  for (const [i, tech] of FIXTURE_TECHNOLOGIES.entries()) {
    // `order` dan `url` (Situs resmi) = field lama yang sudah dihapus dari schema; `order` ditulis
    // terbalik dan `url` sengaja tidak valid untuk membuktikan keduanya diabaikan tanpa menggagalkan build.
    const order = FIXTURE_TECHNOLOGIES.length - i
    await writeFile(join(target, `${tech.slug}.json`), JSON.stringify({ ...tech, order, url: 'bukan-url', visible: true }, null, 2))
  }
}

async function writeFixtures(dir: string): Promise<void> {
  await pinSettings(dir)
  await writeTechnologyFixtures(dir)
  await writeBlogFixtures(dir)
  await writeExperienceFixtures(dir)
  const idProjects = join(dir, 'content/id/projects')
  const enProjects = join(dir, 'content/en/projects')
  const images = join(dir, 'public/uploads/projects')
  for (const p of [idProjects, enProjects, images]) {
    await rm(p, { recursive: true, force: true })
    await mkdir(p, { recursive: true })
  }
  for (const f of FIXTURES) {
    await writeFile(join(idProjects, `${f.slug}.md`), frontmatter(f, 'id'))
    if (f.en) await writeFile(join(enProjects, `${f.slug}.md`), frontmatter(f, 'en'))
    await makeImage(join(images, f.slug), 'cover.webp', 120)
    for (let i = 1; i <= (f.gallery ?? 0); i++) {
      await makeImage(join(images, f.slug), `galeri-${i}.webp`, 40 * i, f.portraitGallery?.includes(i))
    }
    for (const [i, image] of (f.images ?? []).entries()) {
      await makeImage(join(images, f.slug), image.name, 30 + 50 * i, image.portrait)
    }
  }
}

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
}

async function resolveFile(dir: string, urlPath: string): Promise<{ file: string, status: number }> {
  const rel = decodeURIComponent(urlPath.split('?')[0]!)
  let file = join(dir, rel)
  try {
    const s = await stat(file)
    if (s.isDirectory()) file = join(file, 'index.html')
    return { file, status: 200 }
  }
  catch {
    if (existsSync(`${file}.html`)) return { file: `${file}.html`, status: 200 }
    // Seperti Cloudflare Pages: ada 404.html → rute tak dikenal dijawab 404.
    return { file: join(dir, '404.html'), status: 404 }
  }
}

function startServer(dir: string): Promise<void> {
  server = createServer(async (req, res) => {
    try {
      const { file, status } = await resolveFile(dir, req.url ?? '/')
      res.statusCode = status
      res.setHeader('content-type', CONTENT_TYPES[extname(file)] ?? 'application/octet-stream')
      res.end(await readFile(file))
    }
    catch (e) {
      res.statusCode = 500
      res.end(String(e))
    }
  })
  return new Promise((resolve, reject) => {
    server!.once('error', reject)
    server!.listen(PORT, () => resolve())
  })
}

export default async function setup({ provide }: TestProject): Promise<() => Promise<void>> {
  try {
    workdir = await makeWorkdir()
    await writeFixtures(workdir)
    await run(
      process.execPath,
      ['--run', 'generate'],
      {
        cwd: workdir,
        env: { ...process.env, NUXT_PUBLIC_SITE_URL: SITE_URL },
        maxBuffer: 1024 * 1024 * 64,
      },
    )

    await startServer(join(workdir, 'dist'))
    provide('baseURL', BASE_URL)
  }
  catch (err) {
    await removeWorkdir()
    throw err
  }

  return async () => {
    await new Promise<void>(resolve => (server ? server.close(() => resolve()) : resolve()))
    await removeWorkdir()
  }
}

declare module 'vitest' {
  interface ProvidedContext {
    baseURL: string
  }
}
