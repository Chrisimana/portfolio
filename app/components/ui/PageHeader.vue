<script setup lang="ts">
// Header konsisten di awal setiap halaman: judul besar, subjudul abu-abu, garis pemisah.
const { title, subtitle } = defineProps<{ title: string, subtitle?: string }>()
</script>

<template>
  <header class="mb-section">
    <h1 class="type-h1">
      {{ title }}
    </h1>
    <p
      v-if="subtitle"
      class="mt-3 type-body"
    >
      {{ subtitle }}
    </p>
    <slot />
    <hr class="mt-block border-border">
  </header>
</template>
