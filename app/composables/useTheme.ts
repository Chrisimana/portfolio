export type ThemeChoice = 'light' | 'dark' | 'system'
type ResolvedTheme = 'light' | 'dark'

/** Kunci localStorage — juga dibaca skrip anti-FOUC inline di nuxt.config.ts. */
const STORAGE_KEY = 'theme'

function systemTheme(): ResolvedTheme {
  if (!import.meta.client) return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function readStored(): ResolvedTheme | null {
  if (!import.meta.client) return null
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    return value === 'dark' || value === 'light' ? value : null
  }
  catch {
    return null
  }
}

function writeStored(value: ResolvedTheme | null): void {
  try {
    if (value) window.localStorage.setItem(STORAGE_KEY, value)
    else window.localStorage.removeItem(STORAGE_KEY)
  }
  catch {
    // localStorage diblokir (mode privat ketat) — tema tetap berlaku untuk sesi ini.
  }
}

export function useTheme() {
  // Prerender tidak tahu tema pengunjung; nilai sebenarnya disinkronkan saat mount.
  const resolved = useState<ResolvedTheme>('theme:resolved', () => 'light')
  const choice = useState<ThemeChoice>('theme:choice', () => 'system')

  function applyToDom(theme: ResolvedTheme): void {
    if (import.meta.client) document.documentElement.setAttribute('data-theme', theme)
  }

  function set(next: ThemeChoice): void {
    choice.value = next
    if (next === 'system') {
      writeStored(null)
      resolved.value = systemTheme()
    }
    else {
      writeStored(next)
      resolved.value = next
    }
    applyToDom(resolved.value)
  }

  function toggle(): void {
    set(resolved.value === 'dark' ? 'light' : 'dark')
  }

  onMounted(() => {
    const stored = readStored()
    choice.value = stored ?? 'system'
    const current = document.documentElement.getAttribute('data-theme')
    resolved.value = current === 'dark' || current === 'light' ? current : (stored ?? systemTheme())

    // Ikuti perubahan preferensi sistem selama belum ada pilihan manual.
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (): void => {
      if (readStored()) return
      resolved.value = mq.matches ? 'dark' : 'light'
      applyToDom(resolved.value)
    }
    mq.addEventListener('change', onChange)
    onScopeDispose(() => mq.removeEventListener('change', onChange))
  })

  return { choice, resolved, set, toggle }
}
