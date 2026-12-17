import { describe, expect, it } from 'vitest'
import { projectSchema } from '~~/shared/content-schema'
import { LOCALE_SHARED_FIELDS, LOCALE_SHARED_PROJECT_FIELDS, sharedFieldIssues } from '~~/shared/locale-shared'

/** Fikstur proyek Data Science (bukan konten asli). */
const dsProject = (over: { dataset?: Record<string, unknown>, metrics?: Array<Record<string, unknown>> } = {}) => ({
  dataScience: {
    problemStatement: 'Masalah',
    taskType: 'classification',
    dataset: { name: 'Credit Risk', source: 'Kaggle', url: 'https://kaggle.com/x', size: '32.580 baris', period: '2020–2023', ...over.dataset },
    metrics: over.metrics ?? [
      { name: 'ROC-AUC', value: '0,93', description: 'Pemisahan kelas' },
      { name: 'Recall', value: '78%', description: 'Gagal bayar tertangkap' },
    ],
  },
})

const messages = (id: Record<string, unknown>, en: Record<string, unknown>, key: 'dataScience' | 'dataAnalysis' | 'web' = 'dataScience') =>
  sharedFieldIssues(key, id, en).map(i => i.message)

describe('LOCALE_SHARED_FIELDS', () => {
  it('Dataset (Nama, Sumber, Link, Ukuran) di Analisis Data dan Data Science; Nama metrik & Nilai di Data Science', () => {
    const dataset = ['dataset.name', 'dataset.source', 'dataset.url', 'dataset.size']
    expect(LOCALE_SHARED_FIELDS.dataAnalysis).toEqual(dataset)
    expect(LOCALE_SHARED_FIELDS.dataScience).toEqual([...dataset, 'metrics[].name', 'metrics[].value'])
  })

  it('Peran saya ikut ID di semua bidang', () => {
    expect(LOCALE_SHARED_PROJECT_FIELDS).toEqual(['role'])
  })

  it('Keterangan metrik dan Periode dataset tetap diterjemahkan (tidak ikut ID)', () => {
    const all = Object.values(LOCALE_SHARED_FIELDS).flat()
    expect(all).not.toContain('metrics[].description')
    expect(all).not.toContain('dataset.period')
  })
})

describe('sharedFieldIssues', () => {
  it('nilai sama: tidak ada masalah, walau Keterangan dan Periode berbeda (diterjemahkan)', () => {
    const en = dsProject({
      dataset: { period: '2020–2023 (EN)' },
      metrics: [
        { name: 'ROC-AUC', value: '0,93', description: 'Class separation' },
        { name: 'Recall', value: '78%', description: 'Defaults caught' },
      ],
    })
    expect(messages(dsProject(), en)).toEqual([])
  })

  it('field Dataset berbeda: path dan nilai ID/EN disebut', () => {
    const en = dsProject({ dataset: { size: '32,580 rows', source: undefined } })
    expect(messages(dsProject(), en)).toEqual([
      'Dataset → Sumber (dataScience.dataset.source) harus sama dengan versi ID: ID "Kaggle", EN (kosong)',
      'Dataset → Ukuran (dataScience.dataset.size) harus sama dengan versi ID: ID "32.580 baris", EN "32,580 rows"',
    ])
  })

  it('Nama metrik atau Nilai berbeda di item tertentu', () => {
    const en = dsProject({
      metrics: [
        { name: 'ROC-AUC', value: '0.93', description: 'x' },
        { name: 'Sensitivity', value: '78%', description: 'y' },
      ],
    })
    expect(messages(dsProject(), en)).toEqual([
      'Metrik evaluasi → Nama metrik item ke-2 (dataScience.metrics[1].name) harus sama dengan versi ID: ID "Recall", EN "Sensitivity"',
      'Metrik evaluasi → Nilai item ke-1 (dataScience.metrics[0].value) harus sama dengan versi ID: ID "0,93", EN "0.93"',
    ])
  })

  it('jumlah item Metrik evaluasi berbeda: satu pesan jumlah, tanpa membandingkan per item', () => {
    const en = dsProject({ metrics: [{ name: 'ROC-AUC', value: '0,93' }] })
    expect(messages(dsProject(), en)).toEqual([
      'Metrik evaluasi (dataScience.metrics): jumlah item harus sama dengan versi ID: ID 2, EN 1',
    ])
  })

  it('urutan metrik berbeda terdeteksi (item dipasangkan per posisi)', () => {
    const [a, b] = dsProject().dataScience.metrics
    expect(messages(dsProject(), dsProject({ metrics: [b!, a!] }))).toHaveLength(4)
  })

  it('kosong vs tidak ada dianggap sama; data hasil parse schema ("" → tidak diisi)', () => {
    const base = { title: 'P', shortDescription: 'D', category: 'data-science', subcategory: 'machine-learning', projectType: 'personal', status: 'COMPLETED', start: '2025-01-01', end: '2025-02-01', published: true, cover: { src: '/c.webp', alt: 'c' }, technologies: ['x'] }
    const id = projectSchema.parse({ ...base, ...dsProject({ dataset: { url: '' } }) })
    const en = projectSchema.parse({ ...base, ...dsProject({ dataset: { url: undefined } }) })
    expect(sharedFieldIssues('dataScience', id, en)).toEqual([])
  })

  it.each(['web', 'dataScience', undefined] as const)('Peran saya berbeda terdeteksi di bidang mana pun (%s)', (key) => {
    const id = { role: 'Frontend Developer & UI/UX Designer', ...dsProject() }
    const en = { role: 'Front-End Developer', ...dsProject() }
    expect(sharedFieldIssues(key, id, en).map(i => i.message)).toEqual([
      'Peran saya (role) harus sama dengan versi ID: ID "Frontend Developer & UI/UX Designer", EN "Front-End Developer"',
    ])
    expect(sharedFieldIssues(key, id, { ...en, role: id.role })).toEqual([])
    // Kosong di kedua bahasa = sama; terisi hanya di ID = berbeda.
    expect(sharedFieldIssues(key, {}, {})).toEqual([])
    expect(sharedFieldIssues(key, { role: 'Data Analyst' }, {}).map(i => i.path)).toEqual(['role'])
  })

  it('Analisis Data hanya membandingkan Dataset; bidang tanpa aturan tidak dicek', () => {
    const id = { dataAnalysis: { dataset: { name: 'Bike Sharing', size: '731 baris' } } }
    const en = { dataAnalysis: { dataset: { name: 'Bike Sharing', size: '731 rows' } } }
    expect(messages(id, en, 'dataAnalysis')).toEqual([
      'Dataset → Ukuran (dataAnalysis.dataset.size) harus sama dengan versi ID: ID "731 baris", EN "731 rows"',
    ])
    expect(messages({ web: { problem: 'A' } }, { web: { problem: 'B' } }, 'web')).toEqual([])
    expect(sharedFieldIssues(undefined, {}, {})).toEqual([])
  })
})
