import type { IconName } from '~/components/ui/iconRegistry'
import { PROJECT_LINK_KEYS, PROJECT_LINKS } from '~~/shared/constants'
import type { ProjectCategoryValue } from '~~/shared/constants'

export type ProjectLinkKey = (typeof PROJECT_LINK_KEYS)[number]

export const PROJECT_LINK_ICONS: Record<ProjectLinkKey, IconName> = {
  demo: 'external-link',
  repo: 'github',
  apiDocs: 'file-text',
  playStore: 'smartphone',
  appStore: 'smartphone',
  apk: 'download',
  notebook: 'notebook-pen',
  report: 'file-text',
  slides: 'presentation',
  dashboard: 'layout-dashboard',
  model: 'brain',
  paper: 'book-open',
  figma: 'figma',
  prototype: 'mouse-pointer-click',
  showcase: 'images',
}

/**
 * Tautan yang terisi, berurutan: dulu jenis tautan milik bidangnya
 * (PROJECT_LINKS), lalu jenis lain yang kebetulan terisi di file.
 */
export function orderedProjectLinks(
  links: Partial<Record<ProjectLinkKey, string | undefined>> | undefined,
  category: ProjectCategoryValue,
): { key: ProjectLinkKey, href: string }[] {
  if (!links) return []
  const own: readonly ProjectLinkKey[] = PROJECT_LINKS[category]
  const order = [...own, ...PROJECT_LINK_KEYS.filter(key => !own.includes(key))]
  return order.flatMap(key => (links[key] ? [{ key, href: links[key]! }] : []))
}

/** Label sub-bidang: dari i18n, kecuali bidang `other` yang sub-bidangnya teks bebas. */
export function subcategoryLabel(
  project: { category: ProjectCategoryValue, subcategory: string },
  t: (key: string) => string,
): string {
  return project.category === 'other' ? project.subcategory : t(`subcategory.${project.subcategory}`)
}
