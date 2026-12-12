<script setup lang="ts">
/** Galeri bertahap UI/UX: wireframe → high-fidelity, sebagai langkah bernomor. */
const { stages } = defineProps<{
  stages: readonly { stage: string, description?: string, images: readonly { src: string, alt: string }[] }[]
}>()

const { t } = useI18n()
</script>

<template>
  <ol class="space-y-8">
    <li
      v-for="(item, i) in stages"
      :key="i"
      class="relative border-l-2 border-border pl-6"
    >
      <span
        class="absolute top-0 -left-[0.8rem] inline-flex size-6 items-center justify-center bg-accent text-xs font-semibold text-accent-contrast rounded-full"
        aria-hidden="true"
      >{{ i + 1 }}</span>
      <h3 class="font-semibold text-fg">
        <span class="sr-only">{{ t('projectDetails.stageStep', { n: i + 1 }) }}: </span>{{ t(`enums.designStage.${item.stage}`) }}
      </h3>
      <p
        v-if="item.description"
        class="mt-1 text-sm text-fg-muted"
      >
        {{ item.description }}
      </p>
      <FigureGrid
        class="mt-4"
        :images="item.images"
        :columns="item.images.length > 1 ? 2 : 1"
      />
    </li>
  </ol>
</template>
