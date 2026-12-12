import type { Browser, Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { baseURL, gotoHydrated, launchBrowser, navigate, openPage } from './browser'

describe('drawer navigasi mobile', () => {
  let browser: Browser
  let page: Page
  const menuButton = () => page.getByRole('button', { name: 'Buka menu' })
  const drawer = () => page.getByRole('dialog', { name: 'Navigasi utama' })

  beforeAll(async () => {
    browser = await launchBrowser()
    page = await openPage(browser, { viewport: { width: 375, height: 740 } })
    await gotoHydrated(page, `${baseURL()}/id`)
  })
  afterAll(async () => {
    await browser?.close()
  })

  it('sidebar desktop tersembunyi, tombol menu tampil', async () => {
    expect(await page.locator('aside').isVisible()).toBe(false)
    expect(await menuButton().isVisible()).toBe(true)
    expect(await menuButton().getAttribute('aria-expanded')).toBe('false')
  })

  it('tombol menu membuka drawer dan memindahkan fokus ke dalamnya', async () => {
    await menuButton().click()
    await drawer().waitFor()
    expect(await menuButton().getAttribute('aria-expanded')).toBe('true')
    await expect.poll(() => drawer().evaluate(el => el.contains(document.activeElement))).toBe(true)
  })

  it('Esc menutup drawer dan fokus kembali ke tombol menu', async () => {
    await page.keyboard.press('Escape')
    await drawer().waitFor({ state: 'detached' })
    await expect.poll(() => menuButton().evaluate(el => el === document.activeElement)).toBe(true)
  })

  it('memilih menu berpindah halaman dan menutup drawer', async () => {
    await menuButton().click()
    const title = await navigate(
      page,
      () => drawer().getByRole('link', { name: 'Proyek', exact: true }).click(),
      /\/id\/projects$/,
    )
    expect(title).toMatch(/proyek/i)
    await drawer().waitFor({ state: 'detached' })
  })

  it('tombol tutup di drawer berfungsi', async () => {
    await menuButton().click()
    await drawer().getByRole('button', { name: 'Tutup menu' }).click()
    await drawer().waitFor({ state: 'detached' })
  })
})
