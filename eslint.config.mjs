// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

// Aturan dasar berasal dari @nuxt/eslint.
export default withNuxt({
  // Folder runtime ekstensi editor (tidak dilacak git), bukan kode proyek.
  ignores: ['.github/modernize/**'],
})
