import type { IconName } from '~/components/ui/iconRegistry'

export interface SocialMeta {
  icon: IconName
  /**
   * Warna latar ikon di kartu Kontak. Platform berwarna hitam/putih memakai
   * token tema (`var(--fg)`) agar tetap terlihat di mode gelap.
   */
  color: string
  /** Warna ikon di atas `color`. */
  onColor: string
}

const NEUTRAL = { color: 'var(--fg)', onColor: 'var(--background)' }
const WHITE = '#ffffff'

const META: Record<string, SocialMeta> = {
  github: { icon: 'github', ...NEUTRAL },
  linkedin: { icon: 'linkedin', color: '#0a66c2', onColor: WHITE },
  instagram: { icon: 'instagram', color: '#e1306c', onColor: WHITE },
  x: { icon: 'twitter', ...NEUTRAL },
  youtube: { icon: 'youtube', color: '#ff0000', onColor: WHITE },
  tiktok: { icon: 'at-sign', ...NEUTRAL },
  facebook: { icon: 'facebook', color: '#0866ff', onColor: WHITE },
  behance: { icon: 'link', color: '#1769ff', onColor: WHITE },
  dribbble: { icon: 'dribbble', color: '#ea4c89', onColor: WHITE },
  medium: { icon: 'at-sign', ...NEUTRAL },
  website: { icon: 'globe', color: 'var(--accent)', onColor: 'var(--accent-contrast)' },
}

export function socialMeta(platform: string): SocialMeta {
  return META[platform] ?? { icon: 'external-link', color: 'var(--accent)', onColor: 'var(--accent-contrast)' }
}
