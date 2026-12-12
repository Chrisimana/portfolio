/**
 * Durasi pengalaman dihitung INKLUSIF per bulan (gaya LinkedIn):
 * Jan–Nov tahun yang sama = 11 bulan. `end` kosong = masih berjalan, dihitung
 * sampai `now` (di situs statis: saat build).
 */
export function monthsBetween(start: string, end?: string, now: Date = new Date()): number {
  const [sy, sm] = start.split('-').map(Number) as [number, number]
  let ey: number
  let em: number
  if (end) {
    ;[ey, em] = end.split('-').map(Number) as [number, number]
  }
  else {
    ey = now.getUTCFullYear()
    em = now.getUTCMonth() + 1
  }
  if (!sy || !sm || !ey || !em) return 0
  return Math.max(1, (ey - sy) * 12 + (em - sm) + 1)
}

export function splitMonths(total: number): { years: number, months: number } {
  return { years: Math.floor(total / 12), months: total % 12 }
}
