<script setup lang="ts">
import type { IconName } from '~/components/ui/iconRegistry'

/** Satu section khusus bidang di halaman detail: heading h2 (di bawah h1 judul proyek). */
const { title, icon } = defineProps<{ title: string, icon?: IconName }>()
const id = useId()
</script>

<template>
  <section
    :aria-labelledby="id"
    class="mt-10"
  >
    <h2
      :id="id"
      class="flex items-center gap-2 text-h3 font-semibold text-fg"
    >
      <Icon
        v-if="icon"
        :name="icon"
        :size="20"
        class="shrink-0 text-accent"
      />
      {{ title }}
    </h2>
    <div class="mt-4">
      <slot />
    </div>
  </section>
</template>
