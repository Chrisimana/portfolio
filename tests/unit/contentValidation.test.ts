import { execFile } from 'node:child_process'
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const run = promisify(execFile)
const root = fileURLToPath(new URL('../..', import.meta.url))
const validateScript = join(root, 'scripts/validate.ts')

describe('validasi konten', () => {
  let sandbox: string

  beforeAll(async () => {
    sandbox = await mkdtemp(join(tmpdir(), 'portofolio-content-'))
    await cp(join(root, 'content'), join(sandbox, 'content'), { recursive: true })
    await cp(join(root, 'public'), join(sandbox, 'public'), { recursive: true })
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
    const target = join(sandbox, 'content/id/projects/saferoute.md')
    const original = await readFile(target, 'utf8')
    await writeFile(target, original.replace(/^category:.*$/m, 'category: WEBSITE'))
    try {
      const err = await run('node', [validateScript], { cwd: sandbox }).catch(e => e)
      expect(err).toMatchObject({ code: 1 })
      expect(err.stdout).toContain('content/id/projects/saferoute.md')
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
    const target = join(sandbox, 'content/id/experience/contoh-magang-front-end.md')
    const original = await readFile(target, 'utf8')
    await writeFile(target, original.replace(/^organization:.*\n/m, ''))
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
    const target = join(sandbox, 'content/id/projects/saferoute.md')
    const original = await readFile(target, 'utf8')
    await writeFile(target, original.replace(/^technologies: \[/m, 'technologies: [teknologi-fiktif, '))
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
