<script setup lang="ts">
const { t } = useI18n()
const site = useSiteConfig()
const { entries } = useLocalizedCollection('blog', ['title', 'date', 'cover', 'summary', 'tags', 'externalUrl', 'platform'])
const query = ref('')

const posts = computed(() =>
  [...entries.value]
    .sort((a, b) => b.item.date.localeCompare(a.item.date))
    .filter(({ item }) => matchesQuery([item.title, item.summary, ...(item.tags ?? [])], query.value)),
)

usePageSeo({
  title: () => t('blogPage.title'),
  description: () => t('blogPage.subtitle'),
  image: () => site.value?.seo?.ogImage,
})
</script>

<template>
  <div>
    <PageHeader
      :title="t('blogPage.title')"
      :subtitle="t('blogPage.subtitle')"
    />

    <EmptyState
      v-if="!entries.length"
      icon="notebook-pen"
      :title="t('blogPage.empty')"
      :description="t('blogPage.emptyHint')"
    />

    <template v-else>
      <SearchBox
        id="blog-search"
        v-model="query"
        :label="t('blogPage.searchLabel')"
        :placeholder="t('blogPage.searchPlaceholder')"
      />
      <EmptyState
        v-if="!posts.length"
        class="mt-block"
        icon="search"
        :title="t('common.noMatch')"
        :description="t('common.noMatchHint')"
      />
      <ul
        v-else
        class="mt-block grid grid-cols-1 gap-6 sm:grid-cols-2"
      >
        <li
          v-for="entry in posts"
          :key="entry.slug"
        >
          <PostCard
            :item="entry.item"
            :slug="entry.slug"
            :fallback="entry.fallback"
          />
        </li>
      </ul>
    </template>
  </div>
</template>
