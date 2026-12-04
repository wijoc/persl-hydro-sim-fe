<script setup lang="ts">
import { ref } from 'vue'
import Header from '@/core/partials/Header.vue'
import Sidebar from '@/core/partials/Sidebar.vue'

/** When true the sidebar shows icons only */
const isSidebarCollapsed = ref(false)

const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value
}
</script>

<template>
  <div class="dashboard-shell">
    <!-- Sidebar -->
    <div class="dashboard-sidebar" :class="{ collapsed: isSidebarCollapsed }">
      <Sidebar :collapsed="isSidebarCollapsed" @toggle="toggleSidebar" />
    </div>
    <main class="dashboard-main">
      <!-- Header -->
      <Header />
      <!-- Main Content -->
      <slot />
    </main>
  </div>
</template>
