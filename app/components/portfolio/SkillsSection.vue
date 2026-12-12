<script setup lang="ts">
import type { FilterOption } from '~/components/ui/FilterPills.vue'

// Keahlian di Beranda: teknologi bertanda `main`, filter pill per kategori beserta jumlah, chip berlogo.
const { t } = useI18n()
const { main: technologies, groups } = useTechnologies()

const active = ref('all')

const options = computed<FilterOption[]>(() => [
  { value: 'all', label: t('home.filterAll'), count: technologies.value.length },
  ...groups.value.map(group => ({
    value: group.category,
    label: t(`enums.techCategory.${group.category}`),
    count: group.items.length,
  })),
])

const visible = computed(() =>
  active.value === 'all' ? technologies.value : technologies.value.filter(tech => tech.category === active.value),
)
</script>

<template>
  <section aria-labelledby="skills-title">
    <h2
      id="skills-title"
      class="text-h3 font-semibold text-fg"
    >
      {{ t('home.skillsTitle') }}
    </h2>
    <p class="mt-1 text-fg-muted">
      {{ t('home.skillsSubtitle') }}
    </p>

    <EmptyState
      v-if="!technologies.length"
      class="mt-6"
      :title="t('home.skillsEmpty')"
    />

    <template v-else>
      <FilterPills
        v-if="groups.length > 1"
        v-model="active"
        class="mt-6"
        :options="options"
        :label="t('home.skillsFilterLabel')"
      />

      <ul class="mt-6 flex flex-wrap gap-2.5">
        <li
          v-for="tech in visible"
          :key="tech.slug"
          class="inline-flex items-center gap-2 border border-border bg-surface py-1.5 pr-3.5 pl-2 text-sm font-medium text-fg rounded-full"
        >
          <img
            v-if="tech.logo"
            :src="tech.logo"
            alt=""
            width="20"
            height="20"
            loading="lazy"
            decoding="async"
            class="size-5 shrink-0 object-contain"
          >
          <span
            v-else
            aria-hidden="true"
            class="inline-flex size-5 shrink-0 items-center justify-center bg-surface-2 text-[10px] font-semibold text-fg-muted rounded-full"
          >{{ tech.name.charAt(0).toUpperCase() }}</span>
          {{ tech.name }}
        </li>
      </ul>
    </template>
  </section>
</template>
