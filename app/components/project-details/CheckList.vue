<script setup lang="ts">
/** Daftar poin: ikon centang, atau nomor bila `numbered`. */
const { items, numbered = false } = defineProps<{ items: readonly string[], numbered?: boolean }>()
</script>

<template>
  <component
    :is="numbered ? 'ol' : 'ul'"
    class="space-y-2.5"
  >
    <li
      v-for="(item, i) in items"
      :key="i"
      class="flex items-start gap-3 text-fg-muted"
    >
      <span
        v-if="numbered"
        class="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center bg-accent-soft text-xs font-semibold text-accent rounded-full"
        aria-hidden="true"
      >{{ i + 1 }}</span>
      <Icon
        v-else
        name="circle-check"
        :size="18"
        class="mt-0.5 shrink-0 text-accent"
      />
      <span class="leading-relaxed">{{ item }}</span>
    </li>
  </component>
</template>
