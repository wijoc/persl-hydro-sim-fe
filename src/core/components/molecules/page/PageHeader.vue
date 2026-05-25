<script setup lang="ts">
import { computed } from 'vue'
// import BaseButton from '@/core/components/atoms/BaseButton.vue'

interface Props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Title',
  description: 'This is Page Description',
})

const titleWrapperClasses = computed(() => 'page-header-title')
const descriptionClasses = computed(() => 'page-header-description')
const actionWrapperClasses = computed(() => 'page-header-actions')
</script>

<template>
  <div class="page-header">
    <div :class="titleWrapperClasses">
      <h1>{{ title }}</h1>
      <p :class="descriptionClasses">{{ description }}</p>
    </div>
    <div :class="actionWrapperClasses">
      <slot name="actions" />
    </div>
  </div>
</template>
