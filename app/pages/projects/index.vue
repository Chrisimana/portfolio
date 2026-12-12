<script setup lang="ts">
import { LIMITS, PROJECT_SUBCATEGORIES } from '~~/shared/constants'
import type { ProjectCategoryValue } from '~~/shared/constants'
import { mapLegacyCategory } from '~~/shared/project'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const site = useSiteConfig()
const entries = useProjectList()
const categories = useFilledCategories()
const { query: searchQuery, debounced: searchTerm, matchedSlugs, isSearching, status: searchStatus } = useProjectSearch()

function updateQuery(patch: Record<string, string | undefined>): void {
  const query: Record<string, string> = {}
  for (const [key, value] of Object.entries({ ...route.query, ...patch })) {
    if (typeof value === 'string' && value) query[key] = value
  }
  router.push({ path: route.path, query })
}

const activeCategory = computed({
  // Menerima juga kategori lama (`?category=WEB`) dari tautan yang sudah tersebar.
  get: () => mapLegacyCategory(route.query.category) ?? 'all',
  // Ganti bidang = sub-bidang lama tidak berlaku lagi.
  set: value => updateQuery({ category: value === 'all' ? undefined : value, sub: undefined, page: undefined }),
})

/** Sub-bidang yang terisi di bidang aktif (urutan PROJECT_SUBCATEGORIES; `other` = abjad). */
const subcategories = computed(() => {
  const category = activeCategory.value
  if (category === 'all') return []
  const present = new Set(entries.value.filter(e => e.project.category === category).map(e => e.project.subcategory))
  if (category === 'other') return [...present].sort((a, b) => a.localeCompare(b))
  return PROJECT_SUBCATEGORIES[category as Exclude<ProjectCategoryValue, 'other'>].filter(sub => present.has(sub))
})

const activeSub = computed({
  get: () => {
    const raw = route.query.sub
    return typeof raw === 'string' && subcategories.value.includes(raw) ? raw : 'all'
  },
  set: value => updateQuery({ sub: value === 'all' ? undefined : value, page: undefined }),
})

const sortMode = computed({
  get: () => normalizeSortMode(route.query.sort),
  set: value => updateQuery({ sort: value === 'newest' ? undefined : value, page: undefined }),
})

const currentPage = computed(() => {
  const raw = Number.parseInt(String(route.query.page ?? '1'), 10)
  return Number.isFinite(raw) && raw > 0 ? raw : 1
})

// Pencarian mempersempit dulu, lalu filter kategori, lalu sort, lalu page.
const searchScoped = computed(() =>
  matchedSlugs.value === null
    ? entries.value
    : entries.value.filter(entry => matchedSlugs.value!.has(entry.slug)),
)

const categoryScoped = computed(() =>
  activeCategory.value === 'all'
    ? searchScoped.value
    : searchScoped.value.filter(entry => entry.project.category === activeCategory.value),
)

const filtered = computed(() =>
  activeSub.value === 'all'
    ? categoryScoped.value
    : categoryScoped.value.filter(entry => entry.project.subcategory === activeSub.value),
)

// Jumlah per kategori mengikuti hasil pencarian, agar angka di pill selalu jujur.
const categoryOptions = computed(() =>
  buildFilterOptions(
    searchScoped.value,
    categories.value,
    entry => entry.project.category,
    category => t(`category.${category}`),
    t('projects.filterAll'),
  ),
)

const subOptions = computed(() => {
  const category = activeCategory.value as ProjectCategoryValue
  return buildFilterOptions(
    categoryScoped.value,
    subcategories.value,
    entry => entry.project.subcategory,
    sub => subcategoryLabel({ category, subcategory: sub }, t),
    t('projects.subFilterAll', { category: t(`category.${category}`) }),
  )
})

const sorted = computed(() => sortProjectEntries(filtered.value, sortMode.value))

const totalPages = computed(() => Math.max(1, Math.ceil(sorted.value.length / LIMITS.projectsPerPage)))

const paged = computed(() => {
  const start = (currentPage.value - 1) * LIMITS.projectsPerPage
  return sorted.value.slice(start, start + LIMITS.projectsPerPage)
})

// Index masih dimuat sementara ada kata kunci -> skeleton, jangan tampilkan daftar penuh yang keliru.
const showSkeleton = computed(() => isSearching.value && searchStatus.value === 'loading')

function pageTo(page: number) {
  const query = { ...route.query } as Record<string, string>
  if (page <= 1) delete query.page
  else query.page = String(page)
  return { path: route.path, query }
}

usePageSeo({
  title: () => t('projects.listTitle'),
  description: () => t('projects.metaDescription'),
  image: () => site.value?.seo?.ogImage,
})

const paginationLinks = computed(() => {
  const list: { rel: string, href: string }[] = []
  if (currentPage.value > 1) {
    list.push({ rel: 'prev', href: router.resolve(pageTo(currentPage.value - 1)).href })
  }
  if (currentPage.value < totalPages.value) {
    list.push({ rel: 'next', href: router.resolve(pageTo(currentPage.value + 1)).href })
  }
  // unhead v2 salah mempersempit tipe `rel` untuk <link>; `prev`/`next` sah per spec HTML.
  return list as unknown as { rel: 'canonical', href: string }[]
})
useHead({ link: paginationLinks })
</script>

<template>
  <div>
    <PageHeader
      :title="t('projects.listTitle')"
      :subtitle="t('projects.subtitle')"
    />

    <EmptyState
      v-if="!entries.length"
      icon="folder-kanban"
      :title="t('projects.empty')"
    />

    <template v-else>
      <div class="space-y-4">
        <ProjectSearch
          v-model="searchQuery"
          :status="searchStatus"
        />

        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="space-y-3">
            <FilterPills
              v-if="shouldRenderCategoryFilter(categories)"
              v-model="activeCategory"
              :options="categoryOptions"
              :label="t('projects.filterLabel')"
            />
            <!-- Tingkat kedua: hanya bila bidang dipilih dan punya ≥ 2 sub-bidang terisi. -->
            <FilterPills
              v-if="shouldRenderCategoryFilter(subcategories)"
              v-model="activeSub"
              :options="subOptions"
              :label="t('projects.subFilterLabel')"
              size="sm"
            />
          </div>

          <label class="flex items-center gap-2 text-sm text-fg-muted">
            <span>{{ t('projects.sortLabel') }}</span>
            <select
              v-model="sortMode"
              class="h-9 border border-border bg-surface px-2 text-fg rounded-[var(--radius-sm)]"
            >
              <option value="newest">{{ t('projects.sortNewest') }}</option>
              <option value="oldest">{{ t('projects.sortOldest') }}</option>
              <option value="title">{{ t('projects.sortTitle') }}</option>
            </select>
          </label>
        </div>
      </div>

      <ul
        v-if="showSkeleton"
        class="mt-block grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
      >
        <li
          v-for="n in 6"
          :key="n"
          class="overflow-hidden border border-border rounded-[var(--radius-md)]"
        >
          <Skeleton
            class="aspect-[16/9] w-full"
            rounded="sm"
          />
          <div class="space-y-2 p-5">
            <Skeleton class="h-4 w-1/3" />
            <Skeleton class="h-4 w-2/3" />
            <Skeleton class="h-3 w-full" />
          </div>
        </li>
      </ul>

      <template v-else>
        <EmptyState
          v-if="!paged.length && isSearching"
          class="mt-block"
          icon="search"
          :title="t('projects.searchNoMatch', { query: searchTerm })"
        />
        <EmptyState
          v-else-if="!paged.length"
          class="mt-block"
          icon="folder-kanban"
          :title="t('projects.noMatch')"
        />

        <template v-else>
          <div class="mt-block">
            <!-- h1 daftar ini langsung menaungi kartu, jadi judul kartu = h2. -->
            <ProjectGrid
              :entries="paged"
              :heading-level="2"
              priority-first
            />
          </div>

          <div
            v-if="totalPages > 1"
            class="mt-block"
          >
            <Pagination
              :page="currentPage"
              :total="totalPages"
              :to="pageTo"
            />
          </div>
        </template>
      </template>
    </template>
  </div>
</template>
