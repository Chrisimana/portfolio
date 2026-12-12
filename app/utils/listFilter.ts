/** Jumlah item per nilai kunci, mis. kategori → banyaknya entri. */
export function countBy<T>(items: readonly T[], key: (item: T) => string): Map<string, number> {
  const counts = new Map<string, number>()
  for (const item of items) {
    const k = key(item)
    counts.set(k, (counts.get(k) ?? 0) + 1)
  }
  return counts
}

export interface CountedOption {
  value: string
  label: string
  count: number
}

/**
 * Opsi filter "Semua N" + satu per nilai (urutan mengikuti `values`).
 * `hideEmpty` membuang nilai yang jumlahnya 0.
 */
export function buildFilterOptions<T>(
  items: readonly T[],
  values: readonly string[],
  key: (item: T) => string,
  label: (value: string) => string,
  allLabel: string,
  hideEmpty = false,
): CountedOption[] {
  const counts = countBy(items, key)
  const options = values
    .map(value => ({ value, label: label(value), count: counts.get(value) ?? 0 }))
    .filter(option => !hideEmpty || option.count > 0)
  return [{ value: 'all', label: allLabel, count: items.length }, ...options]
}

/** Huruf kecil, tanpa diakritik, spasi dirapikan. */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * true bila SEMUA kata di `query` muncul di salah satu `fields`.
 * Kueri kosong = cocok semua.
 */
export function matchesQuery(fields: readonly (string | null | undefined)[], query: string): boolean {
  const terms = normalizeText(query).split(' ').filter(Boolean)
  if (!terms.length) return true
  const haystack = normalizeText(fields.filter(Boolean).join(' '))
  return terms.every(term => haystack.includes(term))
}
