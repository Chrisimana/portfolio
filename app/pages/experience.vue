<script setup lang="ts">
import type { TabItem } from '~/components/ui/Tabs.vue'
import { EXPERIENCE_GROUPS } from '~~/shared/constants'

const { t } = useI18n()
const site = useSiteConfig()
const { entries, status } = useLocalizedCollection('experience')

/** Terbaru dulu: yang masih berjalan di atas, lalu menurut tanggal mulai. */
const sorted = computed(() =>
  [...entries.value].sort((a, b) => {
    const endA = a.item.end ?? '9999-12-31'
    const endB = b.item.end ?? '9999-12-31'
    return endB.localeCompare(endA) || b.item.start.localeCompare(a.item.start)
  }),
)

const byGroup = computed(() =>
  Object.fromEntries(EXPERIENCE_GROUPS.map(group => [group, sorted.value.filter(e => e.item.group === group)])),
)

const tabs = computed<TabItem[]>(() =>
  EXPERIENCE_GROUPS.map(group => ({
    id: group,
    label: `${t(`enums.experienceGroup.${group}`)} (${byGroup.value[group]?.length ?? 0})`,
  })),
)

// Buka tab pertama yang berisi.
const activeTab = ref<string>(EXPERIENCE_GROUPS[0])
watch(byGroup, (groups) => {
  if (!groups[activeTab.value]?.length) {
    activeTab.value = EXPERIENCE_GROUPS.find(g => groups[g]?.length) ?? EXPERIENCE_GROUPS[0]
  }
}, { immediate: true })

usePageSeo({
  title: () => t('experiencePage.title'),
  description: () => t('experiencePage.subtitle'),
  image: () => site.value?.seo?.ogImage,
})
</script>

<template>
  <div>
    <PageHeader
      :title="t('experiencePage.title')"
      :subtitle="t('experiencePage.subtitle')"
    />

    <div
      v-if="status === 'pending' && !entries.length"
      class="space-y-4"
    >
      <Skeleton
        v-for="n in 3"
        :key="n"
        class="h-36 w-full"
      />
    </div>

    <EmptyState
      v-else-if="!entries.length"
      icon="briefcase"
      :title="t('experiencePage.empty')"
      :description="t('experiencePage.emptyHint')"
    />

    <Tabs
      v-else
      v-model="activeTab"
      :tabs="tabs"
    >
      <template
        v-for="group in EXPERIENCE_GROUPS"
        :key="group"
        #[group]
      >
        <ul
          v-if="byGroup[group]?.length"
          class="space-y-4"
        >
          <li
            v-for="entry in byGroup[group]"
            :key="entry.slug"
          >
            <ExperienceCard :item="entry.item" />
          </li>
        </ul>
        <EmptyState
          v-else
          icon="briefcase"
          :title="t('experiencePage.emptyGroup')"
        />
      </template>
    </Tabs>
  </div>
</template>
