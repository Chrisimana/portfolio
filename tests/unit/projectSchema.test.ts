import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { projectSchema } from '~~/shared/content-schema'
import { DASHBOARD_EMBED_HOSTS, PROJECT_CATEGORIES, PROJECT_DETAIL_KEYS } from '~~/shared/constants'
import { mapLegacyCategory, projectDetailKey, projectImagePaths, projectSortDate } from '~~/shared/project'
import { PROJECT_BODY_HEADINGS, projectBodyTemplate } from '~~/shared/project-templates'

const image = (name: string) => ({ src: `/uploads/projects/x/${name}.webp`, alt: `Gambar ${name}` })

/** Field khusus minimal yang lolos untuk tiap bidang. */
const DETAILS = {
  web: { problem: 'Masalah', features: ['Fitur'] },
  mobile: { platforms: ['android'], features: ['Fitur'] },
  dataAnalysis: { questions: ['Pertanyaan?'], dataset: { name: 'Data' }, insights: [{ title: 'Insight', detail: 'Rinci' }] },
  businessIntelligence: { kpis: [{ name: 'Pendapatan' }] },
  dataScience: { problemStatement: 'Masalah', taskType: 'classification', dataset: { name: 'Data' }, metrics: [{ name: 'F1', value: '0,8' }] },
  uiUx: { problem: 'Masalah' },
}

const SUB = {
  'web': 'frontend',
  'mobile': 'android',
  'data-analysis': 'exploratory',
  'business-intelligence': 'dashboard',
  'data-science': 'machine-learning',
  'ui-ux': 'research',
  'other': 'Apa saja',
} as const

function project(category: (typeof PROJECT_CATEGORIES)[number], extra: Record<string, unknown> = {}) {
  const key = projectDetailKey(category)
  return {
    title: 'Proyek',
    shortDescription: 'Deskripsi',
    category,
    subcategory: SUB[category],
    projectType: 'personal',
    status: 'COMPLETED',
    start: '2025-01-01',
    end: '2025-02-01',
    published: true,
    cover: image('cover'),
    technologies: ['vue'],
    ...(key ? { [key]: DETAILS[key] } : {}),
    ...extra,
  }
}

const messages = (data: unknown) => {
  const r = projectSchema.safeParse(data)
  return r.success ? [] : r.error.issues.map(i => `${i.path.join('.')}: ${i.message}`)
}

describe('projectSchema per bidang', () => {
  it.each(PROJECT_CATEGORIES)('bidang %s dengan field minimal lolos', (category) => {
    expect(messages(project(category))).toEqual([])
  })

  it('objek field khusus bidangnya wajib ada', () => {
    expect(messages(project('data-science', { dataScience: undefined })))
      .toEqual([expect.stringMatching(/^dataScience: field khusus bidang data-science wajib diisi/)])
  })

  it('objek milik bidang lain ditolak', () => {
    expect(messages(project('web', { uiUx: DETAILS.uiUx })))
      .toEqual([expect.stringMatching(/^uiUx: objek "uiUx" hanya untuk bidang ui-ux/)])
  })

  it('bidang lain tidak ikut mewajibkan field (other tanpa objek khusus)', () => {
    expect(messages(project('other'))).toEqual([])
  })

  it('field wajib di dalam objek bidang tetap dicek', () => {
    expect(messages(project('web', { web: { problem: 'Masalah', features: [] } })))
      .toEqual(['web.features: minimal satu item'])
  })

  it('sub-bidang harus milik bidangnya; bebas untuk other', () => {
    expect(messages(project('web', { subcategory: 'android' })))
      .toEqual([expect.stringMatching(/^subcategory: sub-bidang "android" tidak dikenal untuk bidang web/)])
    expect(messages(project('other', { subcategory: 'Ekstensi browser' }))).toEqual([])
  })

  it('tanggal selesai tidak boleh sebelum tanggal mulai; kosong = berjalan', () => {
    expect(messages(project('web', { end: '2024-12-01' })))
      .toEqual(['end: tanggal selesai tidak boleh sebelum tanggal mulai'])
    expect(messages(project('web', { end: '' }))).toEqual([])
  })

  it('kategori lama tidak lagi diterima', () => {
    expect(messages(project('web', { category: 'WEB' }))[0]).toMatch(/^category:/)
  })

  it('embed dashboard hanya dari Power BI, Tableau Public, Looker Studio (https)', () => {
    const bi = (embedUrl: string) => project('business-intelligence', {
      businessIntelligence: { ...DETAILS.businessIntelligence, embedUrl },
    })
    expect(messages(bi('https://app.powerbi.com/view?r=abc'))).toEqual([])
    expect(messages(bi('https://public.tableau.com/views/x'))).toEqual([])
    expect(messages(bi('https://lookerstudio.google.com/embed/reporting/x'))).toEqual([])
    expect(messages(bi('https://evil.example.com/embed'))[0]).toMatch(/^businessIntelligence.embedUrl: URL embed harus https/)
    expect(messages(bi('http://app.powerbi.com/view?r=abc'))[0]).toMatch(/URL embed harus https/)
  })

  it('gambar opsional kosong dari admin dianggap tidak diisi', () => {
    const web = { ...DETAILS.web, architectureDiagram: { src: '', alt: '' } }
    expect(messages(project('web', { web }))).toEqual([])
  })
})

describe('mapLegacyCategory', () => {
  it('kategori lama yang pernah dipakai → bidang baru', () => {
    expect(mapLegacyCategory('WEB')).toBe('web')
    expect(mapLegacyCategory('DESIGN')).toBe('ui-ux')
    expect(mapLegacyCategory('web')).toBe('web')
  })

  it('nilai baru diteruskan apa adanya', () => {
    expect(mapLegacyCategory('business-intelligence')).toBe('business-intelligence')
  })

  it('kategori lama yang tidak pernah dipakai dan nilai asing → undefined (Semua)', () => {
    for (const raw of ['DATA', 'ML_AI', 'MOBILE', 'OTHER', 'nonsense', '', undefined, ['web']]) {
      expect(mapLegacyCategory(raw)).toBeUndefined()
    }
  })
})

describe('helper proyek', () => {
  it('setiap bidang kecuali other punya objek field khusus', () => {
    expect(PROJECT_CATEGORIES.filter(c => c !== 'other').map(c => projectDetailKey(c)))
      .toEqual(Object.values(PROJECT_DETAIL_KEYS))
    expect(projectDetailKey('other')).toBeUndefined()
  })

  it('projectSortDate: tanggal selesai, atau tanggal mulai', () => {
    expect(projectSortDate({ start: '2025-01-01', end: '2025-03-01' })).toBe('2025-03-01')
    expect(projectSortDate({ start: '2025-01-01' })).toBe('2025-01-01')
  })

  it('projectImagePaths mengumpulkan gambar di field khusus bidang', () => {
    expect(projectImagePaths({
      cover: image('cover'),
      gallery: [image('g1')],
      businessIntelligence: { dataModelDiagram: image('model'), pages: [{ title: 'A', image: image('p1') }, { title: 'B' }] },
      uiUx: { personas: [image('persona')], stages: [{ stage: 'wireframe', images: [image('wf')] }] },
    }).map(src => src.split('/').pop())).toEqual(['cover.webp', 'g1.webp', 'model.webp', 'p1.webp', 'persona.webp', 'wf.webp'])
  })

  it('template isi: setiap bidang punya heading ID dan EN yang sama banyak', () => {
    for (const category of PROJECT_CATEGORIES) {
      const { id, en } = PROJECT_BODY_HEADINGS[category]
      expect(id.length).toBe(en.length)
    }
    expect(projectBodyTemplate('mobile', 'id')).toBe('## Ringkasan\n\n## Masalah\n\n## Fitur\n\n## Arsitektur\n\n## Tantangan\n\n## Hasil\n')
  })
})

describe('embed dashboard Business Intelligence', () => {
  it('frame-src di public/_headers sama persis dengan host embed yang diterima schema', () => {
    const headers = readFileSync(fileURLToPath(new URL('../../public/_headers', import.meta.url)), 'utf8')
    const site = headers.split(/\r?\n(?=\S)/).find(block => block.startsWith('/*'))!
    const frameSrc = /frame-src ([^;]+)/.exec(site)?.[1]?.trim().split(/\s+/)
    expect(frameSrc).toEqual(DASHBOARD_EMBED_HOSTS.map(host => `https://${host}`))
  })
})
