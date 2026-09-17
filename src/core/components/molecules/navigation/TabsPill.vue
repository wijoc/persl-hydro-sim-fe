<script setup lang="ts">
import { computed } from 'vue'

export interface TabItem {
  id: string
  label: string
}

interface Props {
  tabs: TabItem[]
  modelValue: string
  fullWidth?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const activeTab = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})
</script>

<template>
  <nav class="flex space-x-2" :class="{ 'w-full': fullWidth }" aria-label="Tabs">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      @click="activeTab = tab.id"
      :class="[
        'tab-pill',
        fullWidth ? 'flex-1 text-center' : ''
      ]"
      :aria-current="activeTab === tab.id ? 'page' : undefined"
    >
      {{ tab.label }}
    </button>
  </nav>
</template>
