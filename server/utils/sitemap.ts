import { queryCollection } from '@nuxt/content/server'
import type { H3Event } from 'h3'
import { DEFAULT_NAVIGATION, NAV_ITEMS } from '~~/shared/constants'
import type { NavKey } from '~~/shared/constants'
import { slugFromPath } from '~~/shared/slug'

interface SitemapUrl {
  loc: string
  lastmod?: string
  alternates: Record<string, string>
}

/** Koleksi yang punya halaman detail `/<locale><path>/<slug>`. `selectFields` = kolom yang diambil selain `path`. */
const DETAIL_PAGES = [
  { nav: 'projects', collection: 'projects', path: '/projects', dateFields: ['end', 'start'], selectFields: ['end', 'start'] },
  { nav: 'blog', collection: 'blog', path: '/blog', dateFields: ['date'], selectFields: ['date', 'externalUrl'] },
] as const

function xmlEscape(value: string): string {
  return value.replace(/[<>&'"]/g, c => (
    { '<': '&lt;', '>': '&gt;', '&': '&amp;', '\'': '&apos;', '"': '&quot;' }[c] ?? c
  ))
}

export async function buildSitemap(event: H3Event, siteUrl: string): Promise<string> {
  const base = siteUrl.replace(/\/$/, '')

  const site = await queryCollection(event, 'site').first()
  const flags: Record<NavKey, boolean> = { ...DEFAULT_NAVIGATION, ...site?.navigation, home: true }

  const urls: SitemapUrl[] = []

  // Halaman statis = menu yang aktif di `site.navigation`.
  const staticPaths = NAV_ITEMS
    .filter(item => flags[item.key])
    .map(item => (item.path === '/' ? '' : item.path))

  for (const path of staticPaths) {
    const alternates = { id: `${base}/id${path}`, en: `${base}/en${path}` }
    urls.push({ loc: alternates.id, alternates })
    urls.push({ loc: alternates.en, alternates })
  }

  // Halaman detail, hanya bila menu induknya aktif.
  for (const detail of DETAIL_PAGES) {
    if (!flags[detail.nav]) continue
    const rows = await queryCollection(event, detail.collection)
      .where('published', '=', true)
      .select('path', ...(detail.selectFields as readonly string[] as 'path'[]))
      .all()
      // Artikel eksternal (Medium dll.) tidak punya halaman detail di situs ini.
      .then(list => (list as unknown as { path: string, externalUrl?: string, [key: string]: unknown }[])
        .filter(row => !row.externalUrl))

    const enSlugs = new Set(rows.filter(row => row.path.startsWith('/en/')).map(row => slugFromPath(row.path)))
    for (const row of rows) {
      if (!row.path.startsWith('/id/')) continue
      const slug = slugFromPath(row.path)
      // Proyek: tanggal selesai, atau tanggal mulai bila masih berjalan.
      const lastmod = detail.dateFields
        .map(field => row[field])
        .find((value): value is string => typeof value === 'string' && value !== '')
      const hasEn = enSlugs.has(slug)
      const alternates: Record<string, string> = { id: `${base}/id${detail.path}/${slug}` }
      if (hasEn) alternates.en = `${base}/en${detail.path}/${slug}`

      urls.push({ loc: alternates.id!, lastmod, alternates })
      if (hasEn) urls.push({ loc: alternates.en!, lastmod, alternates })
    }
  }

  const body = urls
    .map((url) => {
      const alts = Object.entries(url.alternates)
        .map(([code, href]) =>
          `    <xhtml:link rel="alternate" hreflang="${code}" href="${xmlEscape(href)}"/>`,
        )
        .join('\n')
      return [
        '  <url>',
        `    <loc>${xmlEscape(url.loc)}</loc>`,
        url.lastmod ? `    <lastmod>${xmlEscape(url.lastmod)}</lastmod>` : '',
        alts,
        '  </url>',
      ]
        .filter(Boolean)
        .join('\n')
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${body}
</urlset>
`
}
