<script setup lang="ts">
const { t } = useI18n()
const site = useSiteConfig()
const all = useSocialLinks()
/** Akun yang dicentang "Tampilkan di sidebar" (maks. 5, urutan daftar); semuanya ada di halaman Kontak. */
const socials = computed(() => pickSidebarSocials(all.value))

const linkClass
  = 'inline-flex size-10 items-center justify-center text-fg-muted rounded-[var(--radius-md)] '
    + 'transition-colors duration-150 hover:bg-surface-2 hover:text-fg'
</script>

<template>
  <ul
    v-if="socials.length || site?.email"
    class="flex flex-wrap items-center gap-1"
  >
    <li
      v-for="social in socials"
      :key="social.key"
    >
      <a
        :href="social.url"
        target="_blank"
        rel="noopener noreferrer"
        :class="linkClass"
        :aria-label="social.label"
        :title="social.label"
      >
        <Icon
          :name="social.icon"
          :size="18"
        />
      </a>
    </li>
    <li v-if="site?.email">
      <a
        :href="`mailto:${site.email}`"
        :class="linkClass"
        :aria-label="t('contact.emailLabel')"
        :title="t('contact.emailLabel')"
      >
        <Icon
          name="mail"
          :size="18"
        />
      </a>
    </li>
  </ul>
</template>
