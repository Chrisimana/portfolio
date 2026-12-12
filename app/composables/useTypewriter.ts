import type { MaybeRefOrGetter } from 'vue'

interface TypewriterOptions {
  typeMs?: number
  deleteMs?: number
  holdMs?: number
}

/**
 * Teks yang diketik lalu dihapus bergantian untuk setiap kata.
 * - Saat prerender/SSR dan saat `prefers-reduced-motion`, hanya kata pertama yang tampil (tanpa animasi).
 * - Hanya dekoratif: pemanggil wajib menyediakan daftar lengkap untuk pembaca layar.
 */
export function useTypewriter(words: MaybeRefOrGetter<readonly string[]>, options: TypewriterOptions = {}) {
  const { typeMs = 70, deleteMs = 35, holdMs = 1600 } = options

  const list = computed(() => toValue(words).filter(Boolean))
  const text = ref(list.value[0] ?? '')
  const animating = ref(false)

  let timer: ReturnType<typeof setTimeout> | undefined
  let index = 0
  let deleting = false

  function stop(): void {
    if (timer) clearTimeout(timer)
    timer = undefined
    animating.value = false
  }

  function tick(): void {
    const word = list.value[index] ?? ''
    if (!deleting) {
      text.value = word.slice(0, text.value.length + 1)
      if (text.value === word) {
        deleting = true
        timer = setTimeout(tick, holdMs)
        return
      }
      timer = setTimeout(tick, typeMs)
      return
    }

    text.value = word.slice(0, Math.max(0, text.value.length - 1))
    if (!text.value) {
      deleting = false
      index = (index + 1) % list.value.length
    }
    timer = setTimeout(tick, deleting ? deleteMs : typeMs)
  }

  function start(): void {
    stop()
    index = 0
    deleting = false
    text.value = list.value[0] ?? ''
    if (list.value.length < 2 || prefersReducedMotion()) return
    animating.value = true
    // Mulai dari kata pertama yang sudah utuh: tahan dulu, lalu hapus.
    deleting = true
    timer = setTimeout(tick, holdMs)
  }

  onMounted(() => {
    start()
    watch(list, start)
  })
  onBeforeUnmount(stop)

  return { text, animating }
}
