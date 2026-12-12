import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { CODE_DIRS, collectNeedles, scanForHardcoded } from '../../scripts/lib/hardcoded'

const root = fileURLToPath(new URL('../..', import.meta.url))

describe('tidak ada data pribadi di kode', () => {
  it('app/, server/, shared/, i18n/ bersih dari data content/', () => {
    const needles = collectNeedles(join(root, 'content'))
    expect(needles.length).toBeGreaterThan(0)
    const hits = scanForHardcoded(root, CODE_DIRS, needles)
    expect(hits.map(h => `${h.file}:${h.line} "${h.needle.value}"`)).toEqual([])
  })
})

describe('scanForHardcoded', () => {
  let sandbox: string

  beforeAll(async () => {
    sandbox = await mkdtemp(join(tmpdir(), 'portofolio-hardcoded-'))
    await mkdir(join(sandbox, 'content/settings'), { recursive: true })
    await writeFile(join(sandbox, 'content/settings/site.json'), JSON.stringify({
      name: 'Rani Pramudya',
      email: 'rani.pramudya@contoh.dev',
      socials: [{ platform: 'github', url: 'https://github.com/ranipramudya' }],
    }))
    await mkdir(join(sandbox, 'app'), { recursive: true })
    await writeFile(join(sandbox, 'app/Bad.vue'), '<template>\n  <a href="https://github.com/ranipramudya">RANI PRAMUDYA</a>\n</template>\n')
    await writeFile(join(sandbox, 'app/Good.vue'), '<template>{{ site.name }}</template>\n')
  })
  afterAll(async () => {
    await rm(sandbox, { recursive: true, force: true })
  })

  it('menemukan nama (tanpa peduli huruf besar/kecil) dan tautan sosial', () => {
    const hits = scanForHardcoded(sandbox, ['app'], collectNeedles(join(sandbox, 'content')))
    expect(hits.every(h => h.file === 'app/Bad.vue' && h.line === 2)).toBe(true)
    expect(hits.map(h => h.needle.value)).toEqual(
      expect.arrayContaining(['Rani Pramudya', 'ranipramudya']),
    )
  })
})
