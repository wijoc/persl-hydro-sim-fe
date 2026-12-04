<script setup lang="ts">
import { computed } from 'vue'
import BaseDatePicker from '@/core/components/atoms/BaseDatePicker.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'

interface DateRange {
  start: string
  end: string
}

interface Props {
  modelValue?: DateRange
  size?: 'sm' | 'md' | 'lg' | 'fit'
  label?: string
  labelLayout?: 'inline' | 'stacked'
  labelClass?: string
  wrapperClass?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => ({ start: '', end: '' }),
  size: 'fit',
  labelLayout: 'inline',
  labelClass: '',
  wrapperClass: 'w-fit',
})

const emit = defineEmits(['update:modelValue'])

const updateStart = (val: string) => {
  emit('update:modelValue', { ...props.modelValue, start: val })
}

const updateEnd = (val: string) => {
  emit('update:modelValue', { ...props.modelValue, end: val })
}

const wrapperClasses = computed(() => {
  if (props.labelLayout === 'stacked') {
    return `flex flex-col gap-2 ${props.wrapperClass}`
  }
  return `flex gap-1 items-center ${props.wrapperClass}`
})

const labelClasses = computed(() => `${props.labelClass}`)
</script>

<template>
  <div :class="props.label ? wrapperClasses : 'flex items-center gap-2'">
    <template v-if="props.label">
      <template v-if="props.labelLayout === 'stacked'">
        <label :class="labelClasses">{{ props.label }}</label>
      </template>
      <template v-else>
        <span :class="labelClasses">{{ props.label }}</span>
        <span :class="labelClasses"> : </span>
      </template>
    </template>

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
  </div>
</template>
