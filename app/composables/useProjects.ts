import type { ProjectItem } from '~~/types'
import { LIMITS } from '~~/shared/constants'
import { projectSortDate } from '~~/shared/project'

export interface ProjectEntry {
  project: ProjectItem
  slug: string
  /** true bila kita di `/en` tapi hanya versi ID yang ada. */
  fallback: boolean
}

/** Kolom untuk kartu/daftar: tanpa `body` agar payload halaman tetap kecil. */
const CARD_FIELDS = [
  'title', 'shortDescription', 'category', 'subcategory', 'projectType', 'status', 'role',
  'featured', 'featuredOrder', 'start', 'end', 'cover', 'technologies',
] as const

/** Semua proyek published untuk locale aktif (termasuk ARCHIVED). */
function useAllProjects() {
  const { entries } = useLocalizedCollection('projects', CARD_FIELDS)
  return computed<ProjectEntry[]>(() =>
    entries.value.map(({ item, slug, fallback }) => ({ project: item, slug, fallback })),
  )
}

/** ARCHIVED dikecualikan dari daftar, tapi halaman detailnya tetap hidup. */
export function useProjectList() {
  const all = useAllProjects()
  return computed(() => all.value.filter(entry => entry.project.status !== 'ARCHIVED'))
}

export function useFilledCategories() {
  const list = useProjectList()
  return computed(() => filledCategories(list.value.map(entry => entry.project.category)))
}

export function useFeaturedProjects() {
  const all = useAllProjects()
  return computed(() =>
    all.value
      .filter(entry => entry.project.featured)
      .sort((a, b) => (a.project.featuredOrder ?? 0) - (b.project.featuredOrder ?? 0))
      .slice(0, LIMITS.featuredMax),
  )
}

/** Mengembalikan versi ID dan EN supaya halaman bisa memutuskan fallback. */
export function useProjectDetail(slug: MaybeRefOrGetter<string>) {
  return useAsyncData(
    () => `project:${toValue(slug)}`,
    async () => {
      const s = toValue(slug)
      const [id, en] = await Promise.all([
        queryCollection('projects').path(`/id/projects/${s}`).first(),
        queryCollection('projects').path(`/en/projects/${s}`).first(),
      ])
      return { id, en }
    },
    { watch: [() => toValue(slug)] },
  )
}

/** Kategori sama, bukan ARCHIVED, bukan proyek ini, terbaru dulu, maksimal 3. */
export function useRelatedProjects(
  category: MaybeRefOrGetter<string>,
  excludeSlug: MaybeRefOrGetter<string>,
) {
  const list = useProjectList()
  return computed(() =>
    list.value
      .filter(entry => entry.project.category === toValue(category) && entry.slug !== toValue(excludeSlug))
      .sort((a, b) => projectSortDate(b.project).localeCompare(projectSortDate(a.project)))
      .slice(0, LIMITS.relatedMax),
  )
}
