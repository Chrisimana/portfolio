<script setup lang="ts">
const { t, locale } = useI18n()
const site = useSiteConfig()
const all = useSocialLinks()
/** Semua akun; urutannya sesuai pilihan "Urutan media sosial di halaman Kontak". */
const socials = computed(() => orderContactSocials(all.value, site.value?.contactSocialOrder, locale.value))

usePageSeo({
  title: () => t('contactPage.title'),
  description: () => t('contactPage.subtitle'),
  image: () => site.value?.seo?.ogImage,
})
</script>

<template>
  <div>
    <PageHeader
      :title="t('contactPage.title')"
      :subtitle="t('contactPage.subtitle')"
    />

    <EmptyState
      v-if="!site?.email && !socials.length"
      icon="mail"
      :title="t('contactPage.empty')"
    />

    <div
      v-else
      class="space-y-section"
    >
      <section
        v-if="site?.email"
        aria-labelledby="email-title"
        class="flex flex-col gap-5 border border-border bg-surface p-6 shadow-[var(--shadow-sm)] rounded-[var(--radius-lg)] sm:flex-row sm:items-center sm:justify-between md:p-8"
      >
        <div class="flex min-w-0 items-center gap-4">
          <span class="inline-flex size-14 shrink-0 items-center justify-center bg-accent-soft text-accent rounded-full">
            <Icon
              name="mail"
              :size="24"
            />
          </span>
          <div class="min-w-0">
            <h2
              id="email-title"
              class="type-h3"
            >
              {{ t('contactPage.emailTitle') }}
            </h2>
            <p class="type-small text-fg-muted">
              {{ t('contactPage.emailHint') }}
            </p>
            <p class="mt-1 font-medium break-all text-fg">
              {{ site.email }}
            </p>
          </div>
        </div>
        <Button
          variant="primary"
          :href="`mailto:${site.email}`"
        >
          <Icon
            name="send"
            :size="16"
          />
          {{ t('contactPage.sendEmail') }}
        </Button>
      </section>

      <section
        v-if="socials.length"
        aria-labelledby="socials-title"
      >
        <h2
          id="socials-title"
          class="type-h2"
        >
          {{ t('contactPage.socialsTitle') }}
        </h2>
        <ul class="mt-heading grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <li
            v-for="social in socials"
            :key="social.key"
          >
            <a
              :href="social.url"
              target="_blank"
              rel="noopener noreferrer"
              class="group flex items-center gap-4 border border-border bg-surface p-4 rounded-[var(--radius-md)] transition-[box-shadow,transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-fg-subtle/40 hover:shadow-[var(--shadow-lift)]"
            >
              <span
                class="inline-flex size-12 shrink-0 items-center justify-center rounded-[var(--radius-md)]"
                :style="{ backgroundColor: social.color, color: social.onColor }"
              >
                <Icon
                  :name="social.icon"
                  :size="22"
                />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block font-semibold text-fg">{{ social.label }}</span>
                <span class="block truncate type-small text-fg-muted">{{ social.display }}</span>
              </span>
              <Icon
                name="external-link"
                :size="15"
                class="shrink-0 text-fg-muted transition-colors group-hover:text-fg"
              />
              <span class="sr-only">{{ t('a11y.opensInNewTab') }}</span>
            </a>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
