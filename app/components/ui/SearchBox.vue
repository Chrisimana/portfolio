<script setup lang="ts">
// Kotak pencarian generik (label sr-only, ikon kaca pembesar).
const { id, label, placeholder } = defineProps<{ id: string, label: string, placeholder?: string }>()
const query = defineModel<string>({ default: '' })
</script>

<template>
  <div class="w-full sm:max-w-xs">
    <Input
      :id="id"
      v-model="query"
      :label="label"
      label-hidden
      icon="search"
      type="search"
      :placeholder="placeholder"
    />
  </div>
</template>
