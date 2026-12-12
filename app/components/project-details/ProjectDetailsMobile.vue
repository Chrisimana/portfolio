<script setup lang="ts">
import type { ProjectItem } from '~~/types'

const { details } = defineProps<{ details: NonNullable<ProjectItem['mobile']> }>()
const { t } = useI18n()

const platforms = computed(() => details.platforms.map(p => t(`enums.mobilePlatform.${p}`)))
</script>

<template>
  <div>
    <DetailSection
      :title="t('projectDetails.platforms')"
      icon="smartphone"
    >
      <ChipList :items="platforms" />
    </DetailSection>

    <DetailSection
      v-if="details.screenshots?.length"
      :title="t('projectDetails.screenshots')"
      icon="images"
    >
      <PhoneFrames :images="details.screenshots" />
    </DetailSection>

    <DetailSection
      :title="t('projectDetails.features')"
      icon="list-checks"
    >
      <CheckList :items="details.features" />
    </DetailSection>

    <DetailSection
      v-if="details.architecture"
      :title="t('projectDetails.architectureMobile')"
      icon="layers"
    >
      <DetailText :text="details.architecture" />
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
