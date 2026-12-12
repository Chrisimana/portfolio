import type { Browser, Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { SIDEBAR_SOCIALS_MAX } from '../../shared/constants'
import { baseURL, gotoHydrated, launchBrowser, openPage } from './browser'
import { FIXTURE_SOCIALS } from './config'

describe('media sosial: sidebar (5 teratas) dan halaman Kontak (semua)', () => {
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

  it('sidebar hanya menampilkan 5 akun teratas, sesuai urutan di admin, plus email', async () => {
    const links = page.locator('aside a[target="_blank"]')
    expect(await links.count()).toBe(SIDEBAR_SOCIALS_MAX)
    const hrefs = await links.evaluateAll(els => els.map(el => el.getAttribute('href')))
    expect(hrefs).toEqual(FIXTURE_SOCIALS.slice(0, SIDEBAR_SOCIALS_MAX).map(s => s.url))
    for (const social of FIXTURE_SOCIALS.slice(0, SIDEBAR_SOCIALS_MAX)) {
      const icon = page.locator(`aside a[href="${social.url}"]`)
      expect(await icon.getAttribute('aria-label')).toBe(social.label)
      expect(await icon.locator('svg').count()).toBe(1)
    }
    expect(await page.locator('aside a[href^="mailto:"]').count()).toBe(1)
  })

  it('halaman Kontak menampilkan semua akun, berurutan', async () => {
    const hrefs = await page.locator('main ul a[target="_blank"]').evaluateAll(els => els.map(el => el.getAttribute('href')))
    expect(hrefs).toEqual(FIXTURE_SOCIALS.map(s => s.url))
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
    expect(await list.locator('a[target="_blank"]').count()).toBe(SIDEBAR_SOCIALS_MAX)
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
