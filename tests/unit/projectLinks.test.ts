import { describe, expect, it } from 'vitest'
import { orderedProjectLinks, subcategoryLabel } from '~/utils/projectLinks'

describe('orderedProjectLinks', () => {
  it('urutan mengikuti jenis tautan bidangnya, lalu jenis lain yang terisi', () => {
    const links = { repo: 'https://r', demo: 'https://d', figma: 'https://f', apiDocs: 'https://a' }
    expect(orderedProjectLinks(links, 'web').map(l => l.key)).toEqual(['demo', 'repo', 'apiDocs', 'figma'])
    expect(orderedProjectLinks(links, 'ui-ux').map(l => l.key)).toEqual(['figma', 'demo', 'repo', 'apiDocs'])
  })

  it('tautan kosong dilewati; tanpa links → []', () => {
    expect(orderedProjectLinks({ demo: '', repo: undefined, notebook: 'https://n' }, 'data-analysis'))
      .toEqual([{ key: 'notebook', href: 'https://n' }])
    expect(orderedProjectLinks(undefined, 'web')).toEqual([])
  })
})

describe('subcategoryLabel', () => {
  const t = (key: string) => `[${key}]`

  it('sub-bidang dari i18n untuk bidang biasa', () => {
    expect(subcategoryLabel({ category: 'web', subcategory: 'fullstack' }, t)).toBe('[subcategory.fullstack]')
  })

  it('bidang other: teks bebas apa adanya', () => {
    expect(subcategoryLabel({ category: 'other', subcategory: 'Ekstensi browser' }, t)).toBe('Ekstensi browser')
  })
})
