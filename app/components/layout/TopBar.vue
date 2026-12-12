<script setup lang="ts">
// Mobile/tablet (<1024px): foto kecil, nama, dan tombol pembuka drawer.
const { t } = useI18n()
const localePath = useLocalePath()
const site = useSiteConfig()

const drawerOpen = ref(false)
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-sm lg:hidden">
    <div class="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
      <NuxtLink
        :to="localePath('/')"
        class="flex min-w-0 items-center gap-3 rounded-[var(--radius-md)]"
      >
        <ProfileAvatar :size="36" />
        <span class="truncate font-semibold text-fg">{{ site?.name }}</span>
      </NuxtLink>

      <button
        type="button"
        class="inline-flex size-10 shrink-0 items-center justify-center border border-border bg-surface text-fg-muted rounded-[var(--radius-md)] hover:bg-surface-2 hover:text-fg"
        :aria-label="t('nav.menu')"
        :aria-expanded="drawerOpen"
        aria-haspopup="dialog"
        @click="drawerOpen = true"
      >
        <Icon
          name="menu"
          :size="20"
        />
      </button>
    </div>

    <MobileDrawer v-model:open="drawerOpen" />
  </header>
</template>
