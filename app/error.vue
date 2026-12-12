<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{ error: NuxtError }>()

const { t } = useI18n()
const localePath = useLocalePath()

const isNotFound = computed(() => error.statusCode === 404)

useHead(useLocaleHead({ lang: true, dir: true, seo: false }))
useHead({ title: () => (isNotFound.value ? t('notFound.title') : String(error.statusCode)) })
</script>

<template>
  <NuxtLayout>
    <div>
      <p class="type-small font-semibold tracking-wide text-accent">
        {{ error.statusCode }}
      </p>
      <h1 class="mt-2 type-h1">
        {{ isNotFound ? t('notFound.title') : error.statusMessage }}
      </h1>
      <p
        v-if="isNotFound"
        class="mt-3 type-body"
      >
        {{ t('notFound.description') }}
      </p>

      <div class="mt-block flex flex-wrap gap-3">
        <Button
          variant="primary"
          :to="localePath('/')"
        >
          {{ t('notFound.toHome') }}
        </Button>
        <Button
          variant="secondary"
          :to="localePath('/projects')"
        >
          {{ t('notFound.toProjects') }}
        </Button>
      </div>
    </div>
  </NuxtLayout>
</template>
