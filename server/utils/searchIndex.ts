import { queryCollection } from '@nuxt/content/server'
import type { H3Event } from 'h3'
import { slugFromPath } from '~~/shared/slug'

export interface SearchIndexEntry {
  slug: string
  title: string
  shortDescription: string
  category: string
  subcategory: string
  technologies: string[]
}

export async function buildSearchIndex(
  event: H3Event,
  locale: 'id' | 'en',
): Promise<SearchIndexEntry[]> {
  const rows = await queryCollection(event, 'projects')
    .where('published', '=', true)
    .select('path', 'title', 'shortDescription', 'category', 'subcategory', 'technologies', 'status')
    .all()

  const idRows = rows.filter(row => row.path.startsWith('/id/'))
  const enBySlug = new Map<string, { title: string, shortDescription: string, subcategory: string }>()
  if (locale === 'en') {
    for (const row of rows) {
      if (!row.path.startsWith('/en/')) continue
      enBySlug.set(slugFromPath(row.path), {
        title: row.title,
        shortDescription: row.shortDescription,
        subcategory: row.subcategory,
      })
    }
  }

  return idRows
    .filter(row => row.status !== 'ARCHIVED')
    .map((row) => {
      const slug = slugFromPath(row.path)
      const en = enBySlug.get(slug)
      return {
        slug,
        title: en?.title ?? row.title,
        shortDescription: en?.shortDescription ?? row.shortDescription,
        category: row.category,
        // Sub-bidang `other` berupa teks bebas yang bisa diterjemahkan.
        subcategory: en?.subcategory ?? row.subcategory,
        technologies: row.technologies,
      }
    })
}
