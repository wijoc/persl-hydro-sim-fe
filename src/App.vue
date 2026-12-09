<template>
  <main id="app">
    <component :is="$route.meta.layout || 'div'">
      <ActiveOrganizationGate :required="$route.meta.requiresActiveOrganization === true">
        <router-view />
      </ActiveOrganizationGate>
    </component>
    <ToastContainer />
  </main>
</template>

<script setup lang="ts">
import ToastContainer from '@/core/components/molecules/display/ToastContainer.vue'
import ActiveOrganizationGate from '@/modules/organization/components/ActiveOrganizationGate.vue'
</script>

<script lang="ts">
export default {
  name: 'App',
}
</script>
