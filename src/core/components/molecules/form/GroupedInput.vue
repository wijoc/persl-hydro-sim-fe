<script setup lang="ts">
import { computed } from 'vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'

interface Props {
  modelValue: string
  type?: 'text' | 'password' | 'email' | 'number' | 'search' | 'tel' | 'url'
  attributes?: object
  size?: 'sm' | 'md' | 'lg'
  inputClass?: string
  wrapperClass?: string
  icon?: 'plus' | 'show' | 'search' | 'edit' | 'delete'
  iconPosition?: 'start' | 'end' | null
  error?: string
  invalid?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  type: 'text',
  attributes: () => {
    return {
      id: 'input-id',
      placeholder: 'Search...',
      disabled: false,
      readonly: false,
    }
  },
  size: 'md',
  inputClass: '',
  wrapperClass: 'w-fit',
  icon: undefined,
  iconPosition: null,
  error: '',
  invalid: false,
})

const sizeClasses = {
  sm: 'form-control-sm',
  md: '',
  lg: 'form-control-lg',
  fit: 'w-fit',
}

const inputClasses = computed(
  () =>
    `form-control-grouped ${sizeClasses[props.size]} ${props.inputClass} ${props.icon && props.iconPosition !== 'end' ? 'rounded-r' : 'rounded-l'} ${props.error || props.invalid ? 'invalid' : ''}`,
)
const wrapperClasses = computed(() => `${props.wrapperClass}`)

/* Handle input */
const emit = defineEmits(['update:modelValue'])

const handleInput = (event: Event) => {
  const input = event.target as HTMLInputElement
  emit('update:modelValue', input.value)
}
</script>

<template>
  <div :class="'flex flex-col gap-1 ' + wrapperClasses">
    <div class="flex flex-row items-center w-full">
      <div
        :class="
          'form-grouped-wrapper ' +
          (icon && iconPosition && iconPosition === 'start' ? 'rounded-l' : 'rounded-r')
        "
        v-if="icon && iconPosition !== 'end'"
      >
        <BaseIcon :name="icon" />
      </div>

      <input
        :value="modelValue"
        :type="type"
        :class="inputClasses"
        v-bind="attributes"
        @input="handleInput"
      />

      <div
        :class="
          'form-grouped-wrapper ' +
          (icon && iconPosition && iconPosition === 'end' ? 'rounded-r' : 'rounded-l')
        "
        v-if="icon && iconPosition === 'end'"
      >
        <BaseIcon :name="icon" />
      </div>
    </div>
    <span v-if="error" class="text-xs text-destructive">{{ error }}</span>
  </div>
</template>
