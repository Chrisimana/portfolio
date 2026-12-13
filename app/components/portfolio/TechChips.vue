<script setup lang="ts">
/**
 * Chip teknologi berlogo dari slug; slug yang tak dikenal tampil apa adanya.
 * Urut abjad menurut nama (bukan urutan di file proyek); `max` diambil setelah diurutkan.
 */
const { slugs, max, size = 'sm' } = defineProps<{
  slugs: readonly string[]
  /** Tampilkan sebanyak ini, sisanya jadi "+N". */
  max?: number
  size?: 'sm' | 'md'
}>()

const { bySlug } = useTechnologies()

const sorted = computed(() =>
  sortTechByName(slugs.map((slug) => {
    const tech = bySlug.value.get(slug)
    return { slug, name: tech?.name ?? slug, logo: tech?.logo }
  })),
)
const items = computed(() => (max ? sorted.value.slice(0, max) : sorted.value))
const rest = computed(() => (max && slugs.length > max ? slugs.length - max : 0))
</script>

<template>
  <ul
    v-if="slugs.length"
    class="flex flex-wrap gap-1.5"
  >
    <li
      v-for="item in items"
      :key="item.slug"
      class="inline-flex items-center gap-1.5 border border-border bg-surface-2/60 font-medium text-fg-muted rounded-full"
      :class="size === 'md' ? 'py-1 pr-3 pl-1.5 text-sm' : 'py-0.5 pr-2.5 pl-1 text-xs'"
    >
      <img
        v-if="item.logo"
        :src="item.logo"
        alt=""
        :width="size === 'md' ? 18 : 14"
        :height="size === 'md' ? 18 : 14"
        loading="lazy"
        decoding="async"
        class="shrink-0 object-contain"
        :class="size === 'md' ? 'size-[18px]' : 'size-3.5'"
      >
      <span
        v-else
        aria-hidden="true"
        class="inline-flex shrink-0 items-center justify-center bg-surface text-micro font-semibold rounded-full"
        :class="size === 'md' ? 'size-[18px]' : 'size-3.5'"
      >{{ item.name.charAt(0).toUpperCase() }}</span>
      {{ item.name }}
    </li>
    <li
      v-if="rest"
      class="inline-flex items-center px-2 text-xs font-medium text-fg-subtle"
    >
      +{{ rest }}
    </li>
  </ul>
</template>
