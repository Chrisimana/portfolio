<script setup lang="ts">
import type { ProjectItem } from '~~/types'

const { details } = defineProps<{ details: NonNullable<ProjectItem['dataAnalysis']> }>()
const { t } = useI18n()
</script>

<template>
  <div>
    <DetailSection
      :title="t('projectDetails.questions')"
      icon="circle-question-mark"
    >
      <CheckList
        :items="details.questions"
        numbered
      />
    </DetailSection>

    <DetailSection
      :title="t('projectDetails.dataset')"
      icon="database"
    >
      <DatasetCard :dataset="details.dataset" />
    </DetailSection>

    <DetailSection
      v-if="details.cleaningSteps?.length"
      :title="t('projectDetails.cleaning')"
      icon="list-checks"
    >
      <CheckList
        :items="details.cleaningSteps"
        numbered
      />
    </DetailSection>

    <DetailSection
      :title="t('projectDetails.insights')"
      icon="lightbulb"
    >
      <InfoCards :items="details.insights" />
    </DetailSection>

    <DetailSection
      v-if="details.recommendations?.length"
      :title="t('projectDetails.recommendations')"
      icon="trending-up"
    >
      <CheckList :items="details.recommendations" />
    </DetailSection>
  </div>
</template>
