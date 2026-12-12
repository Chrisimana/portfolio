<script setup lang="ts">
import type { IconName } from './iconRegistry'

// Tampilan rapi saat sebuah daftar belum punya isi (atau hasil filter kosong).
const { title, description, icon = 'inbox' } = defineProps<{
  title: string
  description?: string
  icon?: IconName
}>()
</script>

<template>
  <div class="flex flex-col items-center border border-dashed border-border bg-surface px-6 py-14 text-center rounded-[var(--radius-lg)]">
    <span class="inline-flex size-12 items-center justify-center bg-accent-soft text-accent rounded-full">
      <Icon
        :name="icon"
        :size="22"
      />
    </span>
    <p class="mt-4 font-semibold text-fg">
      {{ title }}
    </p>
    <p
      v-if="description"
      class="mt-1 max-w-(--measure) type-small text-fg-muted"
    >
      {{ description }}
    </p>
    <div
      v-if="$slots.default"
      class="mt-6"
    >
      <slot />
    </div>
  </div>
</template>
