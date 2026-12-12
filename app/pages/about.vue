<script setup lang="ts">
const { t } = useI18n()
const site = useSiteConfig()
const profile = useProfile()
const { entries: educationEntries } = useLocalizedCollection('education')

const education = computed(() =>
  [...educationEntries.value].sort((a, b) => b.item.start.localeCompare(a.item.start)),
)
const languages = computed(() => profile.value?.languages ?? [])
const hasBio = computed(() => Boolean(profile.value?.body?.value?.length))

usePageSeo({
  title: () => t('about.title'),
  description: () => profile.value?.headline || t('about.subtitle'),
  image: () => site.value?.seo?.ogImage,
})
</script>

<template>
  <div>
    <PageHeader
      :title="t('about.title')"
      :subtitle="t('about.subtitle')"
    />

    <div class="space-y-section">
      <section aria-labelledby="bio-title">
        <h2
          id="bio-title"
          class="type-h2"
        >
          {{ t('about.bioTitle') }}
        </h2>
        <div
          v-if="profile && hasBio"
          class="content-body mt-heading"
        >
          <ContentRenderer :value="profile" />
        </div>
        <EmptyState
          v-else
          class="mt-heading"
          icon="user"
          :title="t('about.bioEmpty')"
        />
      </section>

      <section aria-labelledby="education-title">
        <h2
          id="education-title"
          class="flex items-center gap-2 type-h2"
        >
          <Icon
            name="graduation-cap"
            :size="22"
            class="text-accent"
          />
          {{ t('about.educationTitle') }}
        </h2>
        <ul
          v-if="education.length"
          class="mt-heading space-y-4"
        >
          <li
            v-for="entry in education"
            :key="entry.slug"
          >
            <EducationCard :item="entry.item" />
          </li>
        </ul>
        <EmptyState
          v-else
          class="mt-heading"
          icon="graduation-cap"
          :title="t('about.educationEmpty')"
        />
      </section>

      <section
        v-if="languages.length"
        aria-labelledby="languages-title"
      >
        <h2
          id="languages-title"
          class="flex items-center gap-2 type-h2"
        >
          <Icon
            name="languages"
            :size="22"
            class="text-accent"
          />
          {{ t('about.languagesTitle') }}
        </h2>
        <ul class="mt-heading grid grid-cols-1 gap-3 sm:grid-cols-2">
          <li
            v-for="lang in languages"
            :key="lang.name"
            class="flex items-center justify-between gap-3 border border-border bg-surface px-4 py-3 rounded-[var(--radius-md)]"
          >
            <span class="font-medium text-fg">{{ lang.name }}</span>
            <span
              v-if="lang.level"
              class="type-small text-fg-muted"
            >{{ lang.level }}</span>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
