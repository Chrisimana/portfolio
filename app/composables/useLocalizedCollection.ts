import type { Collections } from '@nuxt/content'
import type { LocalizedCollection } from '~~/types'
import { slugFromPath } from '~~/shared/slug'

export interface LocalizedEntry<T> {
  item: T
  slug: string
  /** true bila locale aktif bukan `id` dan terjemahannya belum ada (menampilkan versi ID). */
  fallback: boolean
}

/** Locale dari awalan path konten (`/id/projects/x` → `id`). */
export function localeOfPath(path: string | null | undefined): string {
  return (path ?? '').split('/').filter(Boolean)[0] ?? ''
}

/**
 * Memilih satu versi per slug untuk locale aktif. Versi ID adalah induk:
 * entri yang hanya ada di EN diabaikan (validate.ts juga menolaknya).
 * EN yang belum diterjemahkan jatuh ke versi ID dengan `fallback: true`.
 */
export function pickLocalized<T extends { path?: string | null }>(
  rows: readonly T[],
  locale: string,
): LocalizedEntry<T>[] {
  const base = rows.filter(row => localeOfPath(row.path) === 'id')
  if (locale === 'id') {
    return base.map(item => ({ item, slug: slugFromPath(item.path), fallback: false }))
  }
  const translated = new Map(
    rows
      .filter(row => localeOfPath(row.path) === locale)
      .map(row => [slugFromPath(row.path), row]),
  )
  return base.map((item) => {
    const slug = slugFromPath(item.path)
    const other = translated.get(slug)
    return other
      ? { item: other, slug, fallback: false }
      : { item, slug, fallback: true }
  })
}

/**
 * Semua entri `published: true` sebuah koleksi berterjemahan, sudah dipilih
 * sesuai locale aktif. Urutan diserahkan ke pemanggil.
 *
 * `fields` membatasi kolom yang diambil (mis. tanpa `body`) agar payload halaman
 * daftar tetap kecil. `path` selalu ikut karena dipakai untuk slug & locale.
 */
export function useLocalizedCollection<C extends LocalizedCollection>(
  collection: C,
  fields?: readonly (keyof Collections[C] & string)[],
) {
  const { locale } = useI18n()
  const key = `lc:${collection}:${fields?.join(',') ?? '*'}`

  const { data, status } = useAsyncData(key, () => {
    // Tipe generik queryCollection tidak bisa menyempit lewat union C; aman karena
    // semua koleksi berterjemahan punya `path` dan `published`.
    const query = queryCollection(collection as 'projects').where('published', '=', true)
    const result = fields?.length
      ? query.select(...(['path', ...fields] as ['path'])).all()
      : query.all()
    return result as unknown as Promise<Collections[C][]>
  })

  const entries = computed(() => pickLocalized(data.value ?? [], locale.value))
  return { entries, status }
}

/**
 * Satu entri (versi ID dan EN) untuk halaman detail `/<locale>/<koleksi>/<slug>`.
 * Halaman memutuskan fallback: EN belum ada → tampilkan ID + banner.
 */
export function useLocalizedDetail<C extends LocalizedCollection>(collection: C, slug: MaybeRefOrGetter<string>) {
  return useAsyncData(
    () => `detail:${collection}:${toValue(slug)}`,
    async () => {
      const s = toValue(slug)
      const query = (locale: string) =>
        queryCollection(collection as 'blog').path(`/${locale}/${collection}/${s}`).first() as unknown as Promise<Collections[C] | null>
      const [id, en] = await Promise.all([query('id'), query('en')])
      return { id, en }
    },
    { watch: [() => toValue(slug)] },
  )
}
