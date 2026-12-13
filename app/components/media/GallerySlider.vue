<script setup lang="ts">
import emblaCarouselVue from 'embla-carousel-vue'
import type { LightboxImage } from './Lightbox.vue'

/**
 * Carousel galeri: gambar utama 16:9, panah, swipe (embla), ←/→ saat fokus di
 * carousel, titik indikator, strip thumbnail, penghitung "3 / 7", klik → lightbox.
 */
const { images, label, priorityFirst = false } = defineProps<{
  images: readonly LightboxImage[]
  /** Nama carousel untuk pembaca layar, mis. judul proyek. */
  label: string
  /** Slide pertama di atas lipatan → eager + fetchpriority high. */
  priorityFirst?: boolean
}>()

const { t } = useI18n()
const [viewportRef, emblaApi] = emblaCarouselVue({ loop: false, align: 'center' })
const [thumbsRef, thumbsApi] = emblaCarouselVue({ containScroll: 'keepSnaps', dragFree: true })

const selected = ref(0)
const lightboxIndex = ref<number | null>(null)
const counter = computed(() => t('gallery.counter', { current: selected.value + 1, total: images.length }))

function onSelect(): void {
  const api = emblaApi.value
  if (!api) return
  selected.value = api.selectedScrollSnap()
  thumbsApi.value?.scrollTo(selected.value)
}

watch(emblaApi, (api) => {
  if (!api) return
  api.on('select', onSelect).on('reInit', onSelect)
  onSelect()
}, { immediate: true })

function scrollTo(index: number): void {
  emblaApi.value?.scrollTo(index, prefersReducedMotion())
}

function step(delta: number): void {
  const target = Math.min(images.length - 1, Math.max(0, selected.value + delta))
  scrollTo(target)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    step(1)
  }
  else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    step(-1)
  }
}

/** Embla sendiri membatalkan klik setelah seret, jadi klik = buka lightbox. */
function openLightbox(index: number): void {
  lightboxIndex.value = index
}

const arrowClass
  = 'absolute top-1/2 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center '
    + 'border border-border bg-surface/90 text-fg shadow-[var(--shadow-sm)] rounded-full '
    + 'transition-[opacity,background-color] duration-150 hover:bg-surface disabled:pointer-events-none disabled:opacity-0'
</script>

<template>
  <section
    v-if="images.length"
    class="gallery"
    role="region"
    aria-roledescription="carousel"
    :aria-label="label"
    tabindex="0"
    @keydown="onKeydown"
  >
    <div class="relative">
      <div
        ref="viewportRef"
        class="overflow-hidden border border-border bg-surface-2 rounded-[var(--radius-lg)]"
      >
        <div class="flex touch-pan-y">
          <div
            v-for="(image, i) in images"
            :key="`${image.src}-${i}`"
            class="min-w-0 shrink-0 grow-0 basis-full"
            role="group"
            aria-roledescription="slide"
            :aria-label="t('gallery.counter', { current: i + 1, total: images.length })"
            :aria-hidden="i !== selected"
          >
            <button
              type="button"
              class="block w-full cursor-zoom-in"
              :tabindex="i === selected ? 0 : -1"
              :aria-label="t('gallery.openImage', { alt: image.alt })"
              @click="openLightbox(i)"
            >
              <!--
                Gambar utuh dalam kotak 16:9 (tinggi halaman stabil antar-slide). fit="inside":
                IPX mengecilkan gambar agar MUAT di kotak, tanpa memotong (bawaannya cover).
                Screenshot tegak/rasio lain tampil penuh dengan latar surface-2 di sisinya.
              -->
              <NuxtImg
                :src="image.src"
                :alt="image.alt"
                :width="1200"
                :height="675"
                fit="inside"
                sizes="xs:100vw lg:864px"
                :loading="priorityFirst && i === 0 ? 'eager' : 'lazy'"
                :fetchpriority="priorityFirst && i === 0 ? 'high' : undefined"
                :preload="priorityFirst && i === 0"
                class="aspect-[16/9] w-full object-contain"
                draggable="false"
              />
            </button>
          </div>
        </div>
      </div>

      <template v-if="images.length > 1">
        <button
          type="button"
          :class="arrowClass"
          class="left-3"
          :aria-label="t('gallery.previous')"
          :disabled="selected === 0"
          @click="step(-1)"
        >
          <Icon
            name="chevron-left"
            :size="20"
          />
        </button>
        <button
          type="button"
          :class="arrowClass"
          class="right-3"
          :aria-label="t('gallery.next')"
          :disabled="selected === images.length - 1"
          @click="step(1)"
        >
          <Icon
            name="chevron-right"
            :size="20"
          />
        </button>
        <p
          class="absolute right-3 bottom-3 bg-black/60 px-2.5 py-1 text-xs font-medium text-white tabular-nums rounded-full"
          aria-live="polite"
        >
          {{ counter }}
        </p>
      </template>
    </div>

    <template v-if="images.length > 1">
      <!-- Titik indikator: dekoratif untuk pembaca layar (thumbnail sudah jadi kontrol yang setara). -->
      <div
        class="mt-3 flex justify-center gap-1.5"
        aria-hidden="true"
      >
        <button
          v-for="(image, i) in images"
          :key="`dot-${i}`"
          type="button"
          tabindex="-1"
          class="h-2 rounded-full transition-[width,background-color] duration-200"
          :class="i === selected ? 'w-5 bg-accent' : 'w-2 bg-border hover:bg-fg-subtle'"
          @click="scrollTo(i)"
        />
      </div>

      <div
        ref="thumbsRef"
        class="mt-3 overflow-hidden"
      >
        <ul
          class="flex gap-2"
          :aria-label="t('gallery.thumbnails')"
        >
          <li
            v-for="(image, i) in images"
            :key="`thumb-${i}`"
            class="min-w-0 shrink-0 grow-0 basis-[22%] sm:basis-[16%]"
          >
            <button
              type="button"
              class="block w-full overflow-hidden border-2 rounded-[var(--radius-sm)] transition-[opacity,border-color] duration-150"
              :class="i === selected ? 'border-accent' : 'border-transparent opacity-60 hover:opacity-100'"
              :aria-label="t('gallery.goTo', { n: i + 1 })"
              :aria-current="i === selected ? 'true' : undefined"
              @click="scrollTo(i)"
            >
              <!-- Thumbnail sengaja dipotong (cover) agar seragam; bagian tengah gambar yang tampil. -->
              <NuxtImg
                :src="image.src"
                alt=""
                :width="160"
                :height="90"
                fit="cover"
                :modifiers="{ position: 'centre' }"
                loading="lazy"
                class="aspect-[16/9] w-full object-cover object-center"
                draggable="false"
              />
            </button>
          </li>
        </ul>
      </div>
    </template>

    <LazyLightbox
      v-model="lightboxIndex"
      :images="images"
    />
  </section>
</template>
