import { LEGACY_PROJECT_CATEGORIES, PROJECT_CATEGORIES, PROJECT_DETAIL_KEYS } from './constants.ts'
import type { ProjectCategoryValue, ProjectDetailKey } from './constants.ts'

/** Tanggal untuk urutan dan sitemap: tanggal selesai, atau tanggal mulai bila masih berjalan. */
export function projectSortDate(p: { start: string, end?: string | null }): string {
  return p.end || p.start
}

/**
 * Nilai `?category=` → bidang. Menerima nilai baru apa adanya dan kategori lama
 * yang pernah dipakai (`WEB`, `DESIGN`). Selain itu `undefined` (= "Semua").
 */
export function mapLegacyCategory(raw: unknown): ProjectCategoryValue | undefined {
  if (typeof raw !== 'string') return undefined
  if ((PROJECT_CATEGORIES as readonly string[]).includes(raw)) return raw as ProjectCategoryValue
  return (LEGACY_PROJECT_CATEGORIES as Record<string, ProjectCategoryValue>)[raw.toUpperCase()]
}

/** Nama objek field khusus untuk bidang; `undefined` untuk `other`. */
export function projectDetailKey(category: ProjectCategoryValue): ProjectDetailKey | undefined {
  return category === 'other' ? undefined : PROJECT_DETAIL_KEYS[category]
}

interface ImageRef { src: string }
type Bag = Record<string, unknown> | undefined

const one = (v: unknown): ImageRef[] => (v && typeof v === 'object' && 'src' in v ? [v as ImageRef] : [])
const many = (v: unknown): ImageRef[] => (Array.isArray(v) ? v.flatMap(one) : [])

/** Semua path gambar sebuah proyek (cover, galeri, dan gambar di field khusus bidang). */
export function projectImagePaths(p: Record<string, unknown>): string[] {
  const web = p.web as Bag
  const mobile = p.mobile as Bag
  const bi = p.businessIntelligence as Bag
  const ds = p.dataScience as Bag
  const ux = p.uiUx as Bag
  const images = [
    ...one(p.cover),
    ...many(p.gallery),
    ...one(web?.architectureDiagram),
    ...many(mobile?.screenshots),
    ...one(bi?.dataModelDiagram),
    ...(Array.isArray(bi?.pages) ? bi.pages.flatMap((page: Bag) => one(page?.image)) : []),
    ...many(ds?.resultImages),
    ...many(ux?.personas),
    ...many(ux?.userFlows),
    ...(Array.isArray(ux?.stages) ? ux.stages.flatMap((stage: Bag) => many(stage?.images)) : []),
  ]
  return images.map(i => i.src)
}
