<script setup lang="ts">
/** Angka besar: metrik evaluasi model, hasil usability testing. */
const { items } = defineProps<{
  items: readonly { name: string, value: string, description?: string }[]
}>()
</script>

<template>
  <dl class="grid grid-cols-2 gap-4 sm:grid-cols-3">
    <div
      v-for="item in items"
      :key="item.name"
      class="flex min-w-0 flex-col border border-border bg-surface p-4 rounded-[var(--radius-md)]"
    >
      <dt class="text-sm font-medium text-fg-muted">
        {{ item.name }}
      </dt>
      <dd class="mt-1 text-3xl font-semibold break-words text-accent tabular-nums">
        {{ item.value }}
      </dd>
      <dd
        v-if="item.description"
        class="mt-1 text-xs text-fg-subtle"
      >
        {{ item.description }}
      </dd>
    </div>
  </dl>
</template>
