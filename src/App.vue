<template>
  <main id="app">
    <component :is="this.$route.meta.layout || 'div'">
      <router-view />
    </component>
    <ToastContainer />
  </main>
</template>

<script setup lang="ts">
import ToastContainer from '@/core/components/molecules/display/ToastContainer.vue'
</script>

<script lang="ts">
export default {
  name: 'App',
}
</script>
