<script setup lang="ts">
/**
 * Drawer navigasi mobile, masuk dari kiri dengan isi yang sama seperti sidebar.
 * - Fokus terkunci di dalam panel selama terbuka, dikembalikan ke tombol pembuka saat ditutup.
 * - Esc / klik latar / pindah halaman → tertutup. Scroll body dikunci selama terbuka.
 */
const open = defineModel<boolean>('open', { required: true })

const { t } = useI18n()
const route = useRoute()

const panel = ref<HTMLElement | null>(null)
let lastFocused: HTMLElement | null = null

function close(): void {
  open.value = false
}

function focusable(): HTMLElement[] {
  if (!panel.value) return []
  return [
    ...panel.value.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ].filter(el => el.offsetParent !== null)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    close()
    return
  }
  if (event.key !== 'Tab') return

  const els = focusable()
  if (!els.length) return
  const first = els[0]!
  const last = els[els.length - 1]!

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  }
  else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(open, async (isOpen) => {
  if (isOpen) {
    lastFocused = document.activeElement as HTMLElement | null
    document.documentElement.style.overflow = 'hidden'
    await nextTick()
    focusable()[0]?.focus()
  }
  else {
    document.documentElement.style.overflow = ''
    lastFocused?.focus()
  }
})

// Tutup otomatis setiap kali halaman (atau locale) berganti.
watch(() => route.fullPath, close)

// Layar diperlebar melewati breakpoint lg saat drawer terbuka → tutup agar scroll tak terkunci.
onMounted(() => {
  const mq = window.matchMedia('(min-width: 1024px)')
  const onChange = (): void => {
    if (mq.matches) close()
  }
  mq.addEventListener('change', onChange)
  onScopeDispose(() => mq.removeEventListener('change', onChange))
})

onBeforeUnmount(() => {
  document.documentElement.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0 [&_.drawer-panel]:-translate-x-full"
      leave-active-class="transition-opacity duration-200"
      leave-to-class="opacity-0 [&_.drawer-panel]:-translate-x-full"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 lg:hidden"
      >
        <div
          class="absolute inset-0 bg-background/75 backdrop-blur-[2px]"
          @click="close"
        />

        <div
          ref="panel"
          role="dialog"
          aria-modal="true"
          :aria-label="t('nav.label')"
          class="drawer-panel absolute transition-transform duration-200 inset-y-0 left-0 flex w-[var(--sidebar-width)] max-w-[85vw] flex-col overflow-y-auto border-r border-border bg-surface px-6 pt-4 pb-8 shadow-[var(--shadow-lift)]"
          @keydown="onKeydown"
        >
          <div class="flex justify-end">
            <button
              type="button"
              :aria-label="t('nav.closeMenu')"
              class="inline-flex size-10 items-center justify-center border border-border text-fg-muted rounded-[var(--radius-md)] hover:bg-surface-2 hover:text-fg"
              @click="close"
            >
              <Icon
                name="x"
                :size="18"
              />
            </button>
          </div>

          <SidebarContent
            class="mt-2"
            @navigate="close"
          />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
