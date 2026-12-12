<script setup lang="ts">
import type { ExperienceItem } from '~~/types'

const { item } = defineProps<{ item: ExperienceItem }>()

const { t, locale } = useI18n()
const formatDuration = useFormatDuration()
const uid = useId()
const open = ref(false)

const period = computed(() => formatPeriod(item.start, item.end, locale.value, t('common.present')))
const duration = computed(() => formatDuration(item.start, item.end))
const hasBody = computed(() => Boolean(item.body?.value?.length))
const technologies = computed(() => item.technologies ?? [])
const hasDetail = computed(() => hasBody.value || technologies.value.length > 0)
</script>

<template>
  <article class="border border-border bg-surface p-5 shadow-[var(--shadow-sm)] rounded-[var(--radius-lg)] sm:p-6">
    <div class="flex gap-4">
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
          name="building-2"
          :size="24"
        />
      </span>

      <div class="min-w-0 flex-1">
        <h3 class="text-lg leading-snug font-semibold text-fg">
          {{ item.position }}
        </h3>
        <p class="mt-0.5 text-fg">
          {{ item.organization }}<span
            v-if="item.location"
            class="text-fg-muted"
          > · {{ item.location }}</span>
        </p>
        <p class="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-fg-muted">
          <Icon
            name="calendar"
            :size="15"
          />
          <span>{{ period }}</span>
          <span aria-hidden="true">·</span>
          <span class="font-medium text-fg">{{ duration }}</span>
        </p>
        <div class="mt-3 flex flex-wrap gap-2">
          <Badge variant="accent">
            {{ t(`enums.experienceType.${item.type}`) }}
          </Badge>
          <Badge
            v-if="item.mode"
            variant="outline"
          >
            {{ t(`enums.workMode.${item.mode}`) }}
          </Badge>
        </div>
      </div>
    </div>

    <template v-if="hasDetail">
      <button
        type="button"
        class="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover"
        :aria-expanded="open"
        :aria-controls="`${uid}-detail`"
        @click="open = !open"
      >
        {{ open ? t('experiencePage.hideDetail') : t('experiencePage.showDetail') }}
        <Icon
          name="chevron-down"
          :size="16"
          class="transition-transform duration-200"
          :class="open ? 'rotate-180' : ''"
        />
      </button>
      <div
        v-show="open"
        :id="`${uid}-detail`"
        class="mt-4 border-t border-border pt-4"
      >
        <div
          v-if="hasBody"
          class="content-body text-sm"
        >
          <ContentRenderer :value="item" />
        </div>
        <div
          v-if="technologies.length"
          :class="hasBody ? 'mt-4' : ''"
        >
          <p class="mb-2 text-xs font-semibold tracking-wide text-fg-muted uppercase">
            {{ t('experiencePage.technologies') }}
          </p>
          <TechChips :slugs="technologies" />
        </div>
      </div>
    </template>
  </article>
</template>
