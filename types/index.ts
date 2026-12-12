import type { Collections } from '@nuxt/content'
import type { z } from 'zod'
import type { projectSchema, socialLinkSchema } from '../shared/content-schema'

/** Locale i18n. Sumbernya `i18n.locales` di `nuxt.config.ts`. */
export type Locale = 'id' | 'en'

/** Frontmatter project sesuai skema. */
export type ProjectFrontmatter = z.infer<typeof projectSchema>

export type ProjectCategory = ProjectFrontmatter['category']
export type ProjectStatus = ProjectFrontmatter['status']

/** `content/settings/site.json`. */
export type SiteConfig = Collections['site']
/** `content/<locale>/settings/profile.md`. */
export type Profile = Collections['profile']
/** `content/technologies/<slug>.json`. */
export type Technology = Collections['technologies']

export type ProjectItem = Collections['projects']
export type ExperienceItem = Collections['experience']
export type EducationItem = Collections['education']
export type AchievementItem = Collections['achievements']
export type BlogItem = Collections['blog']

export type SocialLink = z.infer<typeof socialLinkSchema>

/** Koleksi berterjemahan (`content/<locale>/<koleksi>/<slug>.md`). */
export type LocalizedCollection = 'projects' | 'experience' | 'education' | 'achievements' | 'blog'
