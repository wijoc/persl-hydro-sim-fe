<script setup lang="ts">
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

const selectTab = (id: string) => {
  emit('update:modelValue', id)
}
</script>

<template>
  <nav class="flex space-x-2" :class="{ 'w-full': fullWidth }" aria-label="Tabs">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      type="button"
      @click="selectTab(tab.id)"
      :class="[
        'tab-pill',
        fullWidth ? 'flex-1 text-center' : ''
      ]"
      :aria-current="props.modelValue === tab.id ? 'page' : undefined"
    >
      {{ tab.label }}
    </button>
  </nav>
</template>
