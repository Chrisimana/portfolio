/** Rentang waktu: tanggal ISO (YYYY-MM-DD); `end` kosong = masih berjalan. */
export interface Period {
  start: string
  end?: string | null
}

/**
 * Terbaru dulu: yang masih berjalan (tanpa tanggal selesai) paling atas, lalu tanggal mulai
 * terbaru; bila tanggal mulai sama, tanggal selesai terbaru. Dipakai Pengalaman dan Pendidikan.
 */
export function compareNewestFirst(a: Period, b: Period): number {
  const ongoingA = !a.end
  const ongoingB = !b.end
  if (ongoingA !== ongoingB) return ongoingA ? -1 : 1
  return b.start.localeCompare(a.start) || (b.end ?? '').localeCompare(a.end ?? '')
}

/** Salinan terurut (terbaru dulu) tanpa mengubah array asli. */
export function sortNewestFirst<T>(items: readonly T[], period: (item: T) => Period): T[] {
  return [...items].sort((a, b) => compareNewestFirst(period(a), period(b)))
}

/** Terbaru dulu menurut satu tanggal (mis. tanggal terbit Pencapaian). */
export function sortByDateDesc<T>(items: readonly T[], date: (item: T) => string): T[] {
  return [...items].sort((a, b) => date(b).localeCompare(date(a)))
}
