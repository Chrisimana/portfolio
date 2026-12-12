<template>
  <!-- Desktop (≥1024px): sidebar kiri tetap. Di bawah lg disembunyikan; TopBar + drawer mengambil alih. -->
  <aside
    class="sticky top-0 hidden h-screen w-[var(--sidebar-width)] shrink-0 overflow-y-auto border-r border-border bg-surface px-6 py-8 lg:block"
  >
    <SidebarContent priority-photo />
  </aside>
</template>
