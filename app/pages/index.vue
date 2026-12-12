<script setup lang="ts">
import { LIMITS } from '~~/shared/constants'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const runtimeConfig = useRuntimeConfig()
const site = useSiteConfig()
const profile = useProfile()
const featuredAll = useFeaturedProjects()

const roles = computed(() => profile.value?.roles ?? [])
const badges = computed(() => homeBadges(profile.value))
const workModes = computed(() => site.value?.workModes ?? [])
const featured = computed(() => featuredAll.value.slice(0, LIMITS.homeFeaturedMax))

usePageSeo({
  // seo.title diisi → judul lengkap apa adanya; kosong → titleTemplate global memakai nama pemilik saja.
  title: () => profile.value?.seo?.title || undefined,
  absoluteTitle: () => Boolean(profile.value?.seo?.title),
  description: () => profile.value?.seo?.description || profile.value?.headline,
  image: () => site.value?.seo?.ogImage,
})

const homeUrl = computed(() => {
  const base = (runtimeConfig.public.siteUrl || '').replace(/\/$/, '')
  const path = localePath('/')
  return base ? base + path : path
})

useJsonLd(() => {
  const s = site.value
  if (!s?.name) return []
  const language = locale.value === 'en' ? 'en-US' : 'id-ID'
  return [personNode(s, homeUrl.value, roles.value), webSiteNode(s, homeUrl.value, language)]
})
</script>

<template>
  <div class="space-y-section">
    <section aria-labelledby="intro-title">
      <h1
        id="intro-title"
        class="type-h1"
      >
        {{ t('home.greeting', { name: site?.name ?? '' }) }}
      </h1>

      <ul
        v-if="profile?.location || workModes.length"
        class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 type-small text-fg-muted"
      >
        <li
          v-if="profile?.location"
          class="inline-flex items-center gap-1.5"
        >
          <Icon
            name="map-pin"
            :size="16"
            class="text-accent"
          />
          <span class="sr-only">{{ t('home.locationLabel') }}:</span>
          {{ profile.location }}
        </li>
        <li
          v-if="workModes.length"
          class="inline-flex items-center gap-1.5"
        >
          <Icon
            name="laptop"
            :size="16"
            class="text-accent"
          />
          <span class="sr-only">{{ t('home.workModesLabel') }}:</span>
          {{ workModes.map(mode => t(`enums.workMode.${mode}`)).join(' · ') }}
        </li>
      </ul>

      <p
        v-if="profile?.shortBio"
        class="mt-3 type-body"
      >
        {{ profile.shortBio }}
      </p>

      <ul
        v-if="badges.length"
        class="mt-heading flex flex-wrap gap-2"
        :aria-label="t('home.focusAreasLabel')"
      >
        <li
          v-for="(badge, i) in badges"
          :key="badge"
        >
          <Badge :variant="i === 0 ? 'accent' : 'outline'">
            {{ badge }}
          </Badge>
        </li>
      </ul>
    </section>

    <SkillsSection />

    <section aria-labelledby="featured-title">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="featured-title"
            class="type-h2"
          >
            {{ t('home.featuredTitle') }}
          </h2>
          <p class="mt-1 type-body">
            {{ t('home.featuredSubtitle') }}
          </p>
        </div>
        <Button
          v-if="featured.length"
          :to="localePath('/projects')"
          variant="secondary"
          size="sm"
        >
          {{ t('actions.viewAllProjects') }}
          <Icon
            name="arrow-right"
            :size="16"
          />
        </Button>
      </div>

      <EmptyState
        v-if="!featured.length"
        class="mt-heading"
        icon="folder-kanban"
        :title="t('home.featuredEmpty')"
      />
      <div
        v-else
        class="mt-heading"
      >
        <ProjectGrid
          :entries="featured"
          :columns="2"
        />
      </div>
    </section>
  </div>
</template>
