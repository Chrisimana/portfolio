import { describe, expect, it } from 'vitest'
import { compareNewestFirst, sortByDateDesc, sortNewestFirst } from '~/utils/timeline'

const e = (name: string, start: string, end?: string | null) => ({ name, start, end })
const names = (list: Array<{ name: string }>) => list.map(x => x.name)

describe('sortNewestFirst (Pengalaman & Pendidikan)', () => {
  it('yang masih berjalan paling atas, lalu tanggal mulai terbaru', () => {
    const list = [
      e('lama', '2022-01-01', '2022-12-31'),
      e('berjalan-lama', '2021-03-01'),
      e('baru', '2025-02-01', '2025-06-30'),
      e('berjalan-baru', '2024-09-01', ''),
      e('tengah', '2023-05-01', '2024-01-31'),
    ]
    expect(names(sortNewestFirst(list, x => x))).toEqual(['berjalan-baru', 'berjalan-lama', 'baru', 'tengah', 'lama'])
  })

  it('tanggal mulai sama: tanggal selesai terbaru dulu', () => {
    const list = [e('a', '2024-01-01', '2024-03-01'), e('b', '2024-01-01', '2024-12-01'), e('c', '2024-01-01', '2024-06-01')]
    expect(names(sortNewestFirst(list, x => x))).toEqual(['b', 'c', 'a'])
  })

  it('end null/undefined/"" sama-sama berarti masih berjalan', () => {
    expect(compareNewestFirst({ start: '2020-01-01', end: null }, { start: '2025-01-01', end: '2025-02-01' })).toBeLessThan(0)
    expect(compareNewestFirst({ start: '2020-01-01' }, { start: '2020-01-01', end: '' })).toBe(0)
  })

  it('tidak memutasi array asli dan bekerja lewat pemilih (entry.item)', () => {
    const list = [{ item: e('x', '2020-01-01', '2020-02-01') }, { item: e('y', '2021-01-01', '2021-02-01') }]
    const sorted = sortNewestFirst(list, entry => entry.item)
    expect(sorted.map(s => s.item.name)).toEqual(['y', 'x'])
    expect(list[0]!.item.name).toBe('x')
  })
})

describe('sortByDateDesc (Pencapaian menurut tanggal terbit)', () => {
  it('terbaru dulu', () => {
    const list = [{ id: 1, at: '2023-05-01' }, { id: 2, at: '2025-01-10' }, { id: 3, at: '2024-08-20' }]
    expect(sortByDateDesc(list, x => x.at).map(x => x.id)).toEqual([2, 3, 1])
  })
})
