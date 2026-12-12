import { describe, expect, it } from 'vitest'
import { monthsBetween, splitMonths } from '~/utils/duration'

describe('monthsBetween (inklusif per bulan)', () => {
  it('Jan–Nov tahun yang sama = 11 bulan', () => {
    expect(monthsBetween('2025-01-01', '2025-11-30')).toBe(11)
  })
  it('bulan yang sama = 1 bulan', () => {
    expect(monthsBetween('2025-03-01', '2025-03-15')).toBe(1)
  })
  it('lintas tahun: Mar 2024 – Apr 2025 = 14 bulan', () => {
    expect(monthsBetween('2024-03-01', '2025-04-30')).toBe(14)
  })
  it('tanpa tanggal selesai dihitung sampai "sekarang"', () => {
    expect(monthsBetween('2025-01-01', undefined, new Date(Date.UTC(2025, 5, 10)))).toBe(6)
  })
  it('tanggal tidak valid → 0', () => {
    expect(monthsBetween('bukan-tanggal', '2025-01-01')).toBe(0)
  })
})

describe('splitMonths', () => {
  it.each([
    [11, { years: 0, months: 11 }],
    [12, { years: 1, months: 0 }],
    [14, { years: 1, months: 2 }],
    [25, { years: 2, months: 1 }],
  ])('%i bulan → %o', (total, expected) => {
    expect(splitMonths(total)).toEqual(expected)
  })
})
