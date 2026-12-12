<script lang="ts">
export interface FilterOption {
  value: string
  label: string
  count?: number
}
</script>

<script setup lang="ts">
// Baris pill filter berlabel + jumlah, mis. "Semua 24", "Frontend 10".
// `size="sm"` untuk filter tingkat kedua (mis. sub-bidang proyek).
const { options, label, size = 'md' } = defineProps<{ options: FilterOption[], label: string, size?: 'sm' | 'md' }>()
const active = defineModel<string>({ required: true })

const pillClass = (isActive: boolean) =>
  isActive
    ? 'border-accent bg-accent text-accent-contrast'
    : 'border-border bg-surface text-fg-muted hover:border-fg-subtle/40 hover:text-fg'

const countClass = (isActive: boolean) =>
  isActive ? 'bg-accent-contrast text-accent' : 'bg-surface-2 text-fg-muted'
</script>

<template>
  <div
    role="group"
    :aria-label="label"
    class="flex flex-wrap gap-2"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="inline-flex items-center gap-2 border font-medium rounded-full transition-colors duration-150"
      :class="[pillClass(active === option.value), size === 'sm' ? 'min-h-8 px-3 text-xs' : 'min-h-9 px-3.5 text-sm']"
      :aria-pressed="active === option.value"
      @click="active = option.value"
    >
      {{ option.label }}
      <span
        v-if="option.count !== undefined"
        class="inline-flex min-w-5 justify-center px-1.5 text-xs font-semibold rounded-full"
        :class="countClass(active === option.value)"
      >{{ option.count }}</span>
    </button>
  </div>
</template>
