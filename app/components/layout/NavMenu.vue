<script setup lang="ts">
const emit = defineEmits<{ navigate: [] }>()

const { t } = useI18n()
const { items, isActive } = useNavigation()
</script>

<template>
  <nav :aria-label="t('nav.label')">
    <ul class="flex flex-col gap-1">
      <li
        v-for="item in items"
        :key="item.key"
      >
        <NuxtLink
          :to="item.to"
          :aria-current="isActive(item) ? 'page' : undefined"
          class="group flex min-h-11 items-center gap-3 px-3 py-2 text-sm font-medium rounded-[var(--radius-md)] transition-colors duration-150"
          :class="isActive(item)
            ? 'bg-surface-2 text-fg'
            : 'text-fg-muted hover:bg-surface-2/70 hover:text-fg'"
          @click="emit('navigate')"
        >
          <Icon
            :name="item.icon"
            :size="18"
            :class="isActive(item) ? 'text-accent' : ''"
          />
          <span class="flex-1">{{ t(`nav.${item.key}`) }}</span>
          <Icon
            v-if="isActive(item)"
            name="chevron-right"
            :size="16"
            class="text-fg-muted"
          />
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
