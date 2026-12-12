/** "11 bulan", "1 tahun 2 bulan" / "11 months", "1 year 2 months". */
export function useFormatDuration() {
  const { t } = useI18n()
  return (start: string, end?: string): string => {
    const { years, months } = splitMonths(monthsBetween(start, end))
    const parts: string[] = []
    if (years) parts.push(t('duration.years', years))
    if (months || !years) parts.push(t('duration.months', months))
    return parts.join(' ')
  }
}
