import { describe, expect, it } from 'vitest'
import { buildFilterOptions, countBy, matchesQuery, normalizeText } from '~/utils/listFilter'

const items = [
  { category: 'industry', title: 'Kunjungan ke Pabrik', location: 'Jakarta' },
  { category: 'competition', title: 'Hackathon Nasional', location: 'Surabaya' },
  { category: 'competition', title: 'Lomba Desain UI', location: 'Daring' },
]

describe('countBy', () => {
  it('menghitung per kunci', () => {
    expect(Object.fromEntries(countBy(items, i => i.category))).toEqual({ industry: 1, competition: 2 })
  })
})

describe('buildFilterOptions', () => {
  const values = ['industry', 'competition', 'bootcamp']

  it('"Semua" berisi total, lalu satu opsi per nilai sesuai urutan', () => {
    const options = buildFilterOptions(items, values, i => i.category, v => v.toUpperCase(), 'Semua')
    expect(options).toEqual([
      { value: 'all', label: 'Semua', count: 3 },
      { value: 'industry', label: 'INDUSTRY', count: 1 },
      { value: 'competition', label: 'COMPETITION', count: 2 },
      { value: 'bootcamp', label: 'BOOTCAMP', count: 0 },
    ])
  })

  it('hideEmpty membuang nilai berjumlah 0', () => {
    const options = buildFilterOptions(items, values, i => i.category, v => v, 'Semua', true)
    expect(options.map(o => o.value)).toEqual(['all', 'industry', 'competition'])
  })
})

describe('pencarian', () => {
  it('normalizeText: huruf kecil, tanpa diakritik, spasi rapi', () => {
    expect(normalizeText('  Café   DÉSIGN ')).toBe('cafe design')
  })

  it('kueri kosong cocok semua', () => {
    expect(items.filter(i => matchesQuery([i.title, i.location], '  ')).length).toBe(3)
  })

  it('mencocokkan judul atau lokasi tanpa peduli huruf besar/kecil', () => {
    expect(items.filter(i => matchesQuery([i.title, i.location], 'surabaya')).map(i => i.title))
      .toEqual(['Hackathon Nasional'])
  })

  it('semua kata harus muncul (AND), di field mana pun', () => {
    expect(items.filter(i => matchesQuery([i.title, i.location], 'lomba daring')).length).toBe(1)
    expect(items.filter(i => matchesQuery([i.title, i.location], 'lomba jakarta')).length).toBe(0)
  })
})
