<script setup lang="ts">
import type { EducationItem } from '~~/types'

const { item } = defineProps<{ item: EducationItem }>()

const { t, locale } = useI18n()
const period = computed(() => formatPeriod(item.start, item.end, locale.value, t('common.present')))
const subtitle = computed(() => [item.degree, item.major].filter(Boolean).join(' · '))
const hasBody = computed(() => Boolean(item.body?.value?.length))
</script>

<template>
  <article class="flex gap-4 border border-border bg-surface p-5 shadow-[var(--shadow-sm)] rounded-[var(--radius-lg)] sm:p-6">
    <LogoTile
      :src="item.logo"
      icon="graduation-cap"
    />

    <div class="min-w-0 flex-1">
      <h3 class="type-h3">
        {{ item.institution }}
      </h3>
      <p
        v-if="subtitle"
        class="mt-0.5 text-fg"
      >
        {{ subtitle }}
      </p>
      <ul class="mt-2 flex flex-wrap gap-x-4 gap-y-1 type-small text-fg-muted">
        <li>{{ period }}</li>
        <li v-if="item.location">
          {{ item.location }}
        </li>
        <li v-if="item.gpa">
          {{ t('about.gpa') }}: {{ item.gpa }}
        </li>
      </ul>
      <div
        v-if="hasBody"
        class="content-body mt-3"
      >
        <ContentRenderer :value="item" />
      </div>
    </div>
  </article>
</template>
