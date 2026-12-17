import type { CmsCollection, CmsConfig, CmsField } from './cms-config.ts'

/*
 * Koma desimal di field yang tab EN-nya mengikuti ID (`i18n: duplicate`). Nilainya tampil
 * sama di /id dan /en, jadi "0,953" terlihat janggal di versi Inggris. Titik desimal
 * ("0.953", "95.3%") terbaca benar di kedua bahasa.
 *
 * - Nilai Metrik evaluasi: SETIAP pola angka-koma-angka menggagalkan build.
 * - Field duplicate lain: hanya peringatan, dan hanya untuk koma yang jelas desimal, supaya
 *   pemisah ribuan seperti "32,580" tidak menggagalkan build.
 */

/** Path field Nilai metrik (relatif terhadap data proyek). */
export const METRIC_VALUE_PATH = 'dataScience.metrics[].value'

const DIGIT_COMMA_DIGIT = /(\d+),(\d+)/g

/**
 * Koma yang jelas desimal: angka depan 0 ("0,953"), diikuti "%" ("95,3%"), atau diikuti
 * 1–2 digit ("3,30") atau lebih dari 3 digit ("1,2345"). Koma + tepat 3 digit dengan angka
 * depan bukan nol ("32,580") dianggap mungkin pemisah ribuan: ragu, bukan desimal.
 */
function isClearDecimal(intPart: string, fraction: string, next: string | undefined): boolean {
  return intPart === '0' || next === '%' || fraction.length <= 2 || fraction.length > 3
}

/** Koma desimal yang jelas di `value` (mis. ["0,953"]); kosong bila tidak ada. */
export function clearDecimalCommas(value: string): string[] {
  return [...value.matchAll(DIGIT_COMMA_DIGIT)]
    .filter(m => isClearDecimal(m[1]!, m[2]!, value[m.index + m[0].length]))
    .map(m => m[0])
}

/** Ada pola angka-koma-angka (dipakai untuk Nilai metrik: selalu error). */
export function hasDigitComma(value: string): boolean {
  return /\d,\d/.test(value)
}

/**
 * Contoh perbaikan: koma di antara angka jadi titik. `onlyClear` = hanya koma yang jelas
 * desimal (field duplicate lain); tanpa itu semua angka-koma-angka (Nilai metrik).
 */
export function toDecimalPoint(value: string, onlyClear = false): string {
  return value.replace(DIGIT_COMMA_DIGIT, (whole, a: string, b: string, offset: number) =>
    !onlyClear || isClearDecimal(a, b, value[offset + whole.length]) ? `${a}.${b}` : whole,
  )
}

/* ---------- Field duplicate dari config.yml ---------- */

/**
 * Path field teks/angka yang `i18n: duplicate` (langsung atau mewarisi dari induknya),
 * per koleksi berterjemahan. Kunci: nama koleksi (`projects-data-science`) atau
 * `koleksi.file` (`settings.profile`). Path memakai `list[]` untuk item list, dan
 * `list[]` saja bila item list berupa nilai tunggal (mis. `tags[]`).
 */
export function duplicateFieldPaths(config: CmsConfig): Map<string, string[]> {
  const result = new Map<string, string[]>()
  const walk = (fields: CmsField[] | undefined, prefix: string, inherited: boolean, out: string[]) => {
    for (const field of fields ?? []) {
      const duplicate = inherited || field.i18n === 'duplicate'
      const path = prefix + field.name + (field.widget === 'list' ? '[]' : '')
      if (field.fields?.length) walk(field.fields, `${path}.`, duplicate, out)
      else if (field.field) {
        const item = field.field
        if (item.fields?.length) walk(item.fields, `${path}.`, duplicate || item.i18n === 'duplicate', out)
        else if (duplicate || item.i18n === 'duplicate') out.push(path)
      }
      else if (duplicate) out.push(path)
    }
  }
  const add = (key: string, entry: CmsCollection) => {
    const out: string[] = []
    walk(entry.fields, '', false, out)
    result.set(key, out)
  }
  for (const collection of config.collections ?? []) {
    if (collection.i18n !== true) continue
    if (collection.files) {
      for (const file of collection.files) if (file.i18n !== false) add(`${collection.name}.${file.name}`, file)
    }
    else add(collection.name, collection)
  }
  return result
}

/** Nilai teks di `data` pada `path` (`a.b[].c`), beserta path lengkapnya (`a.b[1].c`). */
export function stringsAt(data: unknown, path: string): Array<{ path: string, value: string }> {
  const out: Array<{ path: string, value: string }> = []
  const parts = path.split('.')
  const go = (node: unknown, i: number, trail: string) => {
    if (node === null || node === undefined) return
    if (i === parts.length) {
      if (typeof node === 'string') out.push({ path: trail, value: node })
      return
    }
    const part = parts[i]!
    const key = part.replace('[]', '')
    const next = (node as Record<string, unknown>)[key]
    const here = trail ? `${trail}.${key}` : key
    if (part.endsWith('[]')) {
      if (!Array.isArray(next)) return
      next.forEach((item, j) => go(item, i + 1, `${here}[${j}]`))
    }
    else go(next, i + 1, here)
  }
  go(data, 0, '')
  return out
}

export interface DecimalCommaFinding {
  level: 'error' | 'warning'
  message: string
}

/**
 * Periksa satu entri. `paths` = field duplicate koleksinya (dari duplicateFieldPaths),
 * `rel` = path file untuk pesan. Nilai metrik → error; field duplicate lain → peringatan.
 */
export function decimalCommaFindings(rel: string, data: Record<string, unknown>, paths: readonly string[]): DecimalCommaFinding[] {
  const findings: DecimalCommaFinding[] = []
  for (const path of paths) {
    for (const { path: full, value } of stringsAt(data, path)) {
      if (path === METRIC_VALUE_PATH) {
        if (!hasDigitComma(value)) continue
        const index = Number(/\[(\d+)\]/.exec(full)?.[1] ?? 0)
        const metrics = (data.dataScience as { metrics?: Array<{ name?: string }> } | undefined)?.metrics
        const name = metrics?.[index]?.name ?? `ke-${index + 1}`
        findings.push({ level: 'error', message: `${rel}: Metrik "${name}" bernilai "${value}". Pakai titik desimal: "${toDecimalPoint(value)}".` })
        continue
      }
      if (!clearDecimalCommas(value).length) continue
      findings.push({
        level: 'warning',
        message: `${rel}: ${full} bernilai "${value}" dengan koma desimal; field ini sama di versi ID dan EN, jadi pakai titik desimal: "${toDecimalPoint(value, true)}".`,
      })
    }
  }
  return findings
}
