<script setup lang="ts">
import type { AchievementItem } from '~~/types'

const { item } = defineProps<{ item: AchievementItem }>()
const emit = defineEmits<{ open: [] }>()

const { t, locale } = useI18n()
const issued = computed(() => t('achievementsPage.issuedOn', { date: formatMonthYear(item.issuedAt, locale.value) }))
</script>

<template>
  <article class="flex h-full flex-col overflow-hidden border border-border bg-surface rounded-[var(--radius-md)]">
    <button
      type="button"
      class="group relative block aspect-[4/3] cursor-zoom-in overflow-hidden bg-surface-2"
      :aria-label="t('achievementsPage.openImage', { title: item.title })"
      @click="emit('open')"
    >
      <NuxtImg
        :src="item.image.src"
        :alt="item.image.alt"
        :width="640"
        :height="480"
        fit="inside"
        sizes="xs:100vw sm:50vw lg:400px"
        loading="lazy"
        class="size-full object-contain p-3 transition-transform duration-200 group-hover:scale-[1.02]"
      />
      <span
        aria-hidden="true"
        class="absolute top-2 right-2 inline-flex size-8 items-center justify-center bg-black/55 text-white opacity-0 rounded-full transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <Icon
          name="zoom-in"
          :size="16"
        />
      </span>
    </button>

    <div class="flex flex-1 flex-col p-5">
      <div class="flex flex-wrap items-center gap-2">
        <Badge variant="accent">
          {{ t(`enums.achievementType.${item.type}`) }}
        </Badge>
        <Badge variant="outline">
          {{ t(`enums.achievementCategory.${item.category}`) }}
        </Badge>
      </div>
      <h2 class="mt-3 text-base leading-snug font-semibold text-fg">
        {{ item.title }}
      </h2>
      <p class="mt-1 text-sm text-fg">
        {{ item.issuer }}
      </p>
      <p
        v-if="item.credentialId"
        class="mt-1 font-mono text-xs break-all text-fg-muted"
      >
        {{ t('achievementsPage.credentialId') }}: {{ item.credentialId }}
      </p>
      <ul
        v-if="item.tags?.length"
        class="mt-3 flex flex-wrap gap-1.5"
      >
        <li
          v-for="tag in item.tags"
          :key="tag"
        >
          <Badge :pill="false">
            #{{ tag }}
          </Badge>
        </li>
      </ul>
      <div class="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
        <p class="text-xs text-fg-muted">
          <time :datetime="item.issuedAt">{{ issued }}</time>
        </p>
        <Button
          v-if="item.credentialUrl"
          size="sm"
          variant="secondary"
          :href="item.credentialUrl"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="t('achievementsPage.verifyLabel', { title: item.title })"
        >
          <Icon
            name="badge-check"
            :size="15"
          />
          {{ t('achievementsPage.verify') }}
        </Button>
      </div>
    </div>
  </article>
</template>
