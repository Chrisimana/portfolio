import type { IconName } from '~/components/ui/iconRegistry'
import { SIDEBAR_SOCIALS_MAX, SOCIAL_PLATFORMS } from '~~/shared/constants'
import type { ContactSocialOrder, SocialPlatformDef } from '~~/shared/constants'

export interface SocialMeta {
  icon: IconName
  /** Nama merek; kosong untuk Situs web/Lainnya (labelnya dari i18n). */
  brand?: string
  /** Warna latar kotak ikon di kartu Kontak. */
  color: string
  /** Warna ikon di atas `color`. */
  onColor: string
}

const WHITE = '#ffffff'
const DARK = '#0f1e33'

function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/**
 * Ikon putih bila kontrasnya cukup (≥ 3:1, batas WCAG untuk elemen non-teks), selain itu ikon gelap.
 * Mis. Kaggle (biru muda), Hugging Face (kuning), Telegram, dan WhatsApp memakai ikon gelap.
 */
export const onBrandColor = (hex: string) => (contrastRatio(hex, WHITE) >= 3 ? WHITE : DARK)

function colors(color: SocialPlatformDef['color']): Pick<SocialMeta, 'color' | 'onColor'> {
  switch (color) {
    // Merek hitam: warna teks tema, jadi tetap kontras di mode gelap.
    case 'neutral': return { color: 'var(--fg)', onColor: 'var(--background)' }
    case 'accent': return { color: 'var(--accent)', onColor: 'var(--accent-contrast)' }
    case 'plain': return { color: 'var(--surface-2)', onColor: 'var(--fg)' }
    default: return { color, onColor: onBrandColor(color) }
  }
}

const META = new Map<string, SocialMeta>(SOCIAL_PLATFORMS.map((p: SocialPlatformDef) => [p.value, {
  icon: p.icon as IconName,
  brand: p.group === 'other' ? undefined : p.label,
  ...colors(p.color),
}]))

export function socialMeta(platform: string): SocialMeta {
  return META.get(platform) ?? META.get('other')!
}

/**
 * Akun untuk ikon sidebar: yang dicentang "Tampilkan di sidebar", sesuai urutan daftar,
 * maksimal `max`. Bila tidak ada yang dicentang, `max` akun teratas supaya sidebar tidak kosong.
 */
export function pickSidebarSocials<T extends { showInSidebar?: boolean }>(list: readonly T[], max = SIDEBAR_SOCIALS_MAX): T[] {
  const checked = list.filter(social => social.showInSidebar)
  return (checked.length ? checked : list).slice(0, max)
}

/**
 * Urutan kartu di halaman Kontak. `alphabetical`: menurut label tampilan (nama platform atau
 * Teks tampilan), tanpa membedakan huruf besar/kecil; label sama tetap sesuai urutan daftar.
 */
export function orderContactSocials<T extends { label: string }>(
  list: readonly T[],
  order: ContactSocialOrder = 'alphabetical',
  locale?: string,
): T[] {
  if (order === 'list') return [...list]
  const collator = new Intl.Collator(locale, { sensitivity: 'accent', numeric: true })
  return [...list].sort((a, b) => collator.compare(a.label, b.label))
}
