<script setup lang="ts">
import PageNavigation from '@/core/components/molecules/page/PageNavigation.vue'

interface Props {
  targetUrl?: string
  text?: string
}
const props = withDefaults(defineProps<Props>(), {
  targetUrl: '/datasets',
  text: 'Back to Dataset',
})
</script>

<template>
  <PageNavigation :path="targetUrl" :text="props.text" />
</template>
