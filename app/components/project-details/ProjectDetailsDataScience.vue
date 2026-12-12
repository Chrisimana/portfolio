<script setup lang="ts">
import type { ProjectItem } from '~~/types'

const { details } = defineProps<{ details: NonNullable<ProjectItem['dataScience']> }>()
const { t } = useI18n()
</script>

<template>
  <div>
    <DetailSection
      :title="t('projectDetails.problemStatement')"
      icon="target"
    >
      <DetailText
        :text="details.problemStatement"
        callout
      />
      <p class="mt-4 flex flex-wrap items-center gap-2 text-sm text-fg-muted">
        {{ t('projectDetails.taskType') }}:
        <Badge variant="accent">
          {{ t(`enums.dsTaskType.${details.taskType}`) }}
        </Badge>
      </p>
    </DetailSection>

    <DetailSection
      :title="t('projectDetails.metrics')"
      icon="gauge"
    >
      <MetricCards :items="details.metrics" />
    </DetailSection>

    <DetailSection
      :title="t('projectDetails.dataset')"
      icon="database"
    >
      <DatasetCard :dataset="details.dataset" />
    </DetailSection>

    <DetailSection
      v-if="details.preprocessing?.length"
      :title="t('projectDetails.preprocessing')"
      icon="list-checks"
    >
      <CheckList
        :items="details.preprocessing"
        numbered
      />
    </DetailSection>

    <DetailSection
      v-if="details.models?.length || details.selectedModel"
      :title="t('projectDetails.models')"
      icon="brain"
    >
      <ul
        v-if="details.models?.length"
        class="divide-y divide-border border border-border rounded-[var(--radius-md)]"
      >
        <li
          v-for="model in details.models"
          :key="model.name"
          class="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3"
        >
          <span class="font-medium text-fg">{{ model.name }}</span>
          <Badge
            v-if="model.name === details.selectedModel"
            variant="success"
            dot
          >
            {{ t('projectDetails.selected') }}
          </Badge>
          <span
            v-if="model.notes"
            class="w-full text-sm text-fg-muted sm:w-auto"
          >{{ model.notes }}</span>
        </li>
      </ul>
      <p
        v-if="details.selectedModel"
        class="mt-3 text-sm text-fg-muted"
      >
        {{ t('projectDetails.selectedModel') }}:
        <strong class="font-semibold text-fg">{{ details.selectedModel }}</strong>
      </p>
    </DetailSection>

    <DetailSection
      v-if="details.resultImages?.length"
      :title="t('projectDetails.results')"
      icon="images"
    >
      <FigureGrid
        :images="details.resultImages"
        aspect="square"
        fit="contain"
      />
    </DetailSection>

    <DetailSection
      v-if="details.deployment"
      :title="t('projectDetails.deployment')"
      icon="rocket"
    >
      <DetailText :text="details.deployment" />
    </DetailSection>
  </div>
</template>
