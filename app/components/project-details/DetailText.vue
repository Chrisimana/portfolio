<script setup lang="ts">
/** Teks bebas dari field. `callout` = kotak bergaris aksen (mis. Masalah). */
const { text, callout = false } = defineProps<{ text: string, callout?: boolean }>()
</script>

<template>
  <p
    class="whitespace-pre-line leading-relaxed text-fg-muted"
    :class="callout ? 'border-l-4 border-accent bg-surface-2 px-4 py-3 text-fg rounded-r-[var(--radius-md)]' : ''"
  >
    {{ text }}
  </p>
</template>
