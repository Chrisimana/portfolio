import type { Browser, Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { baseURL, gotoHydrated, launchBrowser, openPage } from './browser'

// Fikstur "toko-hijau": sampul + 3 gambar galeri = 4 slide. Galeri 2 (slide 3) tegak 540×1170.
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

  it('gambar tegak tampil utuh: contain di kotak 16:9, tidak dipotong IPX', async () => {
    // Slide non-aktif ber-aria-hidden, jadi pindah dulu ke slide 3 (= galeri 2, tegak).
    await page.getByRole('button', { name: 'Tampilkan gambar 3' }).click()
    await expect.poll(() => counter().textContent()).toMatch(/3\s*\/\s*4/)
    const slide = carousel().getByRole('button', { name: /Perbesar gambar: Galeri Toko Hijau 2/ }).locator('img')
    await expect.poll(() => slide.evaluate(el => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0)).toBe(true)
    const info = await slide.evaluate((el) => {
      const img = el as HTMLImageElement
      const box = img.getBoundingClientRect()
      return {
        fit: getComputedStyle(img).objectFit,
        src: img.currentSrc,
        natural: img.naturalWidth / img.naturalHeight,
        box: box.width / box.height,
      }
    })
    expect(info.fit).toBe('contain')
    expect(info.src).toContain('fit_inside')
    expect(info.natural).toBeCloseTo(540 / 1170, 1) // Rasio asli tetap, bukan dipotong jadi 16:9.
    expect(info.box).toBeCloseTo(16 / 9, 1) // Kotak slide tetap 16:9.
  })

  it('thumbnail tetap cover, dipusatkan', async () => {
    const thumb = page.getByRole('button', { name: 'Tampilkan gambar 3' }).locator('img')
    await expect.poll(() => thumb.evaluate(el => (el as HTMLImageElement).currentSrc)).toMatch(/fit_cover/)
    expect(await thumb.evaluate(el => (el as HTMLImageElement).currentSrc)).toContain('pos_centre')
    expect(await thumb.evaluate(el => [getComputedStyle(el).objectFit, getComputedStyle(el).objectPosition])).toEqual(['cover', '50% 50%'])
  })

  it('lightbox menampilkan gambar tegak utuh di dalam layar', async () => {
    await carousel().getByRole('button', { name: /Perbesar gambar: Galeri Toko Hijau 2/ }).click()
    const dialog = page.getByRole('dialog', { name: 'Galeri Toko Hijau 2' })
    await dialog.waitFor()
    const img = dialog.locator('img')
    await expect.poll(() => img.evaluate(el => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0)).toBe(true)
    const info = await img.evaluate((el) => {
      const i = el as HTMLImageElement
      const r = i.getBoundingClientRect()
      return {
        fit: getComputedStyle(i).objectFit,
        ratio: r.width / r.height,
        inside: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth,
      }
    })
    expect(info.fit).toBe('contain')
    expect(info.ratio).toBeCloseTo(540 / 1170, 1)
    expect(info.inside).toBe(true)
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
  })

  it.each([360, 768, 1280])('tanpa overflow horizontal di %ipx', async (width) => {
    const narrow = await openPage(browser, { viewport: { width, height: 800 } })
    await gotoHydrated(narrow, `${baseURL()}/id/projects/toko-hijau`)
    const slider = narrow.locator('[aria-roledescription="carousel"]')
    await slider.waitFor()
    const result = await slider.evaluate((el) => {
      const box = el.getBoundingClientRect()
      const imgs = [...el.querySelectorAll('[aria-roledescription="slide"] img')].map(i => i.getBoundingClientRect())
      return {
        page: document.documentElement.scrollWidth,
        right: box.right,
        // Slide aktif (pertama) harus pas dengan lebar slider.
        firstFits: imgs[0]!.left >= box.left - 1 && imgs[0]!.right <= box.right + 1,
        heightStable: imgs.every(r => Math.abs(r.height - imgs[0]!.height) < 1),
      }
    })
    expect(result.page).toBeLessThanOrEqual(width)
    expect(result.right).toBeLessThanOrEqual(width)
    expect(result.firstFits).toBe(true)
    expect(result.heightStable).toBe(true) // Semua slide sama tinggi: halaman tidak melompat.
    await narrow.context().close()
  })
})
