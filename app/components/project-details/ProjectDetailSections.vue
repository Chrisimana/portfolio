<script setup lang="ts">
import type { ProjectItem } from '~~/types'

/** Section khusus bidang. Bidang `other` tidak punya section tambahan. */
const { project } = defineProps<{ project: ProjectItem }>()
</script>

<template>
  <div>
    <ProjectDetailsWeb
      v-if="project.category === 'web' && project.web"
      :details="project.web"
    />
    <ProjectDetailsMobile
      v-else-if="project.category === 'mobile' && project.mobile"
      :details="project.mobile"
    />
    <ProjectDetailsDataAnalysis
      v-else-if="project.category === 'data-analysis' && project.dataAnalysis"
      :details="project.dataAnalysis"
    />
    <ProjectDetailsBusinessIntelligence
      v-else-if="project.category === 'business-intelligence' && project.businessIntelligence"
      :details="project.businessIntelligence"
      :title="project.title"
    />
    <ProjectDetailsDataScience
      v-else-if="project.category === 'data-science' && project.dataScience"
      :details="project.dataScience"
    />
    <ProjectDetailsUiUx
      v-else-if="project.category === 'ui-ux' && project.uiUx"
      :details="project.uiUx"
    />
  </div>
</template>
