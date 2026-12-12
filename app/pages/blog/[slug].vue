<script setup lang="ts">
const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const slug = computed(() => String(route.params.slug))

const { data } = await useLocalizedDetail('blog', slug)

const idItem = computed(() => (data.value?.id?.published ? data.value.id : null))
const enItem = computed(() => (data.value?.en?.published ? data.value.en : null))

if (!idItem.value) {
  throw createError({ statusCode: 404, statusMessage: 'Post not found', fatal: true })
}

const isFallback = computed(() => locale.value === 'en' && !enItem.value)
const item = computed(() => (locale.value === 'en' && enItem.value ? enItem.value : idItem.value))
const availableLocales = computed(() => (enItem.value ? ['id', 'en'] : ['id']))

usePageSeo({
  title: () => item.value?.title,
  description: () => item.value?.summary,
  image: () => item.value?.cover?.src,
  imageAlt: () => item.value?.cover?.alt,
  type: 'article',
  availableLocales,
})
</script>

<template>
  <article
    v-if="item"
    class="mx-auto max-w-3xl"
  >
    <NuxtLink
      :to="localePath('/blog')"
      class="inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted hover:text-fg"
    >
      <Icon
        name="arrow-left"
        :size="16"
      />
      {{ t('blogPage.backToList') }}
    </NuxtLink>

    <p
      v-if="isFallback"
      class="mt-6 flex items-start gap-2 border border-border bg-surface-2 px-4 py-3 text-sm text-fg-muted rounded-[var(--radius-md)]"
    >
      <Icon
        name="circle-alert"
        :size="16"
        class="mt-0.5 shrink-0"
      />
      {{ t('fallback.detailBanner') }}
    </p>

    <p class="mt-6 text-sm text-fg-muted">
      <time :datetime="item.date">{{ formatFullDate(item.date, locale) }}</time>
    </p>
    <h1 class="mt-2 text-h1 font-semibold text-fg">
      {{ item.title }}
    </h1>
    <p class="mt-3 text-lg text-fg-muted">
      {{ item.summary }}
    </p>
    <ul
      v-if="item.tags?.length"
      class="mt-4 flex flex-wrap gap-1.5"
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

    <NuxtImg
      v-if="item.cover"
      :src="item.cover.src"
      :alt="item.cover.alt"
      :width="1200"
      :height="675"
      sizes="xs:100vw lg:768px"
      preload
      loading="eager"
      fetchpriority="high"
      class="mt-8 aspect-[16/9] w-full border border-border object-cover rounded-[var(--radius-lg)]"
    />

    <div class="content-body mt-10">
      <ContentRenderer :value="item" />
    </div>
  </article>
</template>
