<script setup lang="ts">
import BaseDatePicker from '@/core/components/atoms/BaseDatePicker.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'

interface DateRange {
  start: string
  end: string
}

interface Props {
  modelValue?: DateRange
  size?: 'sm' | 'md' | 'lg' | 'fit'
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => ({ start: '', end: '' }),
  size: 'fit',
})

const emit = defineEmits(['update:modelValue'])

const updateStart = (val: string) => {
  emit('update:modelValue', { ...props.modelValue, start: val })
}

const updateEnd = (val: string) => {
  emit('update:modelValue', { ...props.modelValue, end: val })
}
</script>

<template>
  <div class="flex items-center gap-2">
    <BaseDatePicker
      :model-value="modelValue.start"
      :max="modelValue.end || undefined"
      :size="size"
      @update:model-value="updateStart"
    />
    <div class="text-gray-400 font-medium">
      <BaseIcon name="minus" :width="16" :height="16" />
    </div>
    <BaseDatePicker
      :model-value="modelValue.end"
      :min="modelValue.start || undefined"
      :size="size"
      @update:model-value="updateEnd"
    />
  </div>
</template>
