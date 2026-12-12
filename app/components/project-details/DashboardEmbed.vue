<script setup lang="ts">
/**
 * Embed dashboard publik (Power BI / Tableau Public / Looker Studio) dalam
 * iframe responsif yang lazy-load. Domainnya dibatasi schema dan `frame-src`
 * di public/_headers. Tombol "Buka di tab baru" = cadangan bila iframe diblokir.
 */
const { url, title } = defineProps<{ url: string, title: string }>()

const { t } = useI18n()
</script>

<template>
  <div>
    <div class="aspect-video overflow-hidden border border-border bg-surface-2 rounded-[var(--radius-md)]">
      <iframe
        :src="url"
        :title="t('projectDetails.embedTitle', { title })"
        loading="lazy"
        allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"
        class="size-full border-0"
      />
    </div>
    <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm text-fg-subtle">
        {{ t('projectDetails.embedNote') }}
      </p>
      <Button
        variant="secondary"
        :href="url"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icon
          name="external-link"
          :size="16"
        />
        {{ t('projectDetails.openInNewTab') }}
      </Button>
    </div>
  </div>
</template>
