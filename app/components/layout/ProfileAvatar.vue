<script setup lang="ts">
// Foto profil bulat dari data situs; tanpa foto → inisial nama.
const { size = 96, priority = false } = defineProps<{
  size?: number
  /** Gambar di atas lipatan (sidebar desktop) dimuat eager. */
  priority?: boolean
}>()

const site = useSiteConfig()

const initials = computed(() =>
  (site.value?.name ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]!.toUpperCase())
    .join(''),
)
</script>

<template>
  <NuxtImg
    v-if="site?.photo"
    :src="site.photo.src"
    :alt="site.photo.alt || site.name"
    :width="size"
    :height="size"
    :modifiers="{ fit: 'cover' }"
    densities="x1 x2"
    :loading="priority ? 'eager' : 'lazy'"
    :fetchpriority="priority ? 'high' : undefined"
    class="shrink-0 border border-border bg-surface-2 object-cover rounded-full"
    :style="{ width: `${size}px`, height: `${size}px` }"
  />
  <span
    v-else
    aria-hidden="true"
    class="inline-flex shrink-0 items-center justify-center border border-border bg-accent-soft font-semibold text-accent rounded-full"
    :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${Math.round(size / 2.8)}px` }"
  >{{ initials }}</span>
</template>
