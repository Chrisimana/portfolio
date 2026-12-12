import { NAV_ITEMS } from '~~/shared/constants'

/**
 * Menu yang dimatikan di `site.navigation` → halamannya 404 (juga sub-halaman,
 * mis. /blog/slug). Halaman ini tidak diprerender, tapi Cloudflare Pages bisa
 * menyajikan fallback SPA; middleware ini yang menolaknya di klien.
 * Status menu dibaca saat build (runtimeConfig) agar tidak perlu query konten.
 */
export default defineNuxtRouteMiddleware((to) => {
  const navigation = useRuntimeConfig().public.navigation as Record<string, boolean> | undefined
  if (!navigation) return

  const path = to.path.replace(/^\/(?:id|en)(?=\/|$)/, '') || '/'
  const item = NAV_ITEMS.find(nav => nav.path !== '/' && (path === nav.path || path.startsWith(`${nav.path}/`)))
  if (item && navigation[item.key] === false) {
    return abortNavigation(createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true }))
  }
})
