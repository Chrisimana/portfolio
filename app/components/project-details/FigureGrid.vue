<script setup lang="ts">
import type { LightboxImage } from '~/components/media/Lightbox.vue'

/**
 * Grid gambar yang bisa diperbesar (Lightbox). Dipakai untuk diagram, persona,
 * user flow, gambar hasil model, halaman dashboard, dan tahapan desain.
 * `fit="contain"` untuk diagram agar tidak terpotong.
 */
const {
  images,
  captions = [],
  columns = 2,
  aspect = 'video',
  fit = 'cover',
} = defineProps<{
  images: readonly LightboxImage[]
  /** Teks di bawah gambar ke-i (opsional). */
  captions?: readonly (string | undefined)[]
  columns?: 1 | 2 | 3
  aspect?: 'video' | 'square' | 'portrait'
  fit?: 'cover' | 'contain'
}>()

const { t } = useI18n()
const open = ref<number | null>(null)

const grid = { 1: 'grid-cols-1', 2: 'grid-cols-1 sm:grid-cols-2', 3: 'grid-cols-2 sm:grid-cols-3' } as const
const ratio = { video: 'aspect-video', square: 'aspect-square', portrait: 'aspect-[3/4]' } as const
const sizes = { 1: 'xs:100vw md:768px', 2: 'xs:100vw sm:50vw md:384px', 3: 'xs:50vw sm:33vw md:256px' } as const
</script>

<template>
  <div>
    <ul
      class="grid gap-4"
      :class="grid[columns]"
    >
      <li
        v-for="(image, i) in images"
        :key="image.src"
      >
        <figure>
          <button
            type="button"
            class="group relative block w-full overflow-hidden border border-border bg-surface-2 rounded-[var(--radius-md)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            :class="ratio[aspect]"
            :aria-label="t('gallery.openImage', { alt: image.alt })"
            @click="open = i"
          >
            <NuxtImg
              :src="image.src"
              :alt="image.alt"
              :sizes="sizes[columns]"
              loading="lazy"
              class="size-full transition-transform duration-200 group-hover:scale-[1.02]"
              :class="fit === 'contain' ? 'object-contain p-2' : 'object-cover'"
            />
            <span class="absolute right-2 bottom-2 inline-flex size-8 items-center justify-center bg-surface/90 text-fg opacity-0 shadow-[var(--shadow-sm)] transition-opacity duration-150 rounded-full group-hover:opacity-100 group-focus-visible:opacity-100">
              <Icon
                name="zoom-in"
                :size="16"
              />
            </span>
          </button>
          <figcaption
            v-if="captions[i]"
            class="mt-2 text-sm text-fg-muted"
          >
            {{ captions[i] }}
          </figcaption>
        </figure>
      </li>
    </ul>

    <LazyLightbox
      v-model="open"
      :images="images"
    />
  </div>
</template>
