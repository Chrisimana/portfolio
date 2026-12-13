/**
 * Urutan teknologi di seluruh situs: menurut nama, A–Z, tanpa membedakan huruf
 * besar/kecil ("d3.js" sejajar dengan "D3"). Locale "id" dipakai di kedua bahasa
 * supaya urutannya sama di /id dan /en. Nama sama tetap sesuai urutan masukan.
 */
export function compareTechNames(a: string, b: string): number {
  return a.localeCompare(b, 'id', { sensitivity: 'base', numeric: true })
}

/** Salinan `list` yang sudah urut abjad menurut `name`. */
export function sortTechByName<T extends { name: string }>(list: readonly T[]): T[] {
  return [...list].sort((a, b) => compareTechNames(a.name, b.name))
}
