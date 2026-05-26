<script setup lang="ts">
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'

interface Props {
  modelValue?: boolean
  id?: string
  disabled?: boolean
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  id: () => `checkbox-${Math.random().toString(36).substr(2, 9)}`,
  disabled: false,
  className: '',
})

const emit = defineEmits(['update:modelValue'])

const handleChange = (e: Event) => {
  emit('update:modelValue', (e.target as HTMLInputElement).checked)
}
</script>

<template>
  <div class="inline-flex items-center relative shrink-0 aspect-square" :class="className || 'w-4'">
    <input
      type="checkbox"
      :id="id"
      :checked="modelValue"
      :disabled="disabled"
      class="peer appearance-none m-0 w-full h-full border-2 border-gray-300 rounded-sm bg-white checked:bg-primary checked:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
      @change="handleChange"
    />
    <BaseIcon
      name="check"
      class-name="absolute inset-0 w-full h-full p-[2px] pointer-events-none opacity-0 peer-checked:opacity-100 text-white transition-opacity"
    />
  </div>
</template>
