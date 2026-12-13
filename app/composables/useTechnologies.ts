import type { Technology } from '~~/types'
import { TECH_CATEGORIES } from '~~/shared/constants'

/**
 * Koleksi `technologies` (`content/technologies/<slug>.json`).
 * Semua daftar turunan sudah urut abjad menurut nama (lihat `sortTechByName`).
 */
export function useTechnologies() {
  const { data } = useAsyncData(
    'technologies',
    () => queryCollection('technologies').all(),
  )

  const all = computed<Technology[]>(() => sortTechByName(data.value ?? []))
  const visible = computed(() => all.value.filter(tech => tech.visible))
  /** "Keahlian utama" untuk Beranda. */
  const main = computed(() => visible.value.filter(tech => tech.main))

  const groups = computed(() =>
    TECH_CATEGORIES
      .map(category => ({
        category,
        items: main.value.filter(tech => tech.category === category),
      }))
      .filter(group => group.items.length > 0),
  )

  const bySlug = computed(() => new Map(all.value.map(tech => [tech.slug, tech])))

  return { all, visible, main, groups, bySlug }
}
