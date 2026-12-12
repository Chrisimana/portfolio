<script setup lang="ts">
import type { IconName } from '~/components/ui/iconRegistry'

/** Kartu judul + keterangan: insight, KPI. Judul kartu = h3 (di bawah h2 section). */
const { items, icon = 'lightbulb' } = defineProps<{
  items: readonly { title: string, detail?: string }[]
  icon?: IconName
}>()
</script>

<template>
  <ul class="grid grid-cols-1 gap-4 sm:grid-cols-2">
    <li
      v-for="(item, i) in items"
      :key="i"
      class="flex gap-3 border border-border bg-surface p-4 rounded-[var(--radius-md)]"
    >
      <span class="inline-flex size-9 shrink-0 items-center justify-center bg-accent-soft text-accent rounded-full">
        <Icon
          :name="icon"
          :size="18"
        />
      </span>
      <div class="min-w-0">
        <h3 class="font-semibold text-fg">
          {{ item.title }}
        </h3>
        <p
          v-if="item.detail"
          class="mt-1 text-sm leading-relaxed text-fg-muted"
        >
          {{ item.detail }}
        </p>
      </div>
    </li>
  </ul>
</template>
