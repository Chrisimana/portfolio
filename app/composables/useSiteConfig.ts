import type { Profile, SiteConfig } from '~~/types'

/**
 * Data global (pengaturan situs, profil) di-cache di payload agar navigasi klien
 * tidak query ulang. `undefined` bila belum ada (mis. navigasi klien dari halaman
 * 404) agar useAsyncData query ulang. Jangan `?? null`, itu dianggap "sudah ada".
 */
function cachedPayload(key: string, nuxtApp: ReturnType<typeof useNuxtApp>) {
  if (import.meta.server) return undefined
  return nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]
}

/** Di klien: JSON statis hasil prerender (lihat server/routes/global-data.json.get.ts). */
function fetchGlobal() {
  return $fetch<{ site: SiteConfig | null, profile: Profile[] }>('/global-data.json')
}

const siteHandler = () => (import.meta.client ? fetchGlobal().then(d => d.site) : queryCollection('site').first())
const profileHandler = () => (import.meta.client ? fetchGlobal().then(d => d.profile) : queryCollection('profile').all())
const globalOptions = { getCachedData: cachedPayload }

/** `content/settings/site.json`: data yang sama untuk semua bahasa. */
export function useSiteConfig() {
  return useAsyncData('site-config', siteHandler, globalOptions).data
}

/** `content/<locale>/settings/profile.md` untuk locale aktif, jatuh ke ID bila belum diterjemahkan. */
export function useProfile() {
  const { locale } = useI18n()
  const { data } = useAsyncData('profile', profileHandler, globalOptions)
  return computed<Profile | null>(() => {
    const rows = data.value ?? []
    return rows.find(row => localeOfPath(row.path) === locale.value)
      ?? rows.find(row => localeOfPath(row.path) === 'id')
      ?? null
  })
}

/** Tautan sosial dari `site.socials`, urut sesuai data, lengkap dengan ikon & warna platform. */
export function useSocialLinks() {
  const site = useSiteConfig()
  const { t } = useI18n()
  return computed(() =>
    (site.value?.socials ?? []).map((social, index) => ({
      key: `${social.platform}-${index}`,
      platform: social.platform,
      url: social.url,
      ...socialMeta(social.platform),
      label: social.label || t(`enums.social.${social.platform}`),
      /** Teks kecil di kartu Kontak, mis. "github.com/nama". */
      display: social.url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''),
    })),
  )
}
