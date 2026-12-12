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
    <NuxtImg
      v-if="item.logo"
      :src="item.logo"
      alt=""
      width="56"
      height="56"
      densities="x1 x2"
      loading="lazy"
      class="size-14 shrink-0 border border-border bg-surface-2 object-contain p-1 rounded-[var(--radius-md)]"
    />
    <span
      v-else
      aria-hidden="true"
      class="inline-flex size-14 shrink-0 items-center justify-center bg-accent-soft text-accent rounded-[var(--radius-md)]"
    >
      <Icon
        name="graduation-cap"
        :size="24"
      />
    </span>

    <div class="min-w-0 flex-1">
      <h3 class="text-lg leading-snug font-semibold text-fg">
        {{ item.institution }}
      </h3>
      <p
        v-if="subtitle"
        class="mt-0.5 text-fg"
      >
        {{ subtitle }}
      </p>
      <ul class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-fg-muted">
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
        class="content-body mt-3 text-sm"
      >
        <ContentRenderer :value="item" />
      </div>
    </div>
  </article>
</template>
