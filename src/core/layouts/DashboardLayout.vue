<template>
  <div class="dashboard-shell">
    <!-- Sidebar -->
    <div class="dashboard-sidebar">
      <Sidebar />
    </div>
    <main class="dashboard-main">
      <!-- Header -->
      <Header />
      <div class="dashboard-content">
        <!-- Main Content -->
        <slot />
      </div>
    </main>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

import Header from '@/core/partials/header.vue'
import Sidebar from '@/core/partials/sidebar.vue'

export default defineComponent({
  name: 'DashboardLayout',
  components: {
    Header,
    Sidebar,
  },
})
</script>
