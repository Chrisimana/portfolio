import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import matter from 'gray-matter'

/*
 * Mencari data pribadi dari content/ (nama, email, tautan sosial, judul proyek, bio)
 * yang tertulis langsung di kode. Data harus datang dari content/, bukan di-hardcode.
 */

export interface Needle {
  value: string
  /** Asal string ini, untuk pesan error. */
  source: string
}

export interface Hit {
  file: string
  line: number
  needle: Needle
}

const MIN_LENGTH = 5
const SCANNED_EXT = new Set(['.vue', '.ts', '.js', '.mjs', '.json', '.css', '.html'])

interface SiteData {
  name?: string
  email?: string
  cvUrl?: string
  socials?: { platform?: string, url?: unknown }[]
}

function safeJson(path: string): SiteData | undefined {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  }
  catch {
    return undefined
  }
}

function safeFrontmatter(path: string): Record<string, unknown> | undefined {
  try {
    return matter(readFileSync(path, 'utf8')).data
  }
  catch {
    return undefined
  }
}

/** Potongan awal teks panjang (bio, headline): cukup untuk mendeteksi salinan. */
function head(text: unknown, n = 40): string | undefined {
  if (typeof text !== 'string') return undefined
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length >= MIN_LENGTH ? clean.slice(0, n) : undefined
}

/** Segmen terakhir URL profil (mis. nama pengguna GitHub). */
function handleOf(url: string): string | undefined {
  try {
    const last = new URL(url).pathname.split('/').filter(Boolean).pop()
    return last && last.length >= MIN_LENGTH ? last : undefined
  }
  catch {
    return undefined
  }
}

export function collectNeedles(contentDir: string): Needle[] {
  const needles: Needle[] = []
  const add = (value: string | undefined, source: string) => {
    const v = value?.trim()
    if (v && v.length >= MIN_LENGTH) needles.push({ value: v, source })
  }

  const site = safeJson(join(contentDir, 'settings', 'site.json'))
  if (site) {
    add(site.name, 'settings/site.json → name')
    add(site.email, 'settings/site.json → email')
    if (typeof site.email === 'string') add(site.email.split('@')[0], 'settings/site.json → email')
    for (const social of site.socials ?? []) {
      if (typeof social?.url !== 'string') continue
      add(social.url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''), `settings/site.json → socials (${social.platform})`)
      add(handleOf(social.url), `settings/site.json → socials (${social.platform})`)
    }
    if (typeof site.cvUrl === 'string' && /^https?:/i.test(site.cvUrl)) add(site.cvUrl, 'settings/site.json → cvUrl')
  }

  for (const locale of ['id', 'en']) {
    const profile = safeFrontmatter(join(contentDir, locale, 'settings', 'profile.md'))
    if (!profile) continue
    add(head(profile.headline), `${locale}/settings/profile.md → headline`)
    add(head(profile.shortBio), `${locale}/settings/profile.md → shortBio`)
    add(typeof profile.location === 'string' ? profile.location : undefined, `${locale}/settings/profile.md → location`)
  }

  for (const locale of ['id', 'en']) {
    const dir = join(contentDir, locale, 'projects')
    if (!existsSync(dir)) continue
    for (const file of readdirSync(dir).filter(f => f.endsWith('.md'))) {
      const title = safeFrontmatter(join(dir, file))?.title
      add(typeof title === 'string' ? title : undefined, `${locale}/projects/${file} → title`)
    }
  }

  // Unik, case-insensitive.
  const seen = new Set<string>()
  return needles.filter((n) => {
    const key = n.value.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function walk(dir: string): string[] {
  if (!existsSync(dir)) return []
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full))
    else if (entry.isFile() && SCANNED_EXT.has(extname(entry.name))) out.push(full)
  }
  return out
}

export function scanForHardcoded(root: string, dirs: string[], needles: Needle[]): Hit[] {
  const hits: Hit[] = []
  for (const file of dirs.flatMap(dir => walk(join(root, dir)))) {
    const lines = readFileSync(file, 'utf8').split(/\r?\n/)
    lines.forEach((text, index) => {
      const lower = text.toLowerCase()
      for (const needle of needles) {
        if (lower.includes(needle.value.toLowerCase())) {
          hits.push({ file: relative(root, file).replace(/\\/g, '/'), line: index + 1, needle })
        }
      }
    })
  }
  return hits
}

/** Folder kode yang tidak boleh memuat data pribadi. */
export const CODE_DIRS = ['app', 'server', 'shared', 'i18n']
