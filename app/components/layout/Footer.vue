<script setup lang="ts">
const { t } = useI18n()
const site = useSiteConfig()

// Situs statis, tak pernah re-render setelah build — jadi tahun ini beku ke tahun prerender.
const year = new Date().getFullYear()
</script>

<template>
  <footer class="page-container pb-10">
    <div class="border-t border-border pt-6 text-sm text-fg-muted">
      <p>{{ t('footer.copyright', { year, name: site?.name ?? '' }) }}</p>
    </div>
  </footer>
</template>
