<script setup lang="ts">
import type { BlogItem } from '~~/types'

const { item, slug, fallback = false } = defineProps<{ item: BlogItem, slug: string, fallback?: boolean }>()
const { t, locale } = useI18n()
const localePath = useLocalePath()

/** Artikel di Medium/platform lain: kartu membuka link luar, bukan halaman detail. */
const external = computed(() => item.externalUrl || undefined)
</script>

<template>
  <article class="group relative flex h-full flex-col overflow-hidden border border-border bg-surface rounded-[var(--radius-md)] transition-[box-shadow,transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-fg-subtle/40 hover:shadow-[var(--shadow-lift)]">
    <div
      v-if="item.cover"
      class="aspect-[16/9] overflow-hidden bg-surface-2"
    >
      <NuxtImg
        :src="item.cover.src"
        :alt="item.cover.alt"
        :width="640"
        :height="360"
        sizes="xs:100vw sm:50vw lg:400px"
        loading="lazy"
        class="size-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
      />
    </div>
    <div class="flex flex-1 flex-col p-5">
      <p class="flex items-center gap-2 type-small text-fg-muted">
        <time :datetime="item.date">{{ formatFullDate(item.date, locale) }}</time>
        <span
          v-if="fallback"
          class="border border-border px-1.5 py-0.5 text-micro font-semibold rounded-[var(--radius-sm)]"
          :title="t('fallback.cardBadgeLabel')"
        >{{ t('fallback.cardBadge') }}</span>
        <Badge
          v-if="external"
          :pill="false"
          variant="accent"
        >
          {{ t(`enums.blogPlatform.${item.platform ?? 'medium'}`) }}
        </Badge>
      </p>
      <h2 class="mt-2 type-h3">
        <a
          v-if="external"
          :href="external"
          target="_blank"
          rel="noopener noreferrer"
          class="after:absolute after:inset-0"
        >
          {{ item.title }}
          <Icon
            name="external-link"
            :size="14"
            class="ml-1 inline-block align-[-0.125em] text-fg-muted"
          />
          <span class="sr-only">{{ t('a11y.opensInNewTab') }}</span>
        </a>
        <NuxtLink
          v-else
          :to="localePath(`/blog/${slug}`)"
          class="after:absolute after:inset-0"
        >
          {{ item.title }}
        </NuxtLink>
      </h2>
      <p class="mt-1 line-clamp-2 type-small text-fg-muted">
        {{ item.summary }}
      </p>
      <ul
        v-if="item.tags?.length"
        class="mt-auto flex flex-wrap gap-1.5 pt-4"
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
    </div>
  </article>
</template>
