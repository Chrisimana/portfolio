import { z } from 'zod'
import {
  achievementSchema,
  blogSchema,
  educationSchema,
  experienceSchema,
  profileSchema,
  projectSchema,
  siteSchema,
  technologySchema,
} from '../../shared/content-schema.ts'
import {
  LIMITS,
  PROJECT_CATEGORIES,
  PROJECT_DETAIL_KEYS,
  PROJECT_LINKS,
  PROJECT_SUBCATEGORIES,
  SOCIAL_PLATFORMS,
  socialAdminLabel,
  type ProjectCategoryValue,
} from '../../shared/constants.ts'
import { LOCALE_SHARED_FIELDS, LOCALE_SHARED_PROJECT_FIELDS } from '../../shared/locale-shared.ts'
import { projectDetailKey } from '../../shared/project.ts'
import { projectBodyTemplate } from '../../shared/project-templates.ts'

/*
 * Mencocokkan public/admin/config.yml (Sveltia CMS) dengan schema zod.
 * Yang dicek, per field dan rekursif ke object/list:
 * - setiap field schema punya field form, dan sebaliknya (kecuali `body` = isi markdown);
 * - wajib/opsional: form tidak boleh opsional bila schema mewajibkan, dan tidak
 *   boleh mewajibkan bila schema opsional (kecuali schema punya nilai default);
 * - pilihan `select` sama persis dengan enum;
 * - jenis widget cocok (teks / boolean / angka / object / daftar);
 * - `maxlength` teks dan `min`/`max` daftar sama dengan batas schema;
 * - di koleksi berterjemahan, setiap field menyatakan `i18n` (true / duplicate),
 *   supaya file bahasa Inggris tetap memuat field wajib;
 * - media_folder per koleksi ada di bawah public/uploads/;
 * - field "ikut ID" proyek (Peran saya; LOCALE_SHARED_FIELDS: Dataset, Nama metrik, Nilai) memakai
 *   `i18n: duplicate`, dan induk object/list-nya `i18n: true` agar saudaranya tetap diterjemahkan;
 * - `sortable_fields`, `view_filters`, dan `view_groups` hanya merujuk field yang ada di form
 *   (mis. field `order` Teknologi yang sudah dihapus); Teknologi default urut `name`.
 *
 * Proyek punya satu koleksi per bidang (`projects-web`, `projects-mobile`, ...).
 * Masing-masing dicek terhadap projectSchema yang "dikunci" ke bidangnya: hanya
 * objek field khusus bidang itu (wajib), sub-bidang = pilihan bidang itu, link =
 * link bidang itu + `other`. Ditambah: `category` tersembunyi dengan default =
 * bidang, `filter` = bidang, folder sama, dan default isi = template heading.
 */

export interface CmsField {
  name: string
  label?: string
  widget?: string
  required?: boolean
  i18n?: boolean | 'translate' | 'duplicate' | 'none'
  multiple?: boolean
  options?: Array<string | { label: string, value: string }>
  fields?: CmsField[]
  field?: CmsField
  maxlength?: number
  min?: number
  max?: number
  default?: unknown
  hint?: string
}

export interface CmsCollection {
  name: string
  folder?: string
  filter?: { field?: string, value?: unknown }
  i18n?: boolean
  media_folder?: string
  public_folder?: string
  fields?: CmsField[]
  files?: Array<CmsCollection & { file: string }>
  sortable_fields?: string[] | { fields?: string[], default?: { field?: string, direction?: string } }
  view_filters?: Array<{ field?: string }>
  view_groups?: Array<{ field?: string }>
}

export interface CmsConfig {
  /** Opsi slug global Sveltia; berlaku untuk semua koleksi folder. */
  slug?: { maxlength?: number, trim?: boolean, [key: string]: unknown }
  media_folder?: string
  public_folder?: string
  collections?: CmsCollection[]
}

/**
 * Opsi Platform media sosial harus sama persis dengan SOCIAL_PLATFORMS: nilai, label
 * ("Grup · Merek"), dan urutan. Hint wajib menjelaskan aturan "Lainnya" karena admin
 * tidak bisa mewajibkan field secara bersyarat.
 */
function checkSocialPlatforms(errors: string[], fields: CmsField[]): void {
  const socials = fields.find(f => f.name === 'socials')
  const platform = socials?.fields?.find(f => f.name === 'platform')
  const label = socials?.fields?.find(f => f.name === 'label')
  if (!platform) return
  const actual = (platform.options ?? []).map(o => (typeof o === 'string' ? `${o} · ${o}` : `${o.value} · ${o.label}`))
  const expected = SOCIAL_PLATFORMS.map(p => `${p.value} · ${socialAdminLabel(p)}`)
  actual.forEach((option, i) => {
    if (option !== expected[i]) errors.push(`site.socials.platform: opsi ke-${i + 1} "${option}", seharusnya "${expected[i] ?? '(tidak ada)'}" (urutan & label mengikuti SOCIAL_PLATFORMS)`)
  })
  if (expected.length > actual.length) {
    errors.push(`site.socials.platform: opsi kurang: ${expected.slice(actual.length).join(', ')}`)
  }
  if (label && !/lainnya/i.test(label.hint ?? '')) {
    errors.push('site.socials.label: hint harus menyebut bahwa Teks tampilan wajib diisi bila Platform = Lainnya')
  }
}

/**
 * Pengurutan, filter, dan pengelompokan daftar entri di admin hanya boleh memakai field form.
 * Field yang tidak ada (mis. `order` setelah dihapus) membuat daftar admin tidak bisa diurutkan.
 */
function checkListViews(errors: string[], collection: CmsCollection): void {
  const names = new Set((collection.fields ?? []).map(f => f.name))
  const sortable = collection.sortable_fields
  const sortFields = Array.isArray(sortable) ? sortable : (sortable?.fields ?? [])
  const sortDefault = Array.isArray(sortable) ? undefined : sortable?.default?.field
  const refs: Array<[string, string | undefined]> = [
    ...sortFields.map(f => ['sortable_fields', f] as [string, string]),
    ['sortable_fields.default', sortDefault],
    ...(collection.view_filters ?? []).map(v => ['view_filters', v.field] as [string, string | undefined]),
    ...(collection.view_groups ?? []).map(v => ['view_groups', v.field] as [string, string | undefined]),
  ]
  for (const [option, ref] of refs) {
    if (ref !== undefined && !names.has(ref.split('.')[0]!)) {
      errors.push(`${collection.name}.${option}: field "${ref}" tidak ada di form`)
    }
  }
  if (collection.name === 'technologies' && sortDefault !== 'name') {
    errors.push(`technologies.sortable_fields.default: harus "name" (situs selalu mengurutkan teknologi abjad), di form "${sortDefault ?? '(tidak ada)'}"`)
  }
}

/** Koleksi CMS (atau `koleksi.file`) → schema zod yang harus dipatuhi. */
export const CMS_SCHEMAS: Record<string, z.ZodTypeAny> = {
  'settings.site': siteSchema,
  'settings.profile': profileSchema,
  'technologies': technologySchema,
  'experience': experienceSchema,
  'education': educationSchema,
  'achievements': achievementSchema,
  'blog': blogSchema,
}

/** Nama koleksi admin per bidang proyek, mis. `projects-data-science`. */
export const projectCollectionName = (category: ProjectCategoryValue) => `projects-${category}`

export const PROJECT_COLLECTIONS: Record<string, ProjectCategoryValue> = Object.fromEntries(
  PROJECT_CATEGORIES.map(category => [projectCollectionName(category), category]),
)
for (const name of Object.keys(PROJECT_COLLECTIONS)) CMS_SCHEMAS[name] = projectSchema

const PROJECT_FOLDER = 'content/{{locale}}/projects'

/** Field yang memang hanya ada di salah satu sisi. */
const CMS_ONLY = new Set(['body'])
/** `placeholder`: penanda internal proyek contoh, tidak untuk diisi lewat admin. */
const SCHEMA_ONLY: Record<string, string[]> = Object.fromEntries(
  Object.keys(PROJECT_COLLECTIONS).map(name => [name, ['placeholder']]),
)

type Kind = 'string' | 'boolean' | 'number' | 'object' | 'array' | 'unknown'

interface Inspected {
  kind: Kind
  /** Schema menerima nilai tidak ada (undefined). */
  optional: boolean
  hasDefault: boolean
  enumValues?: string[]
  maxLength?: number
  minItems?: number
  maxItems?: number
  shape?: Record<string, z.ZodTypeAny>
  element?: z.ZodTypeAny
}

function inspect(schema: z.ZodTypeAny): Inspected {
  const optional = schema.safeParse(undefined).success
  let hasDefault = false
  let s: z.ZodTypeAny = schema
  // Buka pembungkus: preprocess/refine, optional, nullable, default.
  for (;;) {
    if (s instanceof z.ZodEffects) s = s.innerType()
    else if (s instanceof z.ZodOptional || s instanceof z.ZodNullable) s = s.unwrap()
    else if (s instanceof z.ZodDefault) {
      hasDefault = true
      s = s.removeDefault()
    }
    else break
  }

  const base = { optional, hasDefault }
  if (s instanceof z.ZodString) {
    const max = s._def.checks.find(c => c.kind === 'max') as { value: number } | undefined
    return { ...base, kind: 'string', maxLength: max?.value }
  }
  if (s instanceof z.ZodEnum) return { ...base, kind: 'string', enumValues: [...s.options] }
  if (s instanceof z.ZodUnion) {
    const allStrings = (s.options as z.ZodTypeAny[]).every(o => inspect(o).kind === 'string')
    return { ...base, kind: allStrings ? 'string' : 'unknown' }
  }
  if (s instanceof z.ZodBoolean) return { ...base, kind: 'boolean' }
  if (s instanceof z.ZodNumber) return { ...base, kind: 'number' }
  if (s instanceof z.ZodObject) return { ...base, kind: 'object', shape: s.shape }
  if (s instanceof z.ZodArray) {
    return {
      ...base,
      kind: 'array',
      element: s.element,
      minItems: s._def.minLength?.value,
      maxItems: s._def.maxLength?.value,
    }
  }
  return { ...base, kind: 'unknown' }
}

const STRING_WIDGETS = new Set(['string', 'text', 'markdown', 'image', 'file', 'datetime', 'select', 'relation', 'color'])

function fieldKind(field: CmsField): Kind {
  const widget = field.widget ?? 'string'
  if ((widget === 'select' || widget === 'relation') && field.multiple) return 'array'
  if (widget === 'list') return 'array'
  if (widget === 'object') return 'object'
  if (widget === 'boolean') return 'boolean'
  if (widget === 'number') return 'number'
  if (STRING_WIDGETS.has(widget)) return 'string'
  return 'unknown'
}

const optionValues = (field: CmsField) =>
  (field.options ?? []).map(o => (typeof o === 'string' ? o : o.value))

const sameSet = (a: string[], b: string[]) =>
  a.length === b.length && a.every(v => b.includes(v))

interface Ctx {
  errors: string[]
  /** Koleksi berterjemahan: setiap field wajib menyatakan `i18n`. */
  translated: boolean
}

function checkField(ctx: Ctx, where: string, field: CmsField, schema: z.ZodTypeAny, requireI18n: boolean) {
  const info = inspect(schema)
  const kind = fieldKind(field)
  const required = field.required !== false
  const err = (msg: string) => ctx.errors.push(`${where}: ${msg}`)

  // `{ hint: a, b }` tanpa tanda kutip memecah teks menjadi kunci baru "b".
  for (const key of Object.keys(field)) {
    if (!/^[a-z_][a-z0-9_]*$/i.test(key)) err(`kunci aneh "${key}": beri tanda kutip pada teks yang memuat koma`)
  }

  if (requireI18n && field.i18n === undefined) {
    err('tambahkan `i18n: true` (diterjemahkan) atau `i18n: duplicate` (sama di semua bahasa)')
  }

  if (kind !== info.kind && info.kind !== 'unknown') {
    err(`widget "${field.widget ?? 'string'}" menghasilkan ${kind}, padahal schema mengharapkan ${info.kind}`)
    return
  }

  // Boolean selalu tertulis oleh form (true/false), jadi aturan wajib tidak relevan.
  if (kind !== 'boolean') {
    if (!required && !info.optional) {
      err('schema mewajibkan field ini, tetapi di form `required: false`')
    }
    if (required && info.optional && !info.hasDefault) {
      err('schema menganggap field ini opsional, tetapi di form wajib (tambahkan `required: false`)')
    }
  }

  if (info.enumValues) {
    const values = optionValues(field)
    if (!sameSet(values, info.enumValues)) {
      err(`pilihan [${values.join(', ')}] tidak sama dengan enum schema [${info.enumValues.join(', ')}]`)
    }
  }

  if (kind === 'string' && info.maxLength !== undefined && field.maxlength !== info.maxLength) {
    err(`maxlength di form ${field.maxlength ?? '(tidak ada)'}, schema membatasi ${info.maxLength} karakter`)
  }

  if (kind === 'object' && info.shape) {
    const childI18n = ctx.translated && field.i18n === true
    checkFields(ctx, where, field.fields ?? [], info.shape, childI18n, [])
  }

  if (kind === 'array' && info.element) {
    if (info.maxItems !== undefined && field.max !== info.maxItems) {
      err(`max di form ${field.max ?? '(tidak ada)'}, schema membatasi ${info.maxItems} item`)
    }
    if (info.minItems !== undefined && (field.min ?? 0) !== info.minItems) {
      err(`min di form ${field.min ?? '(tidak ada)'}, schema mewajibkan minimal ${info.minItems} item`)
    }

    const element = inspect(info.element)
    const widget = field.widget ?? 'string'
    if (widget === 'select') {
      if (element.enumValues && !sameSet(optionValues(field), element.enumValues)) {
        err(`pilihan [${optionValues(field).join(', ')}] tidak sama dengan enum schema [${element.enumValues.join(', ')}]`)
      }
    }
    else if (widget === 'list') {
      const childI18n = ctx.translated && field.i18n === true
      if (element.kind === 'object' && element.shape) {
        if (!field.fields) err('daftar berisi object: pakai `fields`, bukan `field`')
        else checkFields(ctx, where, field.fields, element.shape, childI18n, [])
      }
      else if (field.field) {
        // Sveltia TIDAK mewariskan i18n ke subfield `field`: tanpa i18n sendiri, item dan
        // tombol Add terkunci di kolom bahasa kedua. Subfield harus menyatakan i18n yang sama.
        if (ctx.translated && (field.i18n === true || field.i18n === 'translate' || field.i18n === 'duplicate')) {
          const want = field.i18n === 'duplicate' ? 'duplicate' : 'true'
          const got = field.field.i18n === 'translate' ? 'true' : String(field.field.i18n)
          if (got !== want) {
            err(`subfield \`field\` harus \`i18n: ${want}\` seperti induknya; tanpa itu Sveltia mengunci kolom English`)
          }
        }
        checkField(ctx, `${where}[]`, field.field, info.element, false)
      }
      else if (field.fields) {
        err('daftar berisi nilai tunggal: pakai `field`, bukan `fields`')
      }
    }
  }
}

function checkFields(
  ctx: Ctx,
  where: string,
  fields: CmsField[],
  shape: Record<string, z.ZodTypeAny>,
  requireI18n: boolean,
  schemaOnly: string[],
  fixed: Record<string, string> = {},
) {
  const names = new Set<string>()
  for (const field of fields) {
    names.add(field.name)
    const path = `${where}.${field.name}`
    if (field.name in fixed) {
      // Nilai yang ditentukan koleksi (mis. `category` di koleksi per bidang).
      if (field.widget !== 'hidden') ctx.errors.push(`${path}: harus \`widget: hidden\` (nilainya ditentukan koleksi)`)
      if (field.default !== fixed[field.name]) ctx.errors.push(`${path}: default harus "${fixed[field.name]}", di form "${String(field.default)}"`)
      if (requireI18n && field.i18n === undefined) ctx.errors.push(`${path}: tambahkan \`i18n: duplicate\``)
      continue
    }
    const schema = shape[field.name]
    if (!schema) {
      if (!CMS_ONLY.has(field.name)) ctx.errors.push(`${path}: field ada di form tetapi tidak dikenal schema zod`)
      continue
    }
    checkField(ctx, path, field, schema, requireI18n)
  }
  for (const key of [...Object.keys(shape), ...Object.keys(fixed)]) {
    if (!names.has(key) && !schemaOnly.includes(key)) {
      ctx.errors.push(`${where}.${key}: field ada di schema zod tetapi tidak ada di form admin`)
    }
  }
}

/**
 * projectSchema yang dikunci ke satu bidang. `category` dikeluarkan (dicek
 * sebagai nilai tetap), objek bidang lain dibuang, objek bidang ini wajib.
 */
export function projectShapeFor(category: ProjectCategoryValue): Record<string, z.ZodTypeAny> {
  const own = category === 'other' ? undefined : PROJECT_DETAIL_KEYS[category]
  const detailKeys: string[] = Object.values(PROJECT_DETAIL_KEYS)
  const shape = Object.fromEntries(
    Object.entries(shapeOf(projectSchema)).filter(([key]) => key !== 'category' && (key === own || !detailKeys.includes(key))),
  )
  if (own) shape[own] = (shape[own] as z.ZodOptional<z.ZodTypeAny>).unwrap()
  if (category !== 'other') {
    shape.subcategory = z.enum(PROJECT_SUBCATEGORIES[category] as unknown as [string, ...string[]])
  }
  const links = inspect(shape.links!).shape!
  const allowed = [...PROJECT_LINKS[category], 'other']
  shape.links = z.object(Object.fromEntries(allowed.map(key => [key, links[key]!]))).partial().optional()
  return shape
}

function checkProjectCollection(errors: string[], key: string, category: ProjectCategoryValue, collection: CmsCollection) {
  if (collection.folder !== PROJECT_FOLDER) {
    errors.push(`${key}: folder harus "${PROJECT_FOLDER}" (semua koleksi proyek berbagi folder)`)
  }
  if (collection.filter?.field !== 'category' || collection.filter.value !== category) {
    errors.push(`${key}: tambahkan \`filter: { field: category, value: ${category} }\``)
  }
  const body = collection.fields?.find(f => f.name === 'body')
  const expected = projectBodyTemplate(category, 'id')
  if (!body) errors.push(`${key}.body: field isi markdown tidak ada`)
  else if (typeof body.default !== 'string' || body.default.trimEnd() !== expected.trimEnd()) {
    errors.push(`${key}.body: default harus template heading dari shared/project-templates.ts:\n${expected}`)
  }
}

/**
 * Field "ikut ID" (shared/locale-shared.ts) harus `i18n: duplicate` di form: tab EN terkunci
 * dan otomatis menyalin nilai ID. Induknya (objek Dataset, list Metrik) harus `i18n: true`:
 * `duplicate` di induk ikut mengunci Keterangan/Periode, `false` menyembunyikannya di EN.
 * Di list `i18n: true`, subfield `duplicate` membuat item ID-EN berpasangan (jumlah & urutan
 * sama; tambah/hapus/urutkan hanya di tab ID).
 */
function checkLocaleShared(errors: string[], key: string, category: ProjectCategoryValue, collection: CmsCollection) {
  // Field tingkat atas (mis. Peran saya) di semua koleksi proyek.
  for (const name of LOCALE_SHARED_PROJECT_FIELDS) {
    const top = collection.fields?.find(f => f.name === name)
    if (!top) errors.push(`${key}.${name}: field tidak ada di form`)
    else if (top.i18n !== 'duplicate') {
      errors.push(`${key}.${name}: harus \`i18n: duplicate\` (cukup diisi di tab ID, tab EN mengikuti), di form ${String(top.i18n)}`)
    }
  }

  const detailKey = projectDetailKey(category)
  const paths = detailKey ? LOCALE_SHARED_FIELDS[detailKey] : undefined
  if (!detailKey || !paths) return
  const detail = collection.fields?.find(f => f.name === detailKey)
  for (const path of paths) {
    const [parentName, childName] = path.replace('[]', '').split('.') as [string, string]
    const parent = detail?.fields?.find(f => f.name === parentName)
    const child = parent?.fields?.find(f => f.name === childName)
    const where = `${key}.${detailKey}.${parentName}.${childName}`
    if (!child) {
      errors.push(`${where}: field tidak ada di form`)
      continue
    }
    if (child.i18n !== 'duplicate') {
      errors.push(`${where}: harus \`i18n: duplicate\` (cukup diisi di tab ID, tab EN mengikuti), di form ${String(child.i18n)}`)
    }
    const parentError = `${key}.${detailKey}.${parentName}: harus \`i18n: true\` (subfield lain tetap diterjemahkan), di form ${String(parent!.i18n)}`
    if (parent!.i18n !== true && !errors.includes(parentError)) errors.push(parentError)
  }
}

function shapeOf(schema: z.ZodTypeAny) {
  const info = inspect(schema)
  if (!info.shape) throw new Error('schema koleksi harus berupa object')
  return info.shape
}

function checkMedia(errors: string[], where: string, entry: { media_folder?: string, public_folder?: string }) {
  if (entry.media_folder === undefined && entry.public_folder === undefined) return
  const media = entry.media_folder ?? ''
  const pub = entry.public_folder ?? ''
  if (!media.startsWith('/public/uploads')) {
    errors.push(`${where}: media_folder "${media}" harus di bawah /public/uploads (admin hanya boleh menulis ke sana)`)
  }
  else if (pub !== media.replace(/^\/public/, '')) {
    errors.push(`${where}: public_folder "${pub}" harus "${media.replace(/^\/public/, '')}"`)
  }
}

/** Kembalikan daftar pesan kesalahan; kosong = konfigurasi cocok dengan schema. */
export function checkCmsConfig(config: CmsConfig, expected: string[] = Object.keys(CMS_SCHEMAS)): string[] {
  const errors: string[] = []
  checkMedia(errors, 'config', config)

  // Nama file entri dibuat dari judul. Sveltia hanya punya batas panjang slug di tingkat atas
  // (`slug.maxlength`), jadi setiap koleksi folder bergantung pada nilai itu.
  const slugOptions = config.slug ?? {}
  const slugLimited = slugOptions.maxlength !== undefined && slugOptions.maxlength <= LIMITS.slugMax
  if (slugOptions.trim === false) errors.push('slug.trim: jangan `false`; slug yang dipotong bisa berakhir dengan "-"')

  const seen = new Set<string>()
  for (const collection of config.collections ?? []) {
    checkMedia(errors, collection.name, collection)
    if (collection.folder) checkListViews(errors, collection)

    const targets = collection.files
      ? collection.files.map(file => ({ key: `${collection.name}.${file.name}`, entry: file, translated: collection.i18n === true && file.i18n !== false }))
      : [{ key: collection.name, entry: collection, translated: collection.i18n === true }]

    for (const { key, entry, translated } of targets) {
      seen.add(key)
      if (entry !== collection) checkMedia(errors, key, entry)
      if (collection.folder && !collection.folder.startsWith('content/')) {
        errors.push(`${key}: folder "${collection.folder}" harus di bawah content/`)
      }
      if (collection.folder && !slugLimited) {
        errors.push(`${key}: nama file dari judul bisa melebihi ${LIMITS.slugMax} karakter; set \`slug.maxlength: ${LIMITS.slugMax}\` di tingkat atas config.yml`)
      }
      if ('file' in entry && !String(entry.file).startsWith('content/')) {
        errors.push(`${key}: file "${String(entry.file)}" harus di bawah content/`)
      }
      if (translated && 'folder' in entry && !String(entry.folder).includes('{{locale}}')) {
        errors.push(`${key}: koleksi berterjemahan harus memakai folder content/{{locale}}/...`)
      }

      const schema = CMS_SCHEMAS[key]
      if (!schema) {
        errors.push(`${key}: koleksi admin tanpa schema zod (tambahkan ke CMS_SCHEMAS)`)
        continue
      }
      const category = PROJECT_COLLECTIONS[key]
      if (category) {
        checkProjectCollection(errors, key, category, collection)
        checkLocaleShared(errors, key, category, collection)
        checkFields({ errors, translated }, key, entry.fields ?? [], projectShapeFor(category), translated, SCHEMA_ONLY[key] ?? [], { category })
      }
      else {
        checkFields({ errors, translated }, key, entry.fields ?? [], shapeOf(schema), translated, SCHEMA_ONLY[key] ?? [])
      }
      if (key === 'blog') {
        // Artikel eksternal (Medium dll.) boleh tanpa isi; validate.ts mewajibkan isi untuk artikel biasa.
        const body = entry.fields?.find(f => f.name === 'body')
        if (body && body.required !== false) {
          errors.push('blog.body: isi harus `required: false` agar artikel eksternal bisa disimpan tanpa isi')
        }
      }
      if (key === 'settings.site') checkSocialPlatforms(errors, entry.fields ?? [])
    }
  }

  for (const key of expected) {
    if (!seen.has(key)) errors.push(`${key}: koleksi data ini belum punya form di admin`)
  }
  return errors
}
