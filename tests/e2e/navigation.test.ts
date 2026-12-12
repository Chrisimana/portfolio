import type { Browser, Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { baseURL, gotoHydrated, launchBrowser, navigate, openPage } from './browser'
import { LOCALES, NAV, NAV_LABEL } from './pages'

describe('navigasi semua halaman', () => {
  let browser: Browser
  let page: Page

  beforeAll(async () => {
    browser = await launchBrowser()
    page = await openPage(browser)
  })
  afterAll(async () => {
    await browser?.close()
  })

  for (const locale of LOCALES) {
    it(`[${locale}] sidebar menautkan semua menu aktif, tanpa Pencapaian`, async () => {
      await gotoHydrated(page, `${baseURL()}/${locale}`)
      const links = page.locator('aside').getByRole('navigation', { name: NAV_LABEL[locale] }).getByRole('link')
      expect(await links.allTextContents()).toEqual(NAV[locale].map(n => n.label))
    })

    for (const item of NAV[locale]) {
      it(`[${locale}] klik "${item.label}" membuka halamannya`, async () => {
        const link = page.locator('aside')
          .getByRole('navigation', { name: NAV_LABEL[locale] })
          .getByRole('link', { name: item.label, exact: true })
        const title = await navigate(page, () => link.click(), new RegExp(`/${locale}${item.path}$`))
        expect(title).not.toBe('')
        expect(await link.getAttribute('aria-current')).toBe('page')
        expect(await page.locator('html').getAttribute('lang')).toMatch(new RegExp(`^${locale}`))
      })
    }
  }

  it('menu yang dimatikan (Pencapaian) membalas 404', async () => {
    for (const locale of LOCALES) {
      const res = await page.goto(`${baseURL()}/${locale}/achievements`)
      expect(res?.status()).toBe(404)
    }
  })

  it('sitemap memuat halaman aktif, bukan menu mati, artikel eksternal, atau admin', async () => {
    const res = await page.goto(`${baseURL()}/sitemap.xml`)
    const xml = (await res?.text()) ?? ''
    expect(xml).not.toContain('/journey')
    expect(xml).toContain('/en/projects/toko-hijau')
    expect(xml).toContain('/id/blog/catatan-nuxt')
    expect(xml).not.toContain('artikel-medium')
    expect(xml).not.toMatch(/\/achievements|\/admin/)
  })

  it('panel admin tersedia di /admin/ dan ditandai noindex', async () => {
    const res = await page.goto(`${baseURL()}/admin/`)
    expect(res?.status()).toBe(200)
    const robots = await page.locator('meta[name="robots"]').evaluateAll(els => els.map(el => el.getAttribute('content')))
    expect(robots).toContain('noindex, nofollow')
  })
})
