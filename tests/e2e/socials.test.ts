import type { Browser, Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { SIDEBAR_SOCIALS_MAX } from '../../shared/constants'
import { baseURL, gotoHydrated, launchBrowser, openPage } from './browser'
import { FIXTURE_SOCIALS } from './config'

describe('media sosial: sidebar (yang dicentang, maks. 5) dan halaman Kontak (semua, A–Z)', () => {
  let browser: Browser
  let page: Page

  beforeAll(async () => {
    browser = await launchBrowser()
    page = await openPage(browser)
    await gotoHydrated(page, `${baseURL()}/id/contact`)
  })
  afterAll(async () => {
    await browser?.close()
  })

  const inSidebar = FIXTURE_SOCIALS.filter(s => 'sidebar' in s).slice(0, SIDEBAR_SOCIALS_MAX)

  it('sidebar hanya menampilkan akun yang dicentang, urutan daftar, maks. 5, plus email', async () => {
    const links = page.locator('aside a[target="_blank"]')
    expect(await links.count()).toBe(SIDEBAR_SOCIALS_MAX)
    const hrefs = await links.evaluateAll(els => els.map(el => el.getAttribute('href')))
    expect(hrefs).toEqual(inSidebar.map(s => s.url))
    expect(hrefs).not.toContain(FIXTURE_SOCIALS[0].url) // LinkedIn teratas tapi tidak dicentang.
    for (const social of inSidebar) {
      const icon = page.locator(`aside a[href="${social.url}"]`)
      expect(await icon.getAttribute('aria-label')).toBe(social.label)
      expect(await icon.locator('svg').count()).toBe(1)
    }
    expect(await page.locator('aside a[href^="mailto:"]').count()).toBe(1)
  })

  it('halaman Kontak menampilkan semua akun, urut abjad (default) menurut label', async () => {
    const hrefs = await page.locator('main ul a[target="_blank"]').evaluateAll(els => els.map(el => el.getAttribute('href')))
    const expected = [...FIXTURE_SOCIALS]
      .sort((a, b) => a.label.localeCompare(b.label, 'id', { sensitivity: 'accent', numeric: true }))
      .map(s => s.url)
    expect(hrefs).toEqual(expected)
    expect(hrefs[0]).toBe('https://contoh.my.id/arsip') // "Arsip Tulisan" (Teks tampilan) paling depan.
  })

  it.each(FIXTURE_SOCIALS.map(s => [s.platform, s] as const))('%s: kartu berlabel, berikon, dan berwarna', async (_, social) => {
    const card = page.locator(`main a[href="${social.url}"]`)
    expect(await card.textContent()).toContain(social.label)
    expect(await card.getAttribute('rel')).toBe('noopener noreferrer')
    const tile = card.locator('span[style]').first()
    expect(await tile.locator('svg path').count()).toBeGreaterThan(0)
    expect(await tile.evaluate(el => getComputedStyle(el).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)')
  })

  it('nomor WhatsApp tidak tampil sebagai teks', async () => {
    const card = page.locator('main a[href^="https://wa.me/"]')
    expect(await card.textContent()).not.toContain('6281200000000')
    expect(await card.textContent()).toContain('Kirim pesan')
    expect(await page.locator('body').textContent()).not.toContain('6281200000000')
  })

  it('di layar 360 px, ikon sosial di drawer tidak meluber', async () => {
    const mobile = await openPage(browser, { viewport: { width: 360, height: 740 } })
    await gotoHydrated(mobile, `${baseURL()}/en/contact`)
    expect(await mobile.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
    await mobile.getByRole('button', { name: 'Open menu' }).click()
    const drawer = mobile.getByRole('dialog')
    await drawer.waitFor()
    const list = drawer.locator('ul:has(a[target="_blank"])')
    expect(await list.locator('a[target="_blank"]').count()).toBe(inSidebar.length)
    const fits = await list.evaluate((el) => {
      const panel = el.closest('.drawer-panel')!.getBoundingClientRect()
      return [...el.querySelectorAll('a')].every((a) => {
        const r = a.getBoundingClientRect()
        return r.left >= panel.left && r.right <= panel.right
      })
    })
    expect(fits).toBe(true)
    await mobile.context().close()
  })
})
