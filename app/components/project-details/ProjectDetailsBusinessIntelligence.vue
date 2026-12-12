<script setup lang="ts">
import type { ProjectItem } from '~~/types'

const { details, title } = defineProps<{ details: NonNullable<ProjectItem['businessIntelligence']>, title: string }>()
const { t } = useI18n()

const kpis = computed(() => details.kpis.map(k => ({ title: k.name, detail: k.description })))
const pageImages = computed(() => (details.pages ?? []).filter(p => p.image))
</script>

<template>
  <div>
    <DetailSection
      v-if="details.embedUrl"
      :title="t('projectDetails.embed')"
      icon="layout-dashboard"
    >
      <DashboardEmbed
        :url="details.embedUrl"
        :title="title"
      />
    </DetailSection>

    <DetailSection
      v-if="details.stakeholders?.length"
      :title="t('projectDetails.stakeholders')"
      icon="users"
    >
      <ChipList :items="details.stakeholders" />
    </DetailSection>

    <DetailSection
      :title="t('projectDetails.kpis')"
      icon="gauge"
    >
      <InfoCards
        :items="kpis"
        icon="gauge"
      />
    </DetailSection>

    <DetailSection
      v-if="details.dataSources"
      :title="t('projectDetails.dataSources')"
      icon="database"
    >
      <DetailText :text="details.dataSources" />
    </DetailSection>

    <DetailSection
      v-if="details.dataModel || details.dataModelDiagram"
      :title="t('projectDetails.dataModel')"
      icon="layers"
    >
      <DetailText
        v-if="details.dataModel"
        :text="details.dataModel"
      />
      <FigureGrid
        v-if="details.dataModelDiagram"
        class="mt-4"
        :images="[details.dataModelDiagram]"
        :columns="1"
        fit="contain"
      />
    </DetailSection>

    <DetailSection
      v-if="details.pages?.length"
      :title="t('projectDetails.pages')"
      icon="layout-dashboard"
    >
      <FigureGrid
        v-if="pageImages.length"
        :images="pageImages.map(p => p.image!)"
        :captions="pageImages.map(p => (p.description ? `${p.title}: ${p.description}` : p.title))"
      />
      <!-- Halaman tanpa gambar tetap disebut. -->
      <CheckList
        v-if="pageImages.length < details.pages.length"
        :class="pageImages.length ? 'mt-4' : ''"
        :items="details.pages.filter(p => !p.image).map(p => (p.description ? `${p.title}: ${p.description}` : p.title))"
      />
    </DetailSection>

    <DetailSection
      v-if="details.insights?.length"
      :title="t('projectDetails.insights')"
      icon="lightbulb"
    >
      <InfoCards :items="details.insights" />
    </DetailSection>
  </div>
</template>
