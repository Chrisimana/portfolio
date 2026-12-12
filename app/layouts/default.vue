<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <div class="min-h-screen lg:flex">
    <a
      href="#main"
      class="sr-only z-[60] rounded-[var(--radius-md)] bg-surface px-4 py-2 text-sm font-medium text-fg shadow-[var(--shadow-lift)] outline outline-2 outline-ring focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >
      {{ t('a11y.skipToContent') }}
    </a>

    <Sidebar />
    <TopBar />

    <div class="flex min-w-0 flex-1 flex-col">
      <main
        id="main"
        tabindex="-1"
        class="mx-auto w-full max-w-[var(--content-max)] flex-1 px-5 py-10 focus:outline-none sm:px-8 md:py-14 lg:px-12 lg:py-16"
      >
        <slot />
      </main>

      <Footer />
    </div>

    <BackToTop />
  </div>
</template>
