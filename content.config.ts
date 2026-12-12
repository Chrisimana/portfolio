import { defineCollection, defineContentConfig } from '@nuxt/content'
import {
  achievementSchema,
  blogSchema,
  educationSchema,
  experienceSchema,
  profileSchema,
  projectSchema,
  siteSchema,
  technologySchema,
} from './shared/content-schema'

/*
 * Koleksi berterjemahan memuat DUA bahasa sekaligus: `content/id/...` dan
 * `content/en/...` (struktur i18n `multiple_folders` Sveltia CMS). Locale dibaca
 * dari awalan `path` (`/id/...`, `/en/...`); lihat `useLocalizedCollection`.
 */
export default defineContentConfig({
  collections: {
    site: defineCollection({ type: 'data', source: 'settings/site.json', schema: siteSchema }),
    profile: defineCollection({ type: 'page', source: '*/settings/profile.md', schema: profileSchema }),
    technologies: defineCollection({ type: 'data', source: 'technologies/*.json', schema: technologySchema }),
    projects: defineCollection({ type: 'page', source: '*/projects/*.md', schema: projectSchema }),
    experience: defineCollection({ type: 'page', source: '*/experience/*.md', schema: experienceSchema }),
    education: defineCollection({ type: 'page', source: '*/education/*.md', schema: educationSchema }),
    achievements: defineCollection({ type: 'page', source: '*/achievements/*.md', schema: achievementSchema }),
    blog: defineCollection({ type: 'page', source: '*/blog/*.md', schema: blogSchema }),
  },
})
