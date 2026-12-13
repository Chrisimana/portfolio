<script setup lang="ts">
/**
 * Lightbox layar penuh: <dialog> native (fokus terkunci, Esc menutup, latar inert).
 * ←/→ pindah gambar, klik gambar / tombol zoom untuk perbesar 2×, seret untuk geser
 * saat diperbesar. Memakai file asli di /public (bukan varian @nuxt/image) karena
 * dibuka di klien dan varian ipx statis hanya dibuat untuk gambar yang diprerender.
 */
export interface LightboxImage {
  src: string
  alt: string
}

const { images } = defineProps<{ images: readonly LightboxImage[] }>()
/** Index gambar yang dibuka; `null` = tertutup. */
const index = defineModel<number | null>({ default: null })

const { t } = useI18n()
const dialog = ref<HTMLDialogElement>()
const zoomed = ref(false)
const offset = reactive({ x: 0, y: 0 })
let drag: { x: number, y: number, ox: number, oy: number, moved: boolean } | null = null

const current = computed(() => (index.value === null ? undefined : images[index.value]))
const counter = computed(() =>
  index.value === null ? '' : t('gallery.counter', { current: index.value + 1, total: images.length }),
)

function resetZoom(): void {
  zoomed.value = false
  offset.x = 0
  offset.y = 0
}

watch(index, (value) => {
  resetZoom()
  const el = dialog.value
  if (!el) return
  if (value !== null && !el.open) el.showModal()
  if (value === null && el.open) el.close()
}, { flush: 'post' })

function close(): void {
  index.value = null
}

function go(step: number): void {
  if (index.value === null || images.length < 2) return
  index.value = (index.value + step + images.length) % images.length
}

function toggleZoom(): void {
  if (zoomed.value) resetZoom()
  else zoomed.value = true
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    go(1)
  }
  else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    go(-1)
  }
}

function onPointerDown(event: PointerEvent): void {
  drag = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y, moved: false }
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}

function onPointerMove(event: PointerEvent): void {
  if (!drag || !zoomed.value) return
  const dx = event.clientX - drag.x
  const dy = event.clientY - drag.y
  if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true
  offset.x = drag.ox + dx
  offset.y = drag.oy + dy
}

function onPointerUp(): void {
  const wasDrag = drag?.moved
  drag = null
  if (!wasDrag) toggleZoom()
}

/** Klik di area latar (bukan gambar/tombol) menutup. */
function onBackdropClick(event: MouseEvent): void {
  if (event.target === event.currentTarget) close()
}
</script>

<template>
  <dialog
    ref="dialog"
    class="lightbox m-0 size-full max-h-none max-w-none bg-transparent p-0 backdrop:bg-background/95"
    :aria-label="current?.alt || t('gallery.lightboxLabel')"
    @close="close"
    @keydown="onKeydown"
  >
    <div
      v-if="current"
      class="relative flex size-full items-center justify-center overflow-hidden"
      @click="onBackdropClick"
    >
      <img
        :key="current.src"
        :src="current.src"
        :alt="current.alt"
        draggable="false"
        class="max-h-[85vh] max-w-[92vw] touch-none object-contain transition-transform duration-200 select-none"
        :class="zoomed ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'"
        :style="{ transform: zoomed ? `translate(${offset.x}px, ${offset.y}px) scale(2)` : undefined }"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
      >

      <div class="absolute top-3 right-3 flex gap-2">
        <button
          type="button"
          class="lightbox-btn"
          :aria-label="zoomed ? t('gallery.zoomOut') : t('gallery.zoomIn')"
          :aria-pressed="zoomed"
          @click="toggleZoom"
        >
          <Icon
            :name="zoomed ? 'zoom-out' : 'zoom-in'"
            :size="20"
          />
        </button>
        <button
          type="button"
          class="lightbox-btn"
          :aria-label="t('gallery.close')"
          autofocus
          @click="close"
        >
          <Icon
            name="x"
            :size="20"
          />
        </button>
      </div>

      <template v-if="images.length > 1">
        <button
          type="button"
          class="lightbox-btn absolute top-1/2 left-3 -translate-y-1/2"
          :aria-label="t('gallery.previous')"
          @click="go(-1)"
        >
          <Icon
            name="chevron-left"
            :size="22"
          />
        </button>
        <button
          type="button"
          class="lightbox-btn absolute top-1/2 right-3 -translate-y-1/2"
          :aria-label="t('gallery.next')"
          @click="go(1)"
        >
          <Icon
            name="chevron-right"
            :size="22"
          />
        </button>
      </template>

      <p
        class="absolute bottom-4 left-1/2 max-w-[90vw] -translate-x-1/2 bg-black/60 px-3 py-1.5 text-center text-sm text-white rounded-full"
        aria-live="polite"
      >
        <span v-if="images.length > 1">{{ counter }} · </span>{{ current.alt }}
      </p>
    </div>
  </dialog>
</template>

<style scoped>
.lightbox-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 9999px;
  background: rgb(0 0 0 / 0.55);
  color: #fff;
  transition: background-color 150ms;
}
.lightbox-btn:hover {
  background: rgb(0 0 0 / 0.8);
}
/* Latar mengikuti tema (terang/gelap), jadi ring fokus memakai token tema, bukan putih. */
.lightbox-btn:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}
</style>
