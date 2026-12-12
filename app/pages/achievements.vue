<script setup lang="ts">
import { ACHIEVEMENT_CATEGORIES, ACHIEVEMENT_TYPES } from '~~/shared/constants'

const { t } = useI18n()
const site = useSiteConfig()
const { entries, status } = useLocalizedCollection('achievements')

const query = ref('')
const type = ref('all')
const category = ref('all')
const lightboxIndex = ref<number | null>(null)

const sorted = computed(() => [...entries.value].sort((a, b) => b.item.issuedAt.localeCompare(a.item.issuedAt)))

const searched = computed(() =>
  sorted.value.filter(({ item }) =>
    matchesQuery([item.title, item.issuer, item.credentialId, ...(item.tags ?? [])], query.value),
  ),
)

// Jumlah di tiap baris filter memperhitungkan pilihan di baris lainnya.
const typeOptions = computed(() =>
  buildFilterOptions(
    searched.value.filter(e => category.value === 'all' || e.item.category === category.value),
    ACHIEVEMENT_TYPES,
    e => e.item.type,
    value => t(`enums.achievementType.${value}`),
    t('common.all'),
  ),
)
const categoryOptions = computed(() =>
  buildFilterOptions(
    searched.value.filter(e => type.value === 'all' || e.item.type === type.value),
    ACHIEVEMENT_CATEGORIES,
    e => e.item.category,
    value => t(`enums.achievementCategory.${value}`),
    t('common.all'),
    true,
  ),
)

const visible = computed(() =>
  searched.value.filter(({ item }) =>
    (type.value === 'all' || item.type === type.value)
    && (category.value === 'all' || item.category === category.value),
  ),
)
const lightboxImages = computed(() => visible.value.map(e => e.item.image))

usePageSeo({
  title: () => t('achievementsPage.title'),
  description: () => t('achievementsPage.subtitle'),
  image: () => site.value?.seo?.ogImage,
})
</script>

<template>
  <div>
    <PageHeader
      :title="t('achievementsPage.title')"
      :subtitle="t('achievementsPage.subtitle')"
    />

    <div
      v-if="status === 'pending' && !entries.length"
      class="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
    >
      <Skeleton
        v-for="n in 3"
        :key="n"
        class="h-80 w-full"
      />
    </div>

    <EmptyState
      v-else-if="!entries.length"
      icon="award"
      :title="t('achievementsPage.empty')"
      :description="t('achievementsPage.emptyHint')"
    />

    <template v-else>
      <div class="space-y-4">
        <SearchBox
          id="achievement-search"
          v-model="query"
          :label="t('achievementsPage.searchLabel')"
          :placeholder="t('achievementsPage.searchPlaceholder')"
        />
        <div class="space-y-3">
          <div class="flex flex-wrap items-center gap-3">
            <span class="w-20 text-sm font-medium text-fg-muted">{{ t('achievementsPage.typeLabel') }}</span>
            <FilterPills
              v-model="type"
              :options="typeOptions"
              :label="t('achievementsPage.typeLabel')"
            />
          </div>
          <div
            v-if="categoryOptions.length > 2"
            class="flex flex-wrap items-center gap-3"
          >
            <span class="w-20 text-sm font-medium text-fg-muted">{{ t('achievementsPage.categoryLabel') }}</span>
            <FilterPills
              v-model="category"
              :options="categoryOptions"
              :label="t('achievementsPage.categoryLabel')"
            />
          </div>
        </div>
        <p
          class="text-sm text-fg-muted"
          aria-live="polite"
        >
          {{ t('achievementsPage.total', { n: visible.length }) }}
        </p>
      </div>

      <EmptyState
        v-if="!visible.length"
        class="mt-block"
        icon="search"
        :title="t('common.noMatch')"
        :description="t('common.noMatchHint')"
      />
      <ul
        v-else
        class="mt-block grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
      >
        <li
          v-for="(entry, i) in visible"
          :key="entry.slug"
        >
          <AchievementCard
            :item="entry.item"
            @open="lightboxIndex = i"
          />
        </li>
      </ul>

      <LazyLightbox
        v-model="lightboxIndex"
        :images="lightboxImages"
      />
    </template>
  </div>
</template>
