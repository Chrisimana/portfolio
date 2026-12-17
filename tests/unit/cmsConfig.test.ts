import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { checkCmsConfig, projectCollectionName, type CmsCollection, type CmsConfig, type CmsField } from '../../scripts/lib/cms-config'
import { PROJECT_CATEGORIES } from '../../shared/constants'
import { projectBodyTemplate } from '../../shared/project-templates'

const configPath = fileURLToPath(new URL('../../public/admin/config.yml', import.meta.url))
const load = () => parse(readFileSync(configPath, 'utf8')) as CmsConfig

const collection = (config: CmsConfig, name: string) =>
  config.collections!.find(c => c.name === name) as CmsCollection

const field = (fields: CmsField[], name: string) => fields.find(f => f.name === name) as CmsField

describe('public/admin/config.yml', () => {
  it('cocok dengan schema zod', () => {
    expect(checkCmsConfig(load())).toEqual([])
  })

  it('memakai backend GitHub, repo, dan kompresi WebP yang diminta', () => {
    const raw = parse(readFileSync(configPath, 'utf8'))
    expect(raw.backend).toMatchObject({ name: 'github', repo: 'Chrisimana/portfolio', branch: 'main' })
    expect(raw.media_folder).toBe('/public/uploads')
    expect(raw.public_folder).toBe('/uploads')
    expect(raw.media_libraries.default.config.transformations.raster_image).toMatchObject({ format: 'webp' })
    expect(raw.i18n).toMatchObject({ locales: ['id', 'en'], default_locale: 'id' })
  })
})

describe('checkCmsConfig mendeteksi ketidakcocokan', () => {
  it('field wajib dijadikan opsional', () => {
    const config = load()
    field(collection(config, 'projects-web').fields!, 'title').required = false
    // Field bersama memakai alias YAML: satu perubahan berlaku di ketujuh koleksi proyek.
    expect(checkCmsConfig(config)).toContainEqual(expect.stringContaining('projects-web.title: schema mewajibkan'))
    expect(checkCmsConfig(config)).toContainEqual(expect.stringContaining('projects-other.title: schema mewajibkan'))
  })

  it('field opsional dijadikan wajib', () => {
    const config = load()
    delete field(collection(config, 'experience').fields!, 'end').required
    expect(checkCmsConfig(config)).toEqual([expect.stringContaining('experience.end: schema menganggap field ini opsional')])
  })

  it('pilihan select berbeda dari enum', () => {
    const config = load()
    field(collection(config, 'achievements').fields!, 'category').options!.pop()
    expect(checkCmsConfig(config)).toEqual([expect.stringContaining('achievements.category: pilihan')])
  })

  it('field schema tidak ada di form, dan field form tidak dikenal', () => {
    const config = load()
    const achievements = collection(config, 'achievements')
    achievements.fields = achievements.fields!.filter(f => f.name !== 'issuer')
    achievements.fields.push({ name: 'penerbit', widget: 'string', i18n: true })
    const errors = checkCmsConfig(config)
    expect(errors).toContainEqual(expect.stringContaining('achievements.issuer: field ada di schema zod'))
    expect(errors).toContainEqual(expect.stringContaining('achievements.penerbit: field ada di form'))
  })

  it('batas panjang dan jumlah item berbeda', () => {
    const config = load()
    const blog = collection(config, 'blog')
    field(blog.fields!, 'summary').maxlength = 500
    field(blog.fields!, 'tags').max = 99
    const errors = checkCmsConfig(config)
    expect(errors).toContainEqual(expect.stringContaining('blog.summary: maxlength'))
    expect(errors).toContainEqual(expect.stringContaining('blog.tags: max'))
  })

  it('field artikel eksternal Blog ikut dicek, dan isi Blog harus opsional', () => {
    const config = load()
    const blog = collection(config, 'blog')
    delete field(blog.fields!, 'externalUrl').i18n
    field(blog.fields!, 'platform').options!.pop()
    delete field(blog.fields!, 'body').required
    const errors = checkCmsConfig(config)
    expect(errors).toContainEqual(expect.stringContaining('blog.externalUrl: tambahkan `i18n'))
    expect(errors).toContainEqual(expect.stringContaining('blog.platform: pilihan'))
    expect(errors).toContainEqual(expect.stringContaining('blog.body: isi harus `required: false`'))
  })

  it('opsi Platform media sosial harus sama persis dengan SOCIAL_PLATFORMS', () => {
    const config = load()
    const site = collection(config, 'settings').files!.find(f => f.name === 'site')!
    const socials = field(site.fields!, 'socials')
    const platform = field(socials.fields!, 'platform')
    const options = platform.options as Array<{ label: string, value: string }>
    // Tukar urutan dua opsi, ubah label, dan hapus hint "Lainnya".
    ;[options[0], options[1]] = [options[1]!, options[0]!]
    options[3]!.label = 'Kaggle'
    options.pop()
    field(socials.fields!, 'label').hint = 'Kosongkan untuk memakai nama platform.'
    const errors = checkCmsConfig(config)
    expect(errors).toContainEqual(expect.stringContaining('site.socials.platform: opsi ke-1 "github · Profesional · GitHub", seharusnya "linkedin · Profesional · LinkedIn"'))
    expect(errors).toContainEqual(expect.stringContaining('opsi ke-4 "kaggle · Kaggle"'))
    expect(errors).toContainEqual(expect.stringContaining('site.socials.platform: opsi kurang: other'))
    expect(errors).toContainEqual(expect.stringContaining('site.socials.label: hint harus menyebut'))
  })

  it('field Tampilkan di sidebar dan Urutan media sosial ikut dicek', () => {
    const config = load()
    const site = collection(config, 'settings').files!.find(f => f.name === 'site')!
    const socials = field(site.fields!, 'socials')
    socials.fields = socials.fields!.filter(f => f.name !== 'showInSidebar')
    field(site.fields!, 'contactSocialOrder').options!.pop()
    const errors = checkCmsConfig(config)
    expect(errors).toContainEqual(expect.stringContaining('showInSidebar: field ada di schema zod'))
    expect(errors).toContainEqual(expect.stringContaining('contactSocialOrder: pilihan'))
  })

  it('nama file (slug) dari admin dibatasi 80 karakter untuk semua koleksi folder', () => {
    const config = load()
    expect(config.slug).toMatchObject({ maxlength: 80, trim: true })
    const folders = config.collections!.filter(c => c.folder).map(c => c.name)
    expect(folders.length).toBeGreaterThan(5)

    delete config.slug!.maxlength
    let errors = checkCmsConfig(config)
    for (const name of folders) {
      expect(errors).toContainEqual(expect.stringContaining(`${name}: nama file dari judul bisa melebihi 80 karakter`))
    }

    config.slug!.maxlength = 120
    config.slug!.trim = false
    errors = checkCmsConfig(config)
    expect(errors).toContainEqual(expect.stringContaining('experience: nama file dari judul bisa melebihi 80'))
    expect(errors).toContainEqual(expect.stringContaining('slug.trim: jangan `false`'))
  })

  it('opsi kelompok dan tipe Pengalaman cocok dengan schema (termasuk Program & Pengabdian)', () => {
    const config = load()
    const experience = collection(config, 'experience')
    const values = (name: string) => field(experience.fields!, name).options!.map(o => (typeof o === 'string' ? o : o.value))
    expect(values('group')).toEqual(['work', 'organization', 'program'])
    expect(values('type')).toEqual(expect.arrayContaining(['bootcamp', 'community_service']))
    field(experience.fields!, 'group').options!.pop()
    expect(checkCmsConfig(config)).toContainEqual(expect.stringContaining('experience.group: pilihan'))
  })

  it('subfield list harus menyatakan i18n sendiri (Sveltia tidak mewariskannya)', () => {
    const config = load()
    const profile = collection(config, 'settings').files!.find(f => f.name === 'profile')!
    // Kondisi sekarang: Peran diterjemahkan, Bidang sama di kedua bahasa, Bahasa diterjemahkan.
    expect(field(profile.fields!, 'roles')).toMatchObject({ i18n: true, field: { i18n: true } })
    expect(field(profile.fields!, 'focusAreas')).toMatchObject({ i18n: 'duplicate', field: { i18n: 'duplicate' } })
    for (const sub of field(profile.fields!, 'languages').fields!) expect(sub.i18n).toBe(true)

    delete field(profile.fields!, 'roles').field!.i18n
    field(profile.fields!, 'focusAreas').field!.i18n = true
    const errors = checkCmsConfig(config)
    expect(errors).toContainEqual(expect.stringContaining('settings.profile.roles: subfield `field` harus `i18n: true`'))
    expect(errors).toContainEqual(expect.stringContaining('settings.profile.focusAreas: subfield `field` harus `i18n: duplicate`'))
  })

  it('field Bidang (focusAreas) di Profil ikut dicek', () => {
    const config = load()
    const settings = collection(config, 'settings')
    const profile = settings.files!.find(f => f.name === 'profile')!
    const focusAreas = field(profile.fields!, 'focusAreas')
    focusAreas.max = 20
    focusAreas.field!.maxlength = 100
    const errors = checkCmsConfig(config)
    expect(errors).toContainEqual(expect.stringContaining('focusAreas: max'))
    expect(errors.filter(e => e.includes('focusAreas'))).toHaveLength(2)

    profile.fields = profile.fields!.filter(f => f.name !== 'focusAreas')
    expect(checkCmsConfig(config)).toContainEqual(expect.stringContaining('focusAreas: field ada di schema zod'))
  })

  it('Teknologi tanpa field Urutan dan Situs resmi; daftar admin default urut nama', () => {
    const tech = collection(load(), 'technologies')
    expect(tech.fields!.map(f => f.name)).toEqual(['name', 'slug', 'category', 'logo', 'main', 'visible'])
    expect(tech.sortable_fields).toMatchObject({ default: { field: 'name' } })

    // Field `order` dikembalikan ke form: schema tidak mengenalnya lagi.
    const withOrder = load()
    collection(withOrder, 'technologies').fields!.push({ name: 'order', widget: 'number' })
    expect(checkCmsConfig(withOrder)).toEqual(['technologies.order: field ada di form tetapi tidak dikenal schema zod'])

    // Begitu juga field `url` (Situs resmi).
    const withUrl = load()
    collection(withUrl, 'technologies').fields!.push({ name: 'url', label: 'Situs resmi', widget: 'string', required: false })
    expect(checkCmsConfig(withUrl)).toEqual(['technologies.url: field ada di form tetapi tidak dikenal schema zod'])
  })

  it('pengurutan, filter, dan grup daftar admin hanya merujuk field yang ada', () => {
    const config = load()
    collection(config, 'technologies').sortable_fields = { fields: ['name', 'order'], default: { field: 'order', direction: 'ascending' } }
    collection(config, 'experience').view_groups = [{ field: 'kelompok' }]
    expect(checkCmsConfig(config)).toEqual([
      'technologies.sortable_fields: field "order" tidak ada di form',
      'technologies.sortable_fields.default: field "order" tidak ada di form',
      'technologies.sortable_fields.default: harus "name" (situs selalu mengurutkan teknologi abjad), di form "order"',
      'experience.view_groups: field "kelompok" tidak ada di form',
    ])
  })

  it('Dataset (Nama, Sumber, Link, Ukuran) dan Metrik (Nama, Nilai) ikut ID; Periode & Keterangan diterjemahkan', () => {
    const config = load()
    for (const [name, key] of [['projects-data-analysis', 'dataAnalysis'], ['projects-data-science', 'dataScience']] as const) {
      const dataset = field(field(collection(config, name).fields!, key).fields!, 'dataset')
      expect(dataset.i18n).toBe(true)
      for (const sub of ['name', 'source', 'url', 'size']) expect(field(dataset.fields!, sub).i18n).toBe('duplicate')
      if (key === 'dataAnalysis') expect(field(dataset.fields!, 'period').i18n).toBe(true)
    }
    const metrics = field(field(collection(config, 'projects-data-science').fields!, 'dataScience').fields!, 'metrics')
    expect(metrics.i18n).toBe(true)
    expect(metrics.fields!.map(f => [f.name, f.i18n])).toEqual([['name', 'duplicate'], ['value', 'duplicate'], ['description', true]])
  })

  it('Peran saya ikut ID di ketujuh koleksi proyek', () => {
    const config = load()
    for (const category of PROJECT_CATEGORIES) {
      expect(field(collection(config, projectCollectionName(category)).fields!, 'role').i18n).toBe('duplicate')
    }
    // Alias YAML: satu perubahan berlaku di semua koleksi proyek, dan semuanya dilaporkan.
    field(collection(config, 'projects-web').fields!, 'role').i18n = true
    expect(checkCmsConfig(config)).toEqual(PROJECT_CATEGORIES.map(category =>
      `${projectCollectionName(category)}.role: harus \`i18n: duplicate\` (cukup diisi di tab ID, tab EN mengikuti), di form true`))
  })

  it('field ikut ID yang bisa diterjemahkan, atau induk yang dikunci, ditolak', () => {
    const config = load()
    const ds = field(collection(config, 'projects-data-science').fields!, 'dataScience')
    field(field(ds.fields!, 'metrics').fields!, 'value').i18n = true
    // Objek Dataset memakai alias YAML: satu perubahan berlaku di Analisis Data dan Data Science.
    field(field(ds.fields!, 'dataset').fields!, 'size').i18n = true
    expect(checkCmsConfig(config)).toEqual([
      'projects-data-analysis.dataAnalysis.dataset.size: harus `i18n: duplicate` (cukup diisi di tab ID, tab EN mengikuti), di form true',
      'projects-data-science.dataScience.dataset.size: harus `i18n: duplicate` (cukup diisi di tab ID, tab EN mengikuti), di form true',
      'projects-data-science.dataScience.metrics.value: harus `i18n: duplicate` (cukup diisi di tab ID, tab EN mengikuti), di form true',
    ])

    const locked = load()
    field(field(collection(locked, 'projects-data-science').fields!, 'dataScience').fields!, 'metrics').i18n = 'duplicate'
    expect(checkCmsConfig(locked)).toEqual([
      'projects-data-science.dataScience.metrics: harus `i18n: true` (subfield lain tetap diterjemahkan), di form duplicate',
    ])
  })

  it('field bersarang di dalam object dan daftar ikut dicek', () => {
    const config = load()
    const projects = collection(config, 'projects-web')
    field(field(projects.fields!, 'gallery').fields!, 'alt').required = false
    const errors = checkCmsConfig(config)
    expect(errors).toContainEqual(expect.stringContaining('projects-web.gallery.alt: schema mewajibkan'))
    expect(errors).toContainEqual(expect.stringContaining('projects-business-intelligence.businessIntelligence.pages.image.alt: schema mewajibkan'))
  })

  it('field tanpa pernyataan i18n di koleksi berterjemahan', () => {
    const config = load()
    delete field(collection(config, 'blog').fields!, 'date').i18n
    expect(checkCmsConfig(config)).toEqual([expect.stringContaining('blog.date: tambahkan `i18n')])
  })

  it('widget yang salah jenis', () => {
    const config = load()
    field(collection(config, 'technologies').fields!, 'main').widget = 'string'
    expect(checkCmsConfig(config)).toEqual([expect.stringContaining('technologies.main: widget "string"')])
  })

  it('teks dengan koma tanpa tanda kutip', () => {
    const config = load()
    Object.assign(field(collection(config, 'blog').fields!, 'title'), { 'muncul tombol': null })
    expect(checkCmsConfig(config)).toEqual([expect.stringContaining('blog.title: kunci aneh "muncul tombol"')])
  })

  it('koleksi data tanpa form admin, dan media di luar public/uploads', () => {
    const config = load()
    config.collections = config.collections!.filter(c => c.name !== 'education')
    collection(config, 'blog').media_folder = '/public/images'
    const errors = checkCmsConfig(config)
    expect(errors).toContainEqual(expect.stringContaining('education: koleksi data ini belum punya form'))
    expect(errors).toContainEqual(expect.stringContaining('blog: media_folder "/public/images"'))
  })
})

describe('koleksi proyek per bidang', () => {
  it('ada satu koleksi per bidang, berbagi folder, dengan filter dan template isi', () => {
    const config = load()
    for (const category of PROJECT_CATEGORIES) {
      const c = collection(config, projectCollectionName(category))
      expect(c, category).toBeDefined()
      expect(c.folder).toBe('content/{{locale}}/projects')
      expect(c.filter).toEqual({ field: 'category', value: category })
      expect(field(c.fields!, 'category')).toMatchObject({ widget: 'hidden', default: category })
      expect(field(c.fields!, 'body').default).toBe(projectBodyTemplate(category, 'id'))
      expect(c.media_folder).toBe('/public/uploads/projects')
    }
  })

  it('judul koleksi menulis "Business Intelligence" lengkap', () => {
    const raw = readFileSync(configPath, 'utf8')
    expect(raw).toContain('label: Proyek — Business Intelligence')
    expect(raw).not.toMatch(/\bBI\b/)
  })

  it('koleksi satu bidang hilang', () => {
    const config = load()
    config.collections = config.collections!.filter(c => c.name !== 'projects-data-science')
    expect(checkCmsConfig(config)).toEqual([expect.stringContaining('projects-data-science: koleksi data ini belum punya form')])
  })

  it('category tidak tersembunyi atau default-nya salah', () => {
    const config = load()
    Object.assign(field(collection(config, 'projects-mobile').fields!, 'category'), { widget: 'string', default: 'web' })
    const errors = checkCmsConfig(config)
    expect(errors).toContainEqual(expect.stringContaining('projects-mobile.category: harus `widget: hidden`'))
    expect(errors).toContainEqual(expect.stringContaining('projects-mobile.category: default harus "mobile"'))
  })

  it('filter tidak cocok dengan bidang koleksi', () => {
    const config = load()
    collection(config, 'projects-ui-ux').filter = { field: 'category', value: 'web' }
    expect(checkCmsConfig(config)).toEqual([expect.stringContaining('projects-ui-ux: tambahkan `filter')])
  })

  it('template isi berbeda dari shared/project-templates.ts', () => {
    const config = load()
    field(collection(config, 'projects-data-analysis').fields!, 'body').default = '## Ringkasan\n'
    expect(checkCmsConfig(config)).toEqual([expect.stringContaining('projects-data-analysis.body: default harus template')])
  })

  it('field khusus bidang hilang, opsional, atau pilihan sub-bidang salah', () => {
    const config = load()
    const ds = collection(config, 'projects-data-science')
    const details = field(ds.fields!, 'dataScience')
    details.fields = details.fields!.filter(f => f.name !== 'metrics')
    field(ds.fields!, 'subcategory').options!.pop()
    field(collection(config, 'projects-web').fields!, 'web').required = false
    const errors = checkCmsConfig(config)
    expect(errors).toContainEqual(expect.stringContaining('projects-data-science.dataScience.metrics: field ada di schema zod'))
    expect(errors).toContainEqual(expect.stringContaining('projects-data-science.subcategory: pilihan'))
    expect(errors).toContainEqual(expect.stringContaining('projects-web.web: schema mewajibkan'))
  })

  it('objek atau link bidang lain tidak boleh ada di form', () => {
    const config = load()
    const mobile = collection(config, 'projects-mobile')
    mobile.fields!.push({ name: 'web', widget: 'object', i18n: true, fields: [] })
    field(mobile.fields!, 'links').fields!.push({ name: 'figma', widget: 'string', required: false, i18n: 'duplicate' })
    const errors = checkCmsConfig(config)
    expect(errors).toContainEqual(expect.stringContaining('projects-mobile.web: field ada di form tetapi tidak dikenal'))
    expect(errors).toContainEqual(expect.stringContaining('projects-mobile.links.figma: field ada di form tetapi tidak dikenal'))
  })

  it('field gambar bersarang di field khusus bidang ikut dicek', () => {
    const config = load()
    const ux = field(collection(config, 'projects-ui-ux').fields!, 'uiUx')
    field(field(ux.fields!, 'stages').fields!, 'images').min = 0
    expect(checkCmsConfig(config)).toEqual([expect.stringContaining('projects-ui-ux.uiUx.stages.images: min')])
  })

  it('setiap key di frontmatter proyek yang ada punya field di form koleksinya', () => {
    const config = load()
    /** Key data yang tidak punya field form = tidak terlihat dan tidak bisa diedit di admin. */
    const missing = (data: unknown, fields: CmsField[], where: string): string[] => {
      if (!data || typeof data !== 'object' || Array.isArray(data)) return []
      return Object.entries(data as Record<string, unknown>).flatMap(([key, value]) => {
        if (key === 'placeholder') return []
        const f = fields.find(x => x.name === key)
        if (!f) return [`${where}.${key}`]
        const children = f.fields ?? []
        if (Array.isArray(value)) return value.flatMap((item, i) => missing(item, children, `${where}.${key}[${i}]`))
        return missing(value, children, `${where}.${key}`)
      })
    }
    const problems: string[] = []
    for (const locale of ['id', 'en']) {
      const dir = fileURLToPath(new URL(`../../content/${locale}/projects/`, import.meta.url))
      // Folder hilang bila semua proyek dihapus lewat admin: tidak ada yang perlu dicek.
      if (!existsSync(dir)) continue
      for (const file of readdirSync(dir).filter(f => f.endsWith('.md'))) {
        const { data } = matter(readFileSync(dir + file, 'utf8'))
        const c = collection(config, projectCollectionName(data.category))
        expect(c, `${locale}/${file}`).toBeDefined()
        problems.push(...missing(data, c.fields!, `${locale}/${file}`))
      }
    }
    expect(problems).toEqual([])
  })
})
