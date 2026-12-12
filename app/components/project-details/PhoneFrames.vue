<script setup lang="ts">
import type { LightboxImage } from '~/components/media/Lightbox.vue'

/** Screenshot aplikasi mobile dalam bingkai ponsel (CSS murni). Klik = perbesar. */
const { images } = defineProps<{ images: readonly LightboxImage[] }>()

const { t } = useI18n()
const open = ref<number | null>(null)
</script>

<template>
  <div>
    <ul class="grid grid-cols-2 gap-5 sm:grid-cols-3">
      <li
        v-for="(image, i) in images"
        :key="image.src"
        class="mx-auto w-full max-w-[13rem]"
      >
        <button
          type="button"
          class="group block w-full border-[6px] border-fg/85 bg-fg/85 p-0.5 shadow-[var(--shadow-lift)] transition-transform duration-200 rounded-[2rem] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          :aria-label="t('gallery.openImage', { alt: image.alt })"
          @click="open = i"
        >
          <span class="relative block aspect-[9/19.5] overflow-hidden bg-surface-2 rounded-[1.5rem]">
            <NuxtImg
              :src="image.src"
              :alt="image.alt"
              sizes="xs:45vw sm:208px"
              loading="lazy"
              class="size-full object-cover"
            />
            <!-- Notch -->
            <span
              class="absolute top-1.5 left-1/2 h-1.5 w-12 -translate-x-1/2 bg-fg/85 rounded-full"
              aria-hidden="true"
            />
          </span>
        </button>
      </li>
    </ul>

    <LazyLightbox
      v-model="open"
      :images="images"
    />
  </div>
</template>
