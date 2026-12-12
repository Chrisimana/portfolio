<script setup lang="ts">
const { dataset } = defineProps<{
  dataset: { name: string, source?: string, url?: string, size?: string, period?: string }
}>()

const { t } = useI18n()

const rows = computed(() => [
  { key: 'name', label: t('projectDetails.datasetName'), value: dataset.name },
  { key: 'source', label: t('projectDetails.datasetSource'), value: dataset.source },
  { key: 'size', label: t('projectDetails.datasetSize'), value: dataset.size },
  { key: 'period', label: t('projectDetails.datasetPeriod'), value: dataset.period },
].filter(row => row.value))
</script>

<template>
  <div class="border border-border bg-surface p-5 rounded-[var(--radius-md)]">
    <dl class="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
      <div
        v-for="row in rows"
        :key="row.key"
        class="min-w-0"
      >
        <dt class="text-xs font-medium tracking-wide text-fg-subtle uppercase">
          {{ row.label }}
        </dt>
        <dd class="mt-0.5 break-words text-fg">
          {{ row.value }}
        </dd>
      </div>
    </dl>
    <a
      v-if="dataset.url"
      :href="dataset.url"
      target="_blank"
      rel="noopener noreferrer"
      class="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover"
    >
      {{ t('projectDetails.datasetLink') }}
      <Icon
        name="external-link"
        :size="14"
      />
    </a>
  </div>
</template>
