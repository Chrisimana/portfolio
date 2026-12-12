import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { parse } from 'yaml'
import { SOCIAL_PLATFORMS, SOCIAL_PLATFORM_VALUES, siteSchema, socialAdminLabel, socialLinkSchema } from '~~/shared/content-schema'
import { personNode } from '~/composables/useStructuredData'
import { iconRegistry, isIconName } from '~/components/ui/iconRegistry'
import { contrastRatio, orderContactSocials, pickSidebarSocials, socialMeta } from '~/utils/social'
import type { SiteConfig } from '~~/types'

const root = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url))
const locale = (code: string) => JSON.parse(readFileSync(root(`i18n/locales/${code}.json`), 'utf8')) as {
  enums: { social: Record<string, string> }
}

/** Daftar final per grup (urutan = urutan di admin). */
const FINAL = [
  'linkedin', 'github', 'gitlab', 'kaggle', 'hugging-face',
  'medium', 'dev-to', 'hashnode', 'substack', 'wattpad',
  'behance', 'dribbble', 'artstation', 'deviantart', 'pixiv', 'flickr',
  'sketchfab',
  'itch-io', 'steam', 'twitch',
  'youtube', 'tiktok',
  'instagram', 'threads', 'x', 'facebook',
  'discord', 'telegram', 'whatsapp',
  'website', 'other',
]

describe('daftar platform media sosial', () => {
  it('sama dengan daftar final, berurutan per grup, tanpa duplikat', () => {
    expect(SOCIAL_PLATFORM_VALUES).toEqual(FINAL)
    expect(new Set(SOCIAL_PLATFORM_VALUES).size).toBe(FINAL.length)
    for (const value of SOCIAL_PLATFORM_VALUES) expect(value).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  })

  it('platform yang sudah dipakai di content/ tetap ada', () => {
    const site = JSON.parse(readFileSync(root('content/settings/site.json'), 'utf8')) as SiteConfig
    for (const social of site.socials ?? []) expect(SOCIAL_PLATFORM_VALUES).toContain(social.platform)
  })

  it('opsi Platform di admin = SOCIAL_PLATFORMS (nilai, label "Grup · Merek", urutan)', () => {
    const config = parse(readFileSync(root('public/admin/config.yml'), 'utf8'))
    const site = config.collections.find((c: { name: string }) => c.name === 'settings').files
      .find((f: { name: string }) => f.name === 'site')
    const socials = site.fields.find((f: { name: string }) => f.name === 'socials')
    const platform = socials.fields.find((f: { name: string }) => f.name === 'platform')
    expect(platform.options).toEqual(SOCIAL_PLATFORMS.map(p => ({ label: socialAdminLabel(p), value: p.value })))
    expect(platform.options[3].label).toBe('Profesional · Kaggle')
    expect(platform.hint).toContain('Urutan di daftar = urutan ikon di sidebar')
  })

  it.each(SOCIAL_PLATFORM_VALUES)('%s: ikon terdaftar, label, dan warna kartu yang kontras', (platform) => {
    const meta = socialMeta(platform)
    expect(isIconName(meta.icon)).toBe(true)
    if (meta.brand) expect(meta.brand.length).toBeGreaterThan(0)
    else {
      expect(locale('id').enums.social[platform]).toBeTruthy()
      expect(locale('en').enums.social[platform]).toBeTruthy()
    }
    // Warna merek (hex) harus kontras dengan ikonnya: ≥ 3:1 untuk elemen non-teks (WCAG 1.4.11).
    if (meta.color.startsWith('#')) expect(contrastRatio(meta.color, meta.onColor)).toBeGreaterThanOrEqual(3)
    else expect(meta.color).toMatch(/^var\(--/)
  })

  it('ikon merek dirender sebagai SVG isian dengan ukuran optis sama seperti Lucide', async () => {
    const html = await renderToString(createSSRApp({ render: () => h(iconRegistry['brand-kaggle'], { size: 18 }) }))
    expect(html).toMatch(/^<svg[^>]+width="18"[^>]+height="18"[^>]+viewBox="-2 -2 28 28"[^>]+fill="currentColor"/)
    expect(html).toContain('<path d="')
  })

  it('Lainnya memakai ikon tautan dan warna netral tema', () => {
    expect(socialMeta('other')).toMatchObject({ icon: 'link', color: 'var(--surface-2)', onColor: 'var(--fg)' })
  })
})

describe('schema tautan sosial', () => {
  const url = 'https://contoh.com/saya'

  it('Lainnya wajib punya Teks tampilan', () => {
    const missing = socialLinkSchema.safeParse({ platform: 'other', url, label: '' })
    expect(missing.success).toBe(false)
    expect(missing.error?.issues[0]).toMatchObject({ path: ['label'] })
    expect(socialLinkSchema.safeParse({ platform: 'other', url, label: 'Portofolio lama' }).success).toBe(true)
  })

  it('platform bermerek boleh tanpa Teks tampilan', () => {
    expect(socialLinkSchema.parse({ platform: 'kaggle', url }).label).toBeUndefined()
  })

  it('URL wajib https (termasuk WhatsApp dan Telegram)', () => {
    expect(socialLinkSchema.safeParse({ platform: 'whatsapp', url: 'https://wa.me/6281200000000' }).success).toBe(true)
    expect(socialLinkSchema.safeParse({ platform: 'telegram', url: 'https://t.me/contoh' }).success).toBe(true)
    expect(socialLinkSchema.safeParse({ platform: 'whatsapp', url: 'http://wa.me/6281200000000' }).success).toBe(false)
    expect(socialLinkSchema.safeParse({ platform: 'github', url: 'http://github.com/contoh' }).success).toBe(false)
    expect(socialLinkSchema.safeParse({ platform: 'telegram', url: 't.me/contoh' }).success).toBe(false)
  })

  it('nilai lama yang tidak ada di daftar ditolak', () => {
    expect(socialLinkSchema.safeParse({ platform: 'huggingface', url }).success).toBe(false)
  })
})

describe('JSON-LD sameAs', () => {
  it('tidak memuat tautan pesan (bisa berisi nomor telepon)', () => {
    const site = {
      name: 'Rani',
      socials: [
        { platform: 'github', url: 'https://github.com/rani' },
        { platform: 'whatsapp', url: 'https://wa.me/6281200000000' },
        { platform: 'telegram', url: 'https://t.me/rani' },
      ],
    } as unknown as SiteConfig
    expect(personNode(site, 'https://contoh.dev/').sameAs).toEqual(['https://github.com/rani'])
  })
})

describe('ikon Kaggle', () => {
  it('memakai simbol "k" (satu path ringkas), bukan wordmark', async () => {
    const html = await renderToString(createSSRApp({ render: () => h(iconRegistry['brand-kaggle'], { size: 18 }) }))
    const d = html.match(/ d="([^"]+)"/)![1]!
    expect(d.startsWith('M18.825 23.859')).toBe(true)
    expect(d.length).toBeLessThan(600)
  })
})

describe('Tampilkan di sidebar', () => {
  const acc = (label: string, showInSidebar = false) => ({ label, showInSidebar })
  const names = (list: Array<{ label: string }>) => list.map(s => s.label)

  it('default false di schema', () => {
    expect(socialLinkSchema.parse({ platform: 'github', url: 'https://github.com/a' }).showInSidebar).toBe(false)
  })

  it('hanya akun yang dicentang, sesuai urutan daftar', () => {
    const list = [acc('A'), acc('B', true), acc('C'), acc('D', true)]
    expect(names(pickSidebarSocials(list))).toEqual(['B', 'D'])
  })

  it('maksimal 5 walau lebih banyak yang dicentang', () => {
    const list = ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map(l => acc(l, true))
    expect(names(pickSidebarSocials(list))).toEqual(['A', 'B', 'C', 'D', 'E'])
  })

  it('tidak ada yang dicentang: jatuh kembali ke 5 teratas', () => {
    const list = ['A', 'B', 'C', 'D', 'E', 'F'].map(l => acc(l))
    expect(names(pickSidebarSocials(list))).toEqual(['A', 'B', 'C', 'D', 'E'])
    expect(pickSidebarSocials([])).toEqual([])
  })
})

describe('urutan media sosial di halaman Kontak', () => {
  const list = [
    { label: 'YouTube' }, { label: 'github' }, { label: 'Arsip Tulisan' }, { label: 'LinkedIn' }, { label: 'itch.io' },
  ]
  const names = (items: Array<{ label: string }>) => items.map(s => s.label)

  it('default schema = Abjad', () => {
    const site = siteSchema.parse({ name: 'Rani' })
    expect(site.contactSocialOrder).toBe('alphabetical')
    expect(siteSchema.safeParse({ name: 'Rani', contactSocialOrder: 'acak' }).success).toBe(false)
  })

  it('Abjad: menurut label tampilan, tanpa membedakan huruf besar/kecil', () => {
    expect(names(orderContactSocials(list, 'alphabetical', 'id'))).toEqual(['Arsip Tulisan', 'github', 'itch.io', 'LinkedIn', 'YouTube'])
    expect(names(orderContactSocials(list))).toEqual(['Arsip Tulisan', 'github', 'itch.io', 'LinkedIn', 'YouTube'])
  })

  it('Abjad: label sama tetap sesuai urutan daftar', () => {
    const same = [{ label: 'GitHub', url: 1 }, { label: 'github', url: 2 }, { label: 'Behance', url: 3 }]
    expect(orderContactSocials(same, 'alphabetical', 'en').map(s => s.url)).toEqual([3, 1, 2])
  })

  it('Sesuai urutan daftar: tidak diubah, dan daftar asli tidak dimutasi', () => {
    expect(names(orderContactSocials(list, 'list'))).toEqual(names(list))
    orderContactSocials(list, 'alphabetical')
    expect(list[0]!.label).toBe('YouTube')
  })
})
