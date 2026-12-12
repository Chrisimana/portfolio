import type { Browser, Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { baseURL, gotoHydrated, launchBrowser, openPage } from './browser'

// Fikstur "toko-hijau": sampul + 3 gambar galeri = 4 slide.
describe('slider galeri proyek', () => {
  let browser: Browser
  let page: Page
  const carousel = () => page.locator('[aria-roledescription="carousel"]')
  const counter = () => carousel().locator('[aria-live="polite"]')

  beforeAll(async () => {
    browser = await launchBrowser()
    page = await openPage(browser)
    await gotoHydrated(page, `${baseURL()}/id/projects/toko-hijau`)
    await carousel().waitFor()
  })
  afterAll(async () => {
    await browser?.close()
  })

  it('mulai dari sampul dengan penghitung 1 / 4', async () => {
    await expect.poll(() => counter().textContent()).toMatch(/1\s*\/\s*4/)
    expect(await carousel().getByRole('button', { name: 'Gambar sebelumnya' }).isDisabled()).toBe(true)
  })

  it('tombol panah berikutnya menggeser slide', async () => {
    await carousel().getByRole('button', { name: 'Gambar berikutnya' }).click()
    await expect.poll(() => counter().textContent()).toMatch(/2\s*\/\s*4/)
  })

  it('tombol ← / → di keyboard menggeser slide', async () => {
    await carousel().focus()
    await page.keyboard.press('ArrowRight')
    await expect.poll(() => counter().textContent()).toMatch(/3\s*\/\s*4/)
    await page.keyboard.press('ArrowLeft')
    await expect.poll(() => counter().textContent()).toMatch(/2\s*\/\s*4/)
  })

  it('thumbnail melompat ke gambar yang dipilih', async () => {
    const thumb = page.getByRole('button', { name: 'Tampilkan gambar 4' })
    await thumb.click()
    await expect.poll(() => counter().textContent()).toMatch(/4\s*\/\s*4/)
    expect(await thumb.getAttribute('aria-current')).toBe('true')
    expect(await carousel().getByRole('button', { name: 'Gambar berikutnya' }).isDisabled()).toBe(true)
  })

  it('klik gambar membuka lightbox, Esc menutupnya', async () => {
    await carousel().getByRole('button', { name: /Perbesar gambar: Galeri Toko Hijau 3/ }).click()
    const dialog = page.getByRole('dialog', { name: 'Galeri Toko Hijau 3' })
    await dialog.waitFor()
    expect(await dialog.locator('img').getAttribute('alt')).toBe('Galeri Toko Hijau 3')
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
  })
})
