import { queryCollection } from '@nuxt/content/server'

/**
 * Pengaturan situs + profil sebagai JSON statis (diprerender). Dipakai klien
 * bila data tidak ada di payload, mis. di halaman 404 (cangkang SPA tanpa
 * payload). Dump database konten sengaja tidak ikut di dist, jadi query
 * koleksi dari klien tidak bisa dipakai di produksi.
 */
export default defineEventHandler(async (event) => {
  const [site, profile] = await Promise.all([
    queryCollection(event, 'site').first(),
    queryCollection(event, 'profile').all(),
  ])
  return { site, profile }
})
