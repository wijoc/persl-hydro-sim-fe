<script setup lang="ts">
import { computed, ref } from 'vue'
import BaseInput from '@/core/components/atoms/BaseInput.vue'
import EyeBigIcon from '@/core/icons/EyeBigIcon.vue'
import EyeClosedIcon from '@/core/icons/EyeClosedIcon.vue'

interface Props {
  modelValue: string
  attributes?: object
  size?: 'sm' | 'md' | 'lg'
  inputClass?: string
  wrapperClass?: string
  error?: string
  invalid?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  attributes: () => {
    return {
      id: 'password-input',
      placeholder: 'Enter password',
      disabled: false,
      readonly: false,
    }
  },
  size: 'md',
  inputClass: '',
  wrapperClass: 'w-full',
  error: '',
  invalid: false,
})

/* Toggle visibility state */
const isPasswordVisible = ref(false)

const togglePasswordVisibility = () => {
  isPasswordVisible.value = !isPasswordVisible.value
}

const inputType = computed(() => (isPasswordVisible.value ? 'text' : 'password'))
const inputClasses = computed(
  () => `pr-10 ${props.inputClass} ${props.error || props.invalid ? 'invalid' : ''}`,
)
const wrapperClasses = computed(() => `${props.wrapperClass}`)

/* Handle input */
const emit = defineEmits(['update:modelValue'])

const handleInput = (value: string) => {
  emit('update:modelValue', value)
}
</script>

<template>
  <div :class="'flex flex-col gap-1 ' + wrapperClasses">
    <div class="relative w-full">
      <BaseInput
        :model-value="modelValue"
        :type="inputType"
        :attributes="attributes"
        :size="size"
        :class-name="inputClasses"
        @update:modelValue="handleInput"
      />

      <button
        type="button"
        class="absolute inset-y-0 right-0 flex items-center pr-2 text-accent-muted-foreground opacity-50 hover:opacity-100 transition-opacity"
        @click="togglePasswordVisibility"
      >
        <EyeBigIcon v-if="isPasswordVisible" :size="'20'" />
        <EyeClosedIcon v-else :size="'20'" />
      </button>
    </div>
    <span v-if="error" class="text-xs text-destructive">{{ error }}</span>
  </div>
</template>
