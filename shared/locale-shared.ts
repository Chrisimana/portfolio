import type { ProjectDetailKey } from './constants.ts'

/*
 * Field proyek yang isinya SAMA di semua bahasa (Peran saya, Dataset, Nama metrik & Nilai): cukup diisi di tab ID, tab EN mengikuti
 * dan terkunci (Sveltia `i18n: duplicate`). Satu sumber untuk:
 * - public/admin/config.yml: field-field ini wajib `i18n: duplicate` (dicek check:cms);
 * - scripts/validate.ts: build gagal bila nilai di file EN berbeda dari file ID, atau
 *   jumlah/urutan item list berbeda.
 *
 * Path relatif terhadap objek field khusus bidang. `list[].field` = field di tiap item list;
 * list seperti itu juga harus punya jumlah item yang sama di ID dan EN (Sveltia memasangkan
 * item ID-EN bila list punya subfield `duplicate`). Field saudaranya (mis. Keterangan metrik,
 * Periode dataset) tetap diterjemahkan.
 */
export const LOCALE_SHARED_FIELDS: Partial<Record<ProjectDetailKey, readonly string[]>> = {
  dataAnalysis: ['dataset.name', 'dataset.source', 'dataset.url', 'dataset.size'],
  dataScience: [
    'dataset.name', 'dataset.source', 'dataset.url', 'dataset.size',
    'metrics[].name', 'metrics[].value',
  ],
}

/**
 * Field "ikut ID" di tingkat atas proyek, berlaku di SEMUA bidang (ketujuh koleksi proyek).
 * Mis. Peran saya: "Frontend Developer" sama di kedua bahasa.
 */
export const LOCALE_SHARED_PROJECT_FIELDS: readonly string[] = ['role']

/** Label admin untuk pesan error (ID). */
const FIELD_LABELS: Record<string, string> = {
  'role': 'Peran saya',
  'dataset.name': 'Dataset → Nama dataset',
  'dataset.source': 'Dataset → Sumber',
  'dataset.url': 'Dataset → Link dataset',
  'dataset.size': 'Dataset → Ukuran',
  'metrics[].name': 'Metrik evaluasi → Nama metrik',
  'metrics[].value': 'Metrik evaluasi → Nilai',
  'metrics': 'Metrik evaluasi',
}

const show = (v: unknown) => (v === undefined || v === null || v === '' ? '(kosong)' : JSON.stringify(v))
const same = (a: unknown, b: unknown) => (a ?? '') === (b ?? '')

function get(obj: unknown, key: string): unknown {
  return obj && typeof obj === 'object' ? (obj as Record<string, unknown>)[key] : undefined
}

export interface SharedFieldIssue {
  /** Path lengkap, mis. `dataScience.metrics[1].value`. */
  path: string
  /** Label admin, mis. `Metrik evaluasi → Nilai`. */
  label: string
  id: unknown
  en: unknown
  /** Pesan siap tampil (tanpa nama file). */
  message: string
}

/**
 * Bandingkan field "ikut ID" antara data proyek ID dan EN (hasil parse schema, jadi teks
 * sudah di-trim dan "" / null sudah jadi undefined). Kosong = tidak ada perbedaan.
 */
export function sharedFieldIssues(
  detailKey: ProjectDetailKey | undefined,
  idData: Record<string, unknown>,
  enData: Record<string, unknown>,
): SharedFieldIssue[] {
  const issues: SharedFieldIssue[] = []
  for (const key of LOCALE_SHARED_PROJECT_FIELDS) {
    const a = idData[key]
    const b = enData[key]
    const label = FIELD_LABELS[key] ?? key
    if (!same(a, b)) issues.push({ path: key, label, id: a, en: b, message: `${label} (${key}) harus sama dengan versi ID: ID ${show(a)}, EN ${show(b)}` })
  }

  const paths = detailKey ? LOCALE_SHARED_FIELDS[detailKey] : undefined
  if (!detailKey || !paths) return issues
  const idDetail = idData[detailKey]
  const enDetail = enData[detailKey]
  const lists = new Set<string>()

  for (const path of paths) {
    const label = FIELD_LABELS[path] ?? path
    const listMatch = /^(\w+)\[\]\.(\w+)$/.exec(path)
    if (!listMatch) {
      const [obj, key] = path.split('.') as [string, string]
      const a = get(get(idDetail, obj), key)
      const b = get(get(enDetail, obj), key)
      if (!same(a, b)) {
        issues.push({ path: `${detailKey}.${path}`, label, id: a, en: b, message: `${label} (${detailKey}.${path}) harus sama dengan versi ID: ID ${show(a)}, EN ${show(b)}` })
      }
      continue
    }
    const [, list, key] = listMatch as unknown as [string, string, string]
    const idItems = (get(idDetail, list) as unknown[] | undefined) ?? []
    const enItems = (get(enDetail, list) as unknown[] | undefined) ?? []
    if (idItems.length !== enItems.length) {
      if (!lists.has(list)) {
        lists.add(list)
        const listLabel = FIELD_LABELS[list] ?? list
        issues.push({ path: `${detailKey}.${list}`, label: listLabel, id: idItems.length, en: enItems.length, message: `${listLabel} (${detailKey}.${list}): jumlah item harus sama dengan versi ID: ID ${idItems.length}, EN ${enItems.length}` })
      }
      continue
    }
    idItems.forEach((item, i) => {
      const a = get(item, key)
      const b = get(enItems[i], key)
      if (!same(a, b)) {
        issues.push({ path: `${detailKey}.${list}[${i}].${key}`, label, id: a, en: b, message: `${label} item ke-${i + 1} (${detailKey}.${list}[${i}].${key}) harus sama dengan versi ID: ID ${show(a)}, EN ${show(b)}` })
      }
    })
  }
  return issues
}
