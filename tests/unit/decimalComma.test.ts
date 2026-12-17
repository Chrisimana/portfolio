import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import type { CmsConfig } from '../../scripts/lib/cms-config'
import {
  clearDecimalCommas,
  decimalCommaFindings,
  duplicateFieldPaths,
  hasDigitComma,
  METRIC_VALUE_PATH,
  stringsAt,
  toDecimalPoint,
} from '../../scripts/lib/decimal-comma'

const REL = 'content/id/projects/uji.md'

/** Fikstur proyek Data Science (bukan konten asli). */
const project = (values: string[], dataset: Record<string, string> = {}) => ({
  category: 'data-science',
  dataScience: {
    dataset: { name: 'Data Uji', ...dataset },
    metrics: values.map((value, i) => ({ name: ['ROC-AUC', 'Recall', 'F1'][i] ?? `M${i}`, value, description: 'Keterangan 0,5 boleh' })),
  },
})

const DS_PATHS = ['dataScience.dataset.name', 'dataScience.dataset.source', 'dataScience.dataset.size', METRIC_VALUE_PATH]
const findings = (data: Record<string, unknown>) => decimalCommaFindings(REL, data, DS_PATHS)

describe('Nilai metrik: koma desimal menggagalkan build', () => {
  it.each(['0.953', '92%', '95.3%', '82/100', '3.30 jt USD', '1000'])('lolos: "%s"', (value) => {
    expect(findings(project([value]))).toEqual([])
  })

  it.each([
    ['0,953', '0.953'],
    ['95,3%', '95.3%'],
    ['3,30 jt USD', '3.30 jt USD'],
    ['32,580', '32.580'],
  ])('gagal: "%s" → contoh perbaikan "%s"', (value, fixed) => {
    expect(findings(project([value]))).toEqual([
      { level: 'error', message: `${REL}: Metrik "ROC-AUC" bernilai "${value}". Pakai titik desimal: "${fixed}".` },
    ])
  })

  it('menyebut nama metrik yang tepat untuk item berikutnya; Keterangan (diterjemahkan) tidak dicek', () => {
    expect(findings(project(['0.953', '0,87'])).map(f => f.message)).toEqual([
      `${REL}: Metrik "Recall" bernilai "0,87". Pakai titik desimal: "0.87".`,
    ])
  })
})

describe('field duplicate lain: hanya peringatan untuk koma yang jelas desimal', () => {
  it('koma desimal jelas → peringatan dengan contoh perbaikan', () => {
    expect(findings(project(['0.9'], { size: '1,5 GB, 0,25 juta baris' }))).toEqual([{
      level: 'warning',
      message: `${REL}: dataScience.dataset.size bernilai "1,5 GB, 0,25 juta baris" dengan koma desimal; field ini sama di versi ID dan EN, jadi pakai titik desimal: "1.5 GB, 0.25 juta baris".`,
    }])
  })

  it('pemisah ribuan (koma + tepat 3 digit) dan koma pemisah teks tidak diperingatkan', () => {
    expect(findings(project(['0.9'], { size: '32,580 rows', source: 'Kaggle, BPS' }))).toEqual([])
  })

  it('clearDecimalCommas / toDecimalPoint(onlyClear)', () => {
    expect(clearDecimalCommas('0,953')).toEqual(['0,953'])
    expect(clearDecimalCommas('95,3%')).toEqual(['95,3'])
    expect(clearDecimalCommas('3,30 / 4,00')).toEqual(['3,30', '4,00'])
    expect(clearDecimalCommas('1,23456')).toEqual(['1,23456'])
    expect(clearDecimalCommas('32,580 rows')).toEqual([])
    expect(clearDecimalCommas('Kaggle, BPS')).toEqual([])
    expect(toDecimalPoint('32,580 rows, 0,5 GB', true)).toBe('32,580 rows, 0.5 GB')
    expect(toDecimalPoint('32,580')).toBe('32.580')
    expect(hasDigitComma('Kaggle, 2024')).toBe(false)
  })
})

describe('daftar field duplicate dari config.yml', () => {
  it('membaca i18n: duplicate langsung dan warisan dari induk, termasuk list nilai tunggal', () => {
    const config: CmsConfig = {
      collections: [
        {
          name: 'uji',
          i18n: true,
          folder: 'content/{{locale}}/uji',
          fields: [
            { name: 'title', widget: 'string', i18n: true },
            { name: 'start', widget: 'datetime', i18n: 'duplicate' },
            { name: 'tags', widget: 'list', i18n: 'duplicate', field: { name: 'tag', widget: 'string' } },
            {
              name: 'metrics',
              widget: 'list',
              i18n: true,
              fields: [
                { name: 'value', widget: 'string', i18n: 'duplicate' },
                { name: 'description', widget: 'string', i18n: true },
              ],
            },
            { name: 'links', widget: 'object', i18n: 'duplicate', fields: [{ name: 'demo', widget: 'string' }] },
          ],
        },
        { name: 'tanpa-terjemahan', folder: 'content/x', fields: [{ name: 'a', widget: 'string', i18n: 'duplicate' }] },
      ],
    }
    expect(duplicateFieldPaths(config)).toEqual(new Map([['uji', ['start', 'tags[]', 'metrics[].value', 'links.demo']]]))
  })

  it('config.yml asli: Nilai metrik dan field Dataset duplicate, Keterangan tidak', () => {
    const raw = readFileSync(fileURLToPath(new URL('../../public/admin/config.yml', import.meta.url)), 'utf8')
    const paths = duplicateFieldPaths(parse(raw) as CmsConfig)
    const ds = paths.get('projects-data-science')!
    expect(ds).toEqual(expect.arrayContaining([METRIC_VALUE_PATH, 'dataScience.metrics[].name', 'dataScience.dataset.size']))
    expect(ds).not.toContain('dataScience.metrics[].description')
    expect(paths.get('projects-data-analysis')).toContain('dataAnalysis.dataset.size')
    expect(paths.get('projects-data-analysis')).not.toContain('dataAnalysis.dataset.period')
  })

  it('stringsAt mengambil nilai per item list beserta indeksnya', () => {
    expect(stringsAt({ a: { b: [{ c: 'x' }, { c: 1 }, { c: 'z' }] }, t: ['p', 'q'] }, 'a.b[].c'))
      .toEqual([{ path: 'a.b[0].c', value: 'x' }, { path: 'a.b[2].c', value: 'z' }])
    expect(stringsAt({ t: ['p', 'q'] }, 't[]')).toEqual([{ path: 't[0]', value: 'p' }, { path: 't[1]', value: 'q' }])
  })
})
