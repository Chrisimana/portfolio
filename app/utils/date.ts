/** BCP 47 untuk Intl dari kode locale situs. */
export function intlLocale(locale: string): string {
  return locale === 'en' ? 'en-US' : 'id-ID'
}

/** `2025-07-01` → "Jul 2025" / "Jul 2025". Zona UTC agar hasil build konsisten. */
export function formatMonthYear(iso: string, locale: string): string {
  const date = new Date(`${iso.slice(0, 10)}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(intlLocale(locale), { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date)
}

/** `2025-07-01` → "1 Juli 2025" / "July 1, 2025". */
export function formatFullDate(iso: string, locale: string): string {
  const date = new Date(`${iso.slice(0, 10)}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(intlLocale(locale), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date)
}

/** "Jul 2025 – Des 2025", atau "Jul 2025 – {present}" bila `end` kosong. */
export function formatPeriod(start: string, end: string | undefined, locale: string, presentLabel: string): string {
  return `${formatMonthYear(start, locale)} – ${end ? formatMonthYear(end, locale) : presentLabel}`
}
