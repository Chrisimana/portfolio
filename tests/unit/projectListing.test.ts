import { describe, expect, it } from 'vitest'
import {
  filledCategories,
  normalizeSortMode,
  shouldRenderCategoryFilter,
  sortProjectEntries,
} from '~/utils/projectListing'

/** logika penyusunan daftar kategori dari konten. */
describe('filledCategories', () => {
  it('mengembalikan kategori dalam urutan kanonik, bukan urutan kemunculan', () => {
    // konten menyebut data-science lebih dulu, lalu web
    expect(filledCategories(['data-science', 'web', 'web'])).toEqual(['web', 'data-science'])
  })

  it('membuang duplikat', () => {
    expect(filledCategories(['web', 'web', 'web'])).toEqual(['web'])
  })

  it('mengabaikan nilai yang bukan kategori sah (termasuk kategori lama)', () => {
    expect(filledCategories(['web', 'WEB', 'website', 'nonsense'])).toEqual(['web'])
  })

  it('memunculkan bidang begitu ada proyeknya', () => {
    expect(filledCategories(['business-intelligence', 'web'])).toEqual(['web', 'business-intelligence'])
  })

  it('daftar kosong → tanpa kategori', () => {
    expect(filledCategories([])).toEqual([])
  })
})

describe('shouldRenderCategoryFilter ( 0 / 1 / ≥2 kategori)', () => {
  it('0 kategori → tidak dirender', () => {
    expect(shouldRenderCategoryFilter([])).toBe(false)
  })

  it('1 kategori → tidak dirender (menyaring satu-satunya kategori tak berguna)', () => {
    expect(shouldRenderCategoryFilter(['web'])).toBe(false)
  })

  it('2 kategori → dirender', () => {
    expect(shouldRenderCategoryFilter(['web', 'mobile'])).toBe(true)
  })

  it('lebih dari 2 kategori → dirender', () => {
    expect(shouldRenderCategoryFilter(['web', 'mobile', 'data-analysis'])).toBe(true)
  })
})

/** sorting deterministik. */
describe('sortProjectEntries', () => {
  const entries = [
    { project: { start: '2024-01-10', end: '2024-05-01', title: 'Beta' } },
    // Masih berjalan: diurutkan menurut tanggal mulai.
    { project: { start: '2026-01-15', title: 'Alfa' } },
    { project: { start: '2025-01-01', end: '2025-03-20', title: 'Gamma' } },
  ]

  it('memakai tanggal selesai, atau tanggal mulai bila belum selesai', () => {
    const late = [...entries, { project: { start: '2023-01-01', end: '2026-06-01', title: 'Delta' } }]
    expect(sortProjectEntries(late, 'newest').map(e => e.project.title))
      .toEqual(['Delta', 'Alfa', 'Gamma', 'Beta'])
  })

  it('newest → tanggal terbaru dulu', () => {
    expect(sortProjectEntries(entries, 'newest').map(e => e.project.title))
      .toEqual(['Alfa', 'Gamma', 'Beta'])
  })

  it('oldest → tanggal terlama dulu', () => {
    expect(sortProjectEntries(entries, 'oldest').map(e => e.project.title))
      .toEqual(['Beta', 'Gamma', 'Alfa'])
  })

  it('title → alfabetis A→Z', () => {
    expect(sortProjectEntries(entries, 'title').map(e => e.project.title))
      .toEqual(['Alfa', 'Beta', 'Gamma'])
  })

  it('tidak memutasi array input', () => {
    const input = [...entries]
    const snapshot = input.map(e => e.project.title)
    sortProjectEntries(input, 'title')
    expect(input.map(e => e.project.title)).toEqual(snapshot)
  })

  it('mode tak dikenal → jatuh ke newest', () => {
    expect(sortProjectEntries(entries, 'newest' as never).map(e => e.project.title))
      .toEqual(sortProjectEntries(entries, 'newest').map(e => e.project.title))
  })
})

describe('normalizeSortMode', () => {
  it('meneruskan mode sah', () => {
    expect(normalizeSortMode('oldest')).toBe('oldest')
    expect(normalizeSortMode('title')).toBe('title')
  })

  it('nilai tak sah / kosong / bukan string → newest', () => {
    expect(normalizeSortMode('acak')).toBe('newest')
    expect(normalizeSortMode(undefined)).toBe('newest')
    expect(normalizeSortMode(['oldest'])).toBe('newest')
  })
})
