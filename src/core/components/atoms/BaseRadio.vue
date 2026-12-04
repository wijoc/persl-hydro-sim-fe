<script setup lang="ts">
interface Props {
  modelValue?: string | number | boolean
  value: string | number | boolean
  name: string
  id?: string
  disabled?: boolean
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  id: () => `radio-${Math.random().toString(36).substr(2, 9)}`,
  disabled: false,
  className: '',
})

const emit = defineEmits(['update:modelValue'])

const handleChange = (e: Event) => {
  if ((e.target as HTMLInputElement).checked) {
    emit('update:modelValue', props.value)
  }
}
</script>

<template>
  <div class="inline-flex items-center relative shrink-0 aspect-square" :class="className || 'w-4'">
    <input
      type="radio"
      :id="id"
      :name="name"
      :value="value"
      :checked="modelValue === value"
      :disabled="disabled"
      class="peer appearance-none m-0 w-full h-full border-2 border-gray-300 rounded-full bg-white checked:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
      @change="handleChange"
    />
    <div
      class="absolute inset-0 m-auto w-1/2 h-1/2 rounded-full bg-primary pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity"
    ></div>
  </div>
</template>
