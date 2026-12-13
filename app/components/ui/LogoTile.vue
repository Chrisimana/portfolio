<script setup lang="ts">
import type { IconName } from './iconRegistry'

/**
 * Kotak logo (Pendidikan, Pengalaman). Logo tidak pernah dipotong: IPX memakai `fit="inside"`
 * (bukan cover bawaan) dan CSS `object-contain`, dengan padding kecil di latar terang.
 * Tanpa logo: ikon cadangan di kotak aksen.
 */
const { src, icon } = defineProps<{
  src?: string
  icon: IconName
}>()
</script>

<template>
  <span
    v-if="src"
    data-logo-tile
    class="inline-flex size-14 shrink-0 items-center justify-center overflow-hidden border border-logo-border bg-logo-bg p-1.5 rounded-[var(--radius-md)]"
  >
    <NuxtImg
      :src="src"
      alt=""
      width="42"
      height="42"
      fit="inside"
      densities="x1 x2"
      loading="lazy"
      class="size-full object-contain"
    />
  </span>
  <span
    v-else
    aria-hidden="true"
    class="inline-flex size-14 shrink-0 items-center justify-center bg-accent-soft text-accent rounded-[var(--radius-md)]"
  >
    <Icon
      :name="icon"
      :size="24"
    />
  </span>
</template>
