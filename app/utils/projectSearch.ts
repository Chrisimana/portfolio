export interface SearchableProject {
  slug: string
  title: string
  shortDescription: string
  category: string
  subcategory?: string
  technologies: string[]
  /** Label bidang/sub-bidang dalam bahasa aktif, ditambahkan di klien. */
  labels?: string[]
}

/** `null` bila kueri kosong ATAU index belum ada — pemanggil menampilkan daftar penuh. */
export function matchSearchQuery(
  entries: readonly SearchableProject[] | null | undefined,
  rawQuery: string,
): Set<string> | null {
  const q = rawQuery.trim().toLowerCase()
  if (!q || !entries) return null

  const matched = entries.filter(entry =>
    entry.title.toLowerCase().includes(q)
    || entry.shortDescription.toLowerCase().includes(q)
    || entry.technologies.some(tech => tech.toLowerCase().includes(q))
    || (entry.labels ?? []).some(label => label.toLowerCase().includes(q)),
  )
  return new Set(matched.map(entry => entry.slug))
}
