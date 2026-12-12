<script setup lang="ts">
import type { ProjectItem } from '~~/types'

const { details } = defineProps<{ details: NonNullable<ProjectItem['uiUx']> }>()
const { t } = useI18n()
</script>

<template>
  <div>
    <DetailSection
      :title="t('projectDetails.problem')"
      icon="target"
    >
      <DetailText
        :text="details.problem"
        callout
      />
    </DetailSection>

    <DetailSection
      v-if="details.researchMethods?.length"
      :title="t('projectDetails.research')"
      icon="search"
    >
      <CheckList :items="details.researchMethods" />
    </DetailSection>

    <DetailSection
      v-if="details.personas?.length"
      :title="t('projectDetails.personas')"
      icon="users"
    >
      <FigureGrid
        :images="details.personas"
        :columns="3"
        aspect="portrait"
      />
    </DetailSection>

    <DetailSection
      v-if="details.userFlows?.length"
      :title="t('projectDetails.userFlows')"
      icon="route"
    >
      <FigureGrid
        :images="details.userFlows"
        :columns="details.userFlows.length > 1 ? 2 : 1"
        fit="contain"
      />
    </DetailSection>

    <DetailSection
      v-if="details.stages?.length"
      :title="t('projectDetails.stages')"
      icon="layout-grid"
    >
      <DesignStages :stages="details.stages" />
    </DetailSection>

    <DetailSection
      v-if="details.usability?.length"
      :title="t('projectDetails.usability')"
      icon="gauge"
    >
      <MetricCards :items="details.usability" />
    </DetailSection>

    <DetailSection
      v-if="details.iterations?.length"
      :title="t('projectDetails.iterations')"
      icon="refresh-cw"
    >
      <CheckList
        :items="details.iterations"
        numbered
      />
    </DetailSection>
  </div>
</template>
