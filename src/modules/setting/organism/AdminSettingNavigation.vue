<script setup lang="ts">
import PageNavigation from '@/core/components/molecules/page/PageNavigation.vue'

interface Props {
  targetUrl?: string
  text?: string
}
const props = withDefaults(defineProps<Props>(), {
  targetUrl: '/admin-settings',
  text: 'Back to Admin Settings',
})
</script>

<template>
  <PageNavigation :path="targetUrl" :text="text" />
</template>
