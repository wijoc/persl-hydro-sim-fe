<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'

/**
 * Picks a single year from a popup grid, like a date picker but for years only.
 * Browsers have no native year input, so this is a small custom one.
 */
interface Props {
  /** Selected year as text, e.g. "2001"; empty when nothing is picked */
  modelValue?: string
  min?: number
  max?: number
  placeholder?: string
  className?: string
  invalid?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  min: 1900,
  max: () => new Date().getFullYear(),
  placeholder: 'Select year',
  className: '',
  invalid: false,
  disabled: false,
})

const emit = defineEmits(['update:modelValue'])

/** Years shown per page of the popup */
const YEARS_PER_PAGE = 12

const isOpen = ref(false)
const wrapper = ref<HTMLElement | null>(null)

/** First year of the page currently shown in the popup */
const pageStart = ref(0)

/** Opens on the page that holds the selected year (or the max year) */
const openPicker = () => {
  const year = props.modelValue ? Number(props.modelValue) : props.max
  pageStart.value = year - ((year - props.min) % YEARS_PER_PAGE)
  isOpen.value = true
}

const togglePicker = () => {
  if (isOpen.value) {
    isOpen.value = false
  } else {
    openPicker()
  }
}

const yearsOnPage = computed(() => {
  const years: number[] = []
  for (let index = 0; index < YEARS_PER_PAGE; index++) {
    years.push(pageStart.value + index)
  }
  return years
})

const canGoBack = computed(() => pageStart.value > props.min)
const canGoForward = computed(() => pageStart.value + YEARS_PER_PAGE <= props.max)

const previousPage = () => {
  if (canGoBack.value) {
    pageStart.value -= YEARS_PER_PAGE
  }
}

const nextPage = () => {
  if (canGoForward.value) {
    pageStart.value += YEARS_PER_PAGE
  }
}

const isDisabled = (year: number): boolean => {
  return year < props.min || year > props.max
}

const selectYear = (year: number) => {
  if (isDisabled(year)) {
    return
  }
  emit('update:modelValue', String(year))
  isOpen.value = false
}

/** Close when clicking anywhere outside the picker */
const handleClickOutside = (event: MouseEvent) => {
  if (wrapper.value && !wrapper.value.contains(event.target as Node)) {
    isOpen.value = false
  }
}

onMounted(() => document.addEventListener('mousedown', handleClickOutside))
onBeforeUnmount(() => document.removeEventListener('mousedown', handleClickOutside))
</script>

<template>
  <div ref="wrapper" class="relative" @keydown.esc="isOpen = false">
    <button
      type="button"
      :class="[
        'form-control flex w-full items-center justify-between gap-2 bg-white text-left',
        invalid ? 'border-red-400' : '',
        className,
      ]"
      :aria-expanded="isOpen"
      aria-haspopup="dialog"
      :disabled="disabled"
      @click="togglePicker"
    >
      <span :class="modelValue ? 'text-gray-900' : 'text-gray-400'">
        {{ modelValue || placeholder }}
      </span>
      <BaseIcon name="calendar" class="text-gray-500" :size="18" />
    </button>

    <div
      v-if="isOpen"
      class="absolute left-0 z-20 mt-1 w-64 rounded-lg border border-gray-200 bg-white p-3 shadow-lg"
      role="dialog"
      aria-label="Select year"
    >
      <!-- Page navigation -->
      <div class="mb-2 flex items-center justify-between">
        <button
          type="button"
          class="rounded p-1 text-gray-600 hover:bg-gray-100 disabled:opacity-30"
          :disabled="!canGoBack"
          aria-label="Previous years"
          @click="previousPage"
        >
          <BaseIcon name="chevron-left" :size="18" />
        </button>
        <span class="text-sm font-semibold text-gray-700">
          {{ yearsOnPage[0] }} – {{ yearsOnPage[yearsOnPage.length - 1] }}
        </span>
        <button
          type="button"
          class="rounded p-1 text-gray-600 hover:bg-gray-100 disabled:opacity-30"
          :disabled="!canGoForward"
          aria-label="Next years"
          @click="nextPage"
        >
          <BaseIcon name="chevron-right" :size="18" />
        </button>
      </div>

      <!-- Year grid -->
      <div class="grid grid-cols-3 gap-1">
        <button
          v-for="year in yearsOnPage"
          :key="year"
          type="button"
          :disabled="isDisabled(year)"
          :class="[
            'rounded py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:text-gray-300',
            String(year) === modelValue
              ? 'bg-primary font-semibold text-white'
              : 'text-gray-700 hover:bg-gray-100',
          ]"
          @click="selectYear(year)"
        >
          {{ year }}
        </button>
      </div>
    </div>
  </div>
</template>
