import { describe, expect, it } from 'vitest'
import { compareTechNames, sortTechByName } from '~/utils/techSort'
import { technologySchema } from '../../shared/content-schema'

const names = (list: Array<{ name: string }>) => list.map(t => t.name)

describe('sortTechByName', () => {
  it('urut abjad A–Z tanpa membedakan huruf besar/kecil', () => {
    const list = [{ name: 'vue' }, { name: 'Angular' }, { name: 'nuxt' }, { name: 'Bootstrap' }, { name: 'astro' }]
    expect(names(sortTechByName(list))).toEqual(['Angular', 'astro', 'Bootstrap', 'nuxt', 'vue'])
  })

  it('nama dengan titik dan angka', () => {
    const list = [{ name: 'Nuxt' }, { name: 'Node.js' }, { name: 'next.js' }, { name: 'D3.js' }, { name: 'C#' }, { name: 'Vue 3' }, { name: 'Vue 10' }, { name: '.NET' }]
    expect(names(sortTechByName(list))).toEqual(['.NET', 'C#', 'D3.js', 'next.js', 'Node.js', 'Nuxt', 'Vue 3', 'Vue 10'])
  })

  it('nama yang hanya beda huruf besar/kecil tetap sesuai urutan masukan', () => {
    const list = [{ name: 'Figma', id: 1 }, { name: 'figma', id: 2 }, { name: 'FIGMA', id: 3 }]
    expect(sortTechByName(list).map(t => t.id)).toEqual([1, 2, 3])
    expect(compareTechNames('node.js', 'Node.js')).toBe(0)
  })

  it('tidak mengubah daftar asli', () => {
    const list = [{ name: 'Vue' }, { name: 'Astro' }]
    sortTechByName(list)
    expect(names(list)).toEqual(['Vue', 'Astro'])
  })
})

describe('technologySchema tanpa field order dan url (Situs resmi)', () => {
  const base = { slug: 'nodejs', name: 'Node.js', category: 'Backend' }

  it('data lama yang masih punya order tetap lolos, dan order dibuang', () => {
    const parsed = technologySchema.parse({ ...base, order: 7 })
    expect(parsed).not.toHaveProperty('order')
    expect(technologySchema.safeParse({ ...base, order: 'bukan angka' }).success).toBe(true)
  })

  it('data lama yang masih punya url (Situs resmi) tetap lolos, dan url dibuang', () => {
    expect(technologySchema.parse({ ...base, url: 'https://nodejs.org' })).not.toHaveProperty('url')
    // Nilai lama yang tidak valid pun tidak membuat validasi gagal.
    expect(technologySchema.safeParse({ ...base, url: 'bukan-url' }).success).toBe(true)
    expect(technologySchema.safeParse({ ...base, url: '' }).success).toBe(true)
  })

  it('data baru tanpa order lolos', () => {
    expect(technologySchema.parse(base)).toMatchObject({ ...base, main: false, visible: true })
  })
})
