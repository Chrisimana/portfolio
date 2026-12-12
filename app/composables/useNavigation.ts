import type { IconName } from '~/components/ui/iconRegistry'
import { DEFAULT_NAVIGATION, NAV_ITEMS } from '~~/shared/constants'
import type { NavKey } from '~~/shared/constants'

export interface NavEntry {
  key: NavKey
  /** Path berprefiks locale, siap untuk NuxtLink. */
  to: string
  icon: IconName
}

/** Status aktif/nonaktif tiap menu dari `site.navigation`; menu yang belum diatur memakai nilai bawaan. */
export function useNavigationFlags() {
  const site = useSiteConfig()
  return computed<Record<NavKey, boolean>>(() => {
    return { ...DEFAULT_NAVIGATION, ...site.value?.navigation, home: true }
  })
}

/** Menu yang aktif, berurutan, dengan path locale saat ini. */
export function useNavigation() {
  const localePath = useLocalePath()
  const route = useRoute()
  const flags = useNavigationFlags()

  const items = computed<NavEntry[]>(() =>
    NAV_ITEMS
      .filter(item => flags.value[item.key])
      .map(item => ({ key: item.key, to: localePath(item.path), icon: item.icon })),
  )

  function isActive(item: NavEntry): boolean {
    const current = route.path.replace(/\/$/, '') || '/'
    const target = item.to.replace(/\/$/, '') || '/'
    if (item.key === 'home') return current === target
    return current === target || current.startsWith(`${target}/`)
  }

  return { items, isActive }
}
