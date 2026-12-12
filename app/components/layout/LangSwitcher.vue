<script setup lang="ts">
import type { Locale } from '~~/types'

// Toggle ID/EN berbentuk pill. Tautan asli (bukan tombol JS) ke halaman yang sama
// di locale lain — switchLocalePath mempertahankan path, termasuk slug.
const { locale, locales, t } = useI18n()
const switchLocalePath = useSwitchLocalePath()
</script>

<template>
  <nav
    :aria-label="t('langSwitcher.label')"
    class="inline-flex h-9 items-center gap-0.5 border border-border bg-surface p-0.5 rounded-full"
  >
    <NuxtLink
      v-for="loc in locales"
      :key="loc.code"
      :to="switchLocalePath(loc.code as Locale)"
      :hreflang="loc.code"
      :lang="loc.code"
      :aria-current="loc.code === locale ? 'true' : undefined"
      :title="t(`langSwitcher.${loc.code}`)"
      class="inline-flex h-full min-w-10 items-center justify-center px-2.5 text-xs font-semibold tracking-wide rounded-full transition-colors duration-150"
      :class="loc.code === locale
        ? 'bg-accent text-accent-contrast'
        : 'text-fg-muted hover:text-fg'"
    >
      {{ loc.code.toUpperCase() }}
    </NuxtLink>
  </nav>
</template>
