<script setup lang="ts">
/**
 * Isi sidebar: dipakai sidebar desktop dan drawer mobile agar keduanya identik.
 * Peran berganti dengan animasi ketik (dekoratif, aria-hidden); daftar lengkap
 * tersedia untuk pembaca layar lewat teks sr-only.
 */
const { priorityPhoto = false } = defineProps<{ priorityPhoto?: boolean }>()
const emit = defineEmits<{ navigate: [] }>()

const { t } = useI18n()
const localePath = useLocalePath()
const site = useSiteConfig()

const profile = useProfile()

const roles = computed(() => profile.value?.roles ?? [])
const { text: typedRole, animating } = useTypewriter(roles)
</script>

<template>
  <div class="flex h-full flex-col gap-6">
    <div class="flex flex-col items-center text-center">
      <NuxtLink
        :to="localePath('/')"
        class="rounded-full"
        :aria-label="t('nav.home')"
        @click="emit('navigate')"
      >
        <ProfileAvatar
          :size="104"
          :priority="priorityPhoto"
        />
      </NuxtLink>

      <p class="mt-4 text-lg leading-snug font-semibold text-fg">
        {{ site?.name }}
      </p>

      <p
        v-if="roles.length"
        class="mt-1 min-h-6 text-sm text-fg-muted"
      >
        <span class="sr-only">{{ roles.join(', ') }}</span>
        <span aria-hidden="true">
          {{ typedRole }}<span
            v-if="animating"
            class="typewriter-caret"
          />
        </span>
      </p>

      <div class="mt-5 flex flex-wrap items-center justify-center gap-2">
        <LangSwitcher />
        <ThemeToggle />
        <a
          v-if="site?.cvUrl"
          :href="site.cvUrl"
          target="_blank"
          rel="noopener noreferrer"
          download
          class="inline-flex h-9 items-center gap-1.5 border border-border bg-surface px-3 text-xs font-semibold text-fg rounded-full transition-colors duration-150 hover:bg-surface-2"
        >
          <Icon
            name="download"
            :size="14"
          />
          {{ t('nav.downloadCv') }}
        </a>
      </div>
    </div>

    <hr class="border-border">

    <NavMenu @navigate="emit('navigate')" />

    <div class="mt-auto">
      <hr class="mb-4 border-border">
      <SocialLinks class="justify-center" />
    </div>
  </div>
</template>
