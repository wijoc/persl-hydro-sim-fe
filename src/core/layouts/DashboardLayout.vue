<template>
  <div class="w-screen h-screen overflow-hidden flex flex-row bg-red-600">
    <!-- Sidebar -->
    <Sidebar />
    <div class="w-full h-full flex flex-col overflow-hidden">
      <!-- Header -->
      <Header />
      <div class="w-full h-full overflow-hidden">
        <!-- Main Content -->
        <slot />
      </div>
    </div>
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
