import type { Browser, Locator, Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { baseURL, gotoHydrated, launchBrowser, openPage } from './browser'
import { EXPECTED_TECH_ORDER } from './config'

/**
 * Teknologi selalu urut abjad menurut nama, bukan urutan di file proyek/pengalaman dan bukan
 * field lama `order` (fikstur menulisnya terbalik). Nama diambil dari node teks chip saja,
 * tanpa ubin inisial yang aria-hidden.
 */
const chipNames = (list: Locator) =>
  list.evaluate((ul: HTMLElement) =>
    [...ul.children].map(li =>
      [...li.childNodes].filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.textContent).join('').trim(),
    ),
  )

describe('urutan teknologi abjad', () => {
  let browser: Browser
  let page: Page

  beforeAll(async () => {
    browser = await launchBrowser()
    page = await openPage(browser)
  })
  afterAll(async () => {
    await browser?.close()
  })

  it.each(['id', 'en'])('Keahlian di Beranda (/%s), termasuk filter kategori', async (locale) => {
    await gotoHydrated(page, `${baseURL()}/${locale}`)
    const section = page.locator('section[aria-labelledby="skills-title"]')
    const list = section.locator('ul').last()
    expect(await chipNames(list)).toEqual(EXPECTED_TECH_ORDER.skillsAll)

    await section.getByRole('button', { name: /^Frontend/ }).click()
    await expect.poll(() => chipNames(list)).toEqual(EXPECTED_TECH_ORDER.skillsFrontend)

    await section.getByRole('button', { name: /^Backend/ }).click()
    await expect.poll(() => chipNames(list)).toEqual(['Node.js'])
  })

  it('chip di detail proyek', async () => {
    await gotoHydrated(page, `${baseURL()}/id/projects/toko-hijau`)
    const list = page.locator('section[aria-labelledby="tech-title"] ul')
    expect(await chipNames(list)).toEqual(EXPECTED_TECH_ORDER.project)
  })

  it('chip di kartu proyek: 4 pertama menurut abjad, sisanya "+1"', async () => {
    await gotoHydrated(page, `${baseURL()}/id/projects`)
    const card = page.locator('article').filter({ has: page.getByRole('heading', { name: 'Toko Hijau', exact: true }) })
    expect(await chipNames(card.locator('ul').first())).toEqual([...EXPECTED_TECH_ORDER.project.slice(0, 4), '+1'])
  })

  it('chip di kartu Pengalaman', async () => {
    await gotoHydrated(page, `${baseURL()}/id/experience`)
    const card = page.locator('article').filter({ has: page.getByRole('heading', { name: 'Ketua Berjalan' }) })
    await card.getByRole('button', { name: 'Tampilkan detail' }).click()
    expect(await chipNames(card.locator('ul').last())).toEqual(EXPECTED_TECH_ORDER.experience)
  })
})
