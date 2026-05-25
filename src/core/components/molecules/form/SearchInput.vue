<script setup lang="ts">
import { computed } from 'vue'
import BaseInput from '@/core/components/atoms/BaseInput.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'

interface Props {
  modelValue: string
  attributes?: object
  size?: 'sm' | 'md' | 'lg'
  inputClass?: string
  wrapperClass?: string
  withIcon?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  attributes: () => {
    return {
      id: 'input-id',
      type: 'text',
      placeholder: 'Search...',
      disabled: false,
      readonly: false,
    }
  },
  size: 'md',
  inputClass: '',
  wrapperClass: 'w-full',
  withIcon: true,
})

const inputClasses = computed(() => `${props.withIcon ? 'pl-10' : ''} ${props.inputClass}`)
const wrapperClasses = computed(() => `${props.wrapperClass}`)

/* Handle input */
const emit = defineEmits(['update:modelValue'])

const handleInput = (value: string) => {
  emit('update:modelValue', value)
}
</script>

<template>
  <div :class="'relative ' + wrapperClasses">
    <div
      class="absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none text-accent-muted-foreground opacity-50"
    >
      <BaseIcon :name="'search'" v-if="withIcon" />
    </div>

    <!-- Here we using v-model binding from parent but v-model only available for modelValue,
     so we binding value to modelValue instead of value -->
    <BaseInput
      :model-value="modelValue"
      :attributes="attributes"
      :size="size"
      :class-name="inputClasses"
      @update:modelValue="handleInput"
    />
  </div>
</template>
