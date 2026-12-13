<script setup lang="ts">
import type { TabItem } from '~/components/ui/Tabs.vue'
import { EXPERIENCE_GROUPS } from '~~/shared/constants'
import type { ExperienceGroup } from '~~/shared/constants'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const site = useSiteConfig()
const { entries, status } = useLocalizedCollection('experience')

/** Terbaru dulu: yang masih berjalan di atas, lalu tanggal mulai terbaru (lihat utils/timeline). */
const sorted = computed(() => sortNewestFirst(entries.value, e => e.item))

const byGroup = computed(() =>
  Object.fromEntries(EXPERIENCE_GROUPS.map(group => [group, sorted.value.filter(e => e.item.group === group)])) as
  Record<ExperienceGroup, typeof sorted.value>,
)

/** Hanya kelompok yang berisi; tab kosong tidak ditampilkan. */
const groups = computed(() => EXPERIENCE_GROUPS.filter(group => byGroup.value[group].length))

const tabs = computed<TabItem[]>(() =>
  groups.value.map(group => ({
    id: group,
    label: `${t(`enums.experienceGroup.${group}`)} (${byGroup.value[group].length})`,
  })),
)

/*
 * Tab aktif DITURUNKAN dari data (computed), bukan di-set lewat watch: saat prerender data baru
 * tersedia setelah setup, sehingga watch membuat HTML server menandai tab yang salah.
 * `?tab=` dibaca setelah mount agar HTML prerender (tanpa query) dan hydration selalu sama.
 * Tab yang diminta kosong/tidak dikenal → tab pertama yang berisi.
 */
const requested = ref<string>()
onMounted(() => {
  const tab = route.query.tab
  if (typeof tab === 'string') requested.value = tab
})
const activeTab = computed<string>({
  get: () => {
    const wanted = requested.value
    return wanted && (groups.value as string[]).includes(wanted) ? wanted : (groups.value[0] ?? EXPERIENCE_GROUPS[0])
  },
  set: (tab) => {
    requested.value = tab
    router.replace({ query: { ...route.query, tab } })
  },
})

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

    <ul
      v-else-if="groups.length === 1"
      class="space-y-4"
    >
      <!-- Hanya satu kelompok berisi: tanpa baris tab. -->
      <li
        v-for="entry in byGroup[groups[0]!]"
        :key="entry.slug"
      >
        <ExperienceCard :item="entry.item" />
      </li>
    </ul>

    <Tabs
      v-else
      v-model="activeTab"
      :tabs="tabs"
    >
      <template
        v-for="group in groups"
        :key="group"
        #[group]
      >
        <ul class="space-y-4">
          <li
            v-for="entry in byGroup[group]"
            :key="entry.slug"
          >
            <ExperienceCard :item="entry.item" />
          </li>
        </ul>
      </template>
    </Tabs>
  </div>
</template>
