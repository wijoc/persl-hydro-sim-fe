<script setup lang="ts">
import Header from '@/core/partials/Header.vue'
import Sidebar from '@/core/partials/Sidebar.vue'
</script>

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
