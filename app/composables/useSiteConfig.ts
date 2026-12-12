import { isMessagingPlatform } from '~~/shared/constants'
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
    (site.value?.socials ?? []).map((social, index) => {
      const meta = socialMeta(social.platform)
      return {
        key: `${social.platform}-${index}`,
        platform: social.platform,
        url: social.url,
        showInSidebar: social.showInSidebar ?? false,
        ...meta,
        label: social.label || meta.brand || t(`enums.social.${social.platform}`),
        /**
         * Teks kecil di kartu Kontak, mis. "github.com/nama". Platform pesan (WhatsApp, Telegram,
         * Discord) tidak menampilkan URL karena bisa berisi nomor telepon.
         */
        display: isMessagingPlatform(social.platform)
          ? t('contactPage.messageHint')
          : social.url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''),
      }
    }),
  )
}
