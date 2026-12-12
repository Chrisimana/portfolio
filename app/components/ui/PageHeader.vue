<script setup lang="ts">
// Header konsisten di awal setiap halaman: judul besar, subjudul abu-abu, garis pemisah.
const { title, subtitle } = defineProps<{ title: string, subtitle?: string }>()
</script>

<template>
  <header class="mb-10">
    <h1 class="text-h2 font-semibold text-fg">
      {{ title }}
    </h1>
    <p
      v-if="subtitle"
      class="mt-3 max-w-2xl text-fg-muted"
    >
      {{ subtitle }}
    </p>
    <slot />
    <hr class="mt-8 border-border">
  </header>
</template>
