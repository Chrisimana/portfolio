<script setup lang="ts">
import type { ProjectItem } from '~~/types'

const { details } = defineProps<{ details: NonNullable<ProjectItem['web']> }>()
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
      :title="t('projectDetails.features')"
      icon="list-checks"
    >
      <CheckList :items="details.features" />
    </DetailSection>

    <DetailSection
      v-if="details.uiHighlights?.length"
      :title="t('projectDetails.uiHighlights')"
      icon="sparkles"
    >
      <CheckList :items="details.uiHighlights" />
    </DetailSection>

    <DetailSection
      v-if="details.architecture || details.architectureDiagram"
      :title="t('projectDetails.architecture')"
      icon="layers"
    >
      <DetailText
        v-if="details.architecture"
        :text="details.architecture"
      />
      <FigureGrid
        v-if="details.architectureDiagram"
        class="mt-4"
        :images="[details.architectureDiagram]"
        :columns="1"
        fit="contain"
      />
    </DetailSection>

    <DetailSection
      v-if="details.endpoints?.length"
      :title="t('projectDetails.endpoints')"
      icon="server"
    >
      <EndpointTable :endpoints="details.endpoints" />
    </DetailSection>

    <DetailSection
      v-if="details.database"
      :title="t('projectDetails.database')"
      icon="database"
    >
      <ChipList :items="[details.database]" />
    </DetailSection>

    <DetailSection
      v-if="details.impact"
      :title="t('projectDetails.impact')"
      icon="trending-up"
    >
      <DetailText :text="details.impact" />
    </DetailSection>
  </div>
</template>
