<script setup lang="ts">
/** Deretan label pendek, mis. platform, stakeholder, jenis tugas. */
const { items } = defineProps<{ items: readonly string[] }>()
</script>

<template>
  <ul class="flex flex-wrap gap-2">
    <li
      v-for="item in items"
      :key="item"
    >
      <Badge variant="accent">
        {{ item }}
      </Badge>
    </li>
  </ul>
</template>
