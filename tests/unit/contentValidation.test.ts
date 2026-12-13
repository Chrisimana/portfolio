import { execFile } from 'node:child_process'
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const run = promisify(execFile)
const root = fileURLToPath(new URL('../..', import.meta.url))
const validateScript = join(root, 'scripts/validate.ts')

/**
 * Proyek uji milik test sendiri. Konten nyata berubah lewat admin (proyek bisa dihapus semua),
 * jadi test yang merusak data proyek memakai berkas ini, bukan proyek sungguhan.
 */
const TEST_PROJECT = 'content/id/projects/uji-validasi.md'
const testProject = (technologies = '[uji-teknologi]') => [
  '---',
  'title: Proyek Uji Validasi',
  'shortDescription: Deskripsi singkat proyek uji.',
  'category: other',
  'subcategory: Uji',
  'projectType: personal',
  'status: COMPLETED',
  'start: 2025-01-01',
  'end: 2025-02-01',
  'published: true',
  'cover:',
  '  src: /uploads/projects/uji-validasi/cover.webp',
  '  alt: Sampul proyek uji',
  `technologies: ${technologies}`,
  '---',
  '',
  'Isi proyek uji.',
  '',
].join('\n')

describe('validasi konten', () => {
  let sandbox: string

  beforeAll(async () => {
    sandbox = await mkdtemp(join(tmpdir(), 'portofolio-content-'))
    await cp(join(root, 'content'), join(sandbox, 'content'), { recursive: true })
    await cp(join(root, 'public'), join(sandbox, 'public'), { recursive: true })
    await mkdir(join(sandbox, 'content/id/projects'), { recursive: true })
    await mkdir(join(sandbox, 'public/uploads/projects/uji-validasi'), { recursive: true })
    await cp(join(root, 'public/og-default.png'), join(sandbox, 'public/uploads/projects/uji-validasi/cover.webp'))
    await writeFile(join(sandbox, TEST_PROJECT), testProject())
    // Teknologi uji: proyek wajib merujuk minimal satu teknologi, dan koleksinya bisa kosong.
    await mkdir(join(sandbox, 'content/technologies'), { recursive: true })
    await writeFile(join(sandbox, 'content/technologies/uji-teknologi.json'), JSON.stringify({
      slug: 'uji-teknologi', name: 'Uji Teknologi', category: 'Tools', main: false, order: 0, visible: true,
    }))
  })
  afterAll(async () => {
    await rm(sandbox, { recursive: true, force: true })
  })

  it('konten repo saat ini lolos skema (slug, technologies, gambar)', async () => {
    const { stdout } = await run('node', [validateScript], { cwd: sandbox })
    expect(stdout).toContain('Validasi lolos')
  })

  it('gambar repo saat ini memenuhi batas', async () => {
    const { stdout } = await run('node', [join(root, 'scripts/images-check.ts')], { cwd: root })
    expect(stdout).toMatch(/memenuhi batas|tidak ada gambar untuk diperiksa/)
  })

  it('validate MENGGAGALKAN (exit 1) dengan pesan Bahasa Indonesia saat field dirusak', async () => {
    const target = join(sandbox, TEST_PROJECT)
    const original = await readFile(target, 'utf8')
    await writeFile(target, original.replace(/^category:.*$/m, 'category: WEBSITE'))
    try {
      const err = await run('node', [validateScript], { cwd: sandbox }).catch(e => e)
      expect(err).toMatchObject({ code: 1 })
      expect(err.stdout).toContain(TEST_PROJECT)
      expect(err.stdout).toContain('category: nilai "WEBSITE" tidak dikenal')
    }
    finally {
      await writeFile(target, original)
    }
  })

  it('lebih dari 5 akun "Tampilkan di sidebar" hanya diperingatkan, build tidak gagal', async () => {
    const target = join(sandbox, 'content/settings/site.json')
    const original = await readFile(target, 'utf8')
    const site = JSON.parse(original)
    site.socials = ['github', 'gitlab', 'kaggle', 'medium', 'behance', 'youtube'].map(platform => ({
      platform, url: `https://contoh.com/${platform}`, label: '', showInSidebar: true,
    }))
    await writeFile(target, JSON.stringify(site, null, 2))
    try {
      const { stdout } = await run('node', [validateScript], { cwd: sandbox })
      expect(stdout).toContain('Validasi lolos')
      expect(stdout).toContain('6 akun dicentang "Tampilkan di sidebar"; hanya 5 teratas yang tampil')
    }
    finally {
      await writeFile(target, original)
    }
  })

  it('field wajib yang hilang dilaporkan sebagai "wajib diisi"', async () => {
    // Entri pengalaman mana pun: isi content/ diubah lewat admin, jadi jangan bergantung pada nama file.
    const dir = join(sandbox, 'content/id/experience')
    const file = (await readdir(dir)).find(name => name.endsWith('.md'))!
    const target = join(dir, file)
    const original = await readFile(target, 'utf8')
    await writeFile(target, original.replace(/^organization:.*\r?\n/m, ''))
    try {
      const err = await run('node', [validateScript], { cwd: sandbox }).catch(e => e)
      expect(err).toMatchObject({ code: 1 })
      expect(err.stdout).toContain('organization: wajib diisi')
    }
    finally {
      await writeFile(target, original)
    }
  })

  it('referensi teknologi yang tidak ada menggagalkan validasi', async () => {
    const target = join(sandbox, TEST_PROJECT)
    const original = await readFile(target, 'utf8')
    await writeFile(target, testProject('[uji-teknologi, teknologi-fiktif]'))
    try {
      const err = await run('node', [validateScript], { cwd: sandbox }).catch(e => e)
      expect(err).toMatchObject({ code: 1 })
      expect(err.stdout).toContain('teknologi "teknologi-fiktif" tidak ada')
    }
    finally {
      await writeFile(target, original)
    }
  })

  it('blog: isi kosong hanya boleh untuk artikel eksternal (Link eksternal diisi)', async () => {
    const target = join(sandbox, 'content/id/blog/uji-isi-kosong.md')
    const frontmatter = 'title: Uji\ndate: 2025-01-01\nsummary: Ringkasan.\npublished: true\n'
    // Folder blog bisa belum ada bila belum ada artikel.
    await mkdir(join(sandbox, 'content/id/blog'), { recursive: true })
    try {
      await writeFile(target, `---\n${frontmatter}---\n`)
      const err = await run('node', [validateScript], { cwd: sandbox }).catch(e => e)
      expect(err).toMatchObject({ code: 1 })
      expect(err.stdout).toContain('content/id/blog/uji-isi-kosong.md: isi artikel kosong')

      await writeFile(target, `---\n${frontmatter}externalUrl: http://medium.com/@x/uji\n---\n`)
      const insecure = await run('node', [validateScript], { cwd: sandbox }).catch(e => e)
      expect(insecure).toMatchObject({ code: 1 })
      expect(insecure.stdout).toContain('hanya URL https')

      await writeFile(target, `---\n${frontmatter}externalUrl: https://medium.com/@x/uji\nplatform: medium\n---\n`)
      const { stdout } = await run('node', [validateScript], { cwd: sandbox })
      expect(stdout).toContain('Validasi lolos')
    }
    finally {
      await rm(target, { force: true })
    }
  })

  it('tanggal selesai sebelum tanggal mulai ditolak', async () => {
    const target = join(sandbox, 'content/id/education/contoh-sma.md')
    const original = await readFile(target, 'utf8')
    await writeFile(target, original.replace(/^end:.*$/m, 'end: 2019-01-01'))
    try {
      const err = await run('node', [validateScript], { cwd: sandbox }).catch(e => e)
      expect(err).toMatchObject({ code: 1 })
      expect(err.stdout).toContain('tanggal selesai tidak boleh sebelum tanggal mulai')
    }
    finally {
      await writeFile(target, original)
    }
  })
})
