<script setup lang="ts">
const { endpoints } = defineProps<{
  endpoints: readonly { method: string, path: string, description: string }[]
}>()

const { t } = useI18n()

/** Warna hanya penanda tambahan: nama method tetap tertulis. */
const methodClass: Record<string, string> = {
  GET: 'text-success',
  POST: 'text-accent',
  PUT: 'text-warning',
  PATCH: 'text-warning',
  DELETE: 'text-error',
}
</script>

<template>
  <!-- Bisa digulir di layar sempit; tabindex agar wilayah gulir terjangkau keyboard. -->
  <div
    class="overflow-x-auto border border-border rounded-[var(--radius-md)]"
    role="region"
    :aria-label="t('projectDetails.tableScroll')"
    tabindex="0"
  >
    <table class="w-full min-w-[32rem] text-left text-sm">
      <caption class="sr-only">
        {{ t('projectDetails.endpointsCaption') }}
      </caption>
      <thead class="bg-surface-2 text-fg">
        <tr>
          <th
            scope="col"
            class="px-4 py-2.5 font-semibold"
          >
            {{ t('projectDetails.method') }}
          </th>
          <th
            scope="col"
            class="px-4 py-2.5 font-semibold"
          >
            {{ t('projectDetails.path') }}
          </th>
          <th
            scope="col"
            class="px-4 py-2.5 font-semibold"
          >
            {{ t('projectDetails.description') }}
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-border">
        <tr
          v-for="(endpoint, i) in endpoints"
          :key="i"
        >
          <td class="px-4 py-2.5">
            <span
              class="font-mono text-xs font-bold"
              :class="methodClass[endpoint.method]"
            >{{ endpoint.method }}</span>
          </td>
          <td class="px-4 py-2.5">
            <code class="font-mono text-xs break-all text-fg">{{ endpoint.path }}</code>
          </td>
          <td class="px-4 py-2.5 text-fg-muted">
            {{ endpoint.description }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
