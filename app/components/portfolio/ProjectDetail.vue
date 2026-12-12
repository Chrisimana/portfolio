<script setup lang="ts">
import type { IconName } from '~/components/ui/iconRegistry'
import type { ProjectItem } from '~~/types'

const { project, fallback } = defineProps<{ project: ProjectItem, fallback: boolean }>()

const { t, locale } = useI18n()
const localePath = useLocalePath()

const statusVariant = computed(() => {
  switch (project.status) {
    case 'COMPLETED': return 'success' as const
    case 'IN_PROGRESS': return 'warning' as const
    default: return 'neutral' as const
  }
})

/** Cover selalu slide pertama, lalu galeri. */
const slides = computed(() => [project.cover, ...(project.gallery ?? [])])

interface LinkButton {
  key: string
  href: string
  icon: IconName
  label: string
  primary?: boolean
}

/** Tombol pertama (jenis tautan utama bidangnya) dijadikan tombol primer. */
const links = computed<LinkButton[]>(() => [
  ...orderedProjectLinks(project.links, project.category).map((link, i) => ({
    key: link.key,
    href: link.href,
    icon: PROJECT_LINK_ICONS[link.key],
    label: t(`project.linkType.${link.key}`),
    primary: i === 0,
  })),
  ...(project.links?.other ?? []).map((o, i) => ({ key: `other-${i}`, href: o.url, icon: 'link' as const, label: o.label })),
])
</script>

<template>
  <article class="mx-auto max-w-3xl">
    <NuxtLink
      :to="localePath('/projects')"
      class="inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted hover:text-fg"
    >
      <Icon
        name="arrow-left"
        :size="16"
      />
      {{ t('project.backToList') }}
    </NuxtLink>

    <p
      v-if="fallback"
      class="mt-6 flex items-start gap-2 border border-border bg-surface-2 px-4 py-3 text-sm text-fg-muted rounded-[var(--radius-md)]"
    >
      <Icon
        name="circle-alert"
        :size="16"
        class="mt-0.5 shrink-0"
      />
      {{ t('fallback.detailBanner') }}
    </p>

    <div class="mt-6 flex flex-wrap items-center gap-2">
      <Badge variant="accent">
        {{ t(`category.${project.category}`) }}
      </Badge>
      <Badge variant="outline">
        {{ subcategoryLabel(project, t) }}
      </Badge>
      <Badge
        :variant="statusVariant"
        dot
      >
        {{ t(`status.${project.status}`) }}
      </Badge>
      <Badge
        v-if="project.featured"
        variant="outline"
      >
        {{ t('project.featured') }}
      </Badge>
    </div>

    <h1 class="mt-4 text-h1 font-semibold text-fg">
      {{ project.title }}
    </h1>
    <p class="mt-3 text-lg text-fg-muted">
      {{ project.shortDescription }}
    </p>

    <dl class="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
      <div
        v-if="project.role"
        class="flex items-center gap-1.5"
      >
        <dt class="text-fg-muted">
          <Icon
            name="user"
            :size="15"
            class="inline align-[-2px]"
          />
          {{ t('project.role') }}:
        </dt>
        <dd class="font-medium text-fg">
          {{ project.role }}
        </dd>
      </div>
      <div class="flex items-center gap-1.5">
        <dt class="text-fg-muted">
          <Icon
            name="users"
            :size="15"
            class="inline align-[-2px]"
          />
          {{ t('project.projectType') }}:
        </dt>
        <dd class="font-medium text-fg">
          {{ t(`projectType.${project.projectType}`) }}
        </dd>
      </div>
      <div class="flex items-center gap-1.5">
        <dt class="text-fg-muted">
          <Icon
            name="calendar"
            :size="15"
            class="inline align-[-2px]"
          />
          {{ t('project.period') }}:
        </dt>
        <dd class="font-medium text-fg">
          <time :datetime="project.start">{{ formatMonthYear(project.start, locale) }}</time>
          –
          <time
            v-if="project.end"
            :datetime="project.end"
          >{{ formatMonthYear(project.end, locale) }}</time>
          <template v-else>
            {{ t('common.present') }}
          </template>
        </dd>
      </div>
    </dl>

    <div
      v-if="links.length"
      class="mt-6 flex flex-wrap gap-3"
    >
      <Button
        v-for="link in links"
        :key="link.key"
        :variant="link.primary ? 'primary' : 'secondary'"
        :href="link.href"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icon
          :name="link.icon"
          :size="16"
        />
        {{ link.label }}
      </Button>
    </div>

    <GallerySlider
      class="mt-8"
      :images="slides"
      :label="t('project.galleryLabel', { title: project.title })"
      priority-first
    />

    <ProjectDetailSections :project="project" />

    <div class="content-body mt-10">
      <ContentRenderer :value="project" />
    </div>

    <section
      v-if="project.technologies.length"
      class="mt-12"
      aria-labelledby="tech-title"
    >
      <h2
        id="tech-title"
        class="text-h3 font-semibold text-fg"
      >
        {{ t('project.technologies') }}
      </h2>
      <TechChips
        class="mt-4"
        :slugs="project.technologies"
        size="md"
      />
    </section>
  </article>
</template>
