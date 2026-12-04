<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

interface Props {
  modelValue?: string | number | null
  options: Array<{ value: string | number; label: string }>
  placeholder?: string
  size?: 'sm' | 'md' | 'lg' | 'fit'
  className?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: 'Select option...',
  size: 'fit',
  className: '',
  disabled: false,
  options: () => [],
})

const emit = defineEmits(['update:modelValue'])

const isOpen = ref(false)
const searchQuery = ref('')
const wrapperRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)

const sizeClasses: Record<string, string> = {
  sm: 'form-control-sm',
  md: '',
  lg: 'form-control-lg',
  fit: 'w-fit',
}

const tagClasses = computed(() => `form-control ${sizeClasses[props.size]} ${props.className}`)

const selectedLabel = computed(() => {
  const found = props.options.find((o) => o.value === props.modelValue)
  return found ? found.label : ''
})

const filteredOptions = computed(() => {
  if (!searchQuery.value) return props.options
  const q = searchQuery.value.toLowerCase()
  return props.options.filter((o) => o.label.toLowerCase().includes(q))
})

const toggleDropdown = () => {
  if (props.disabled) return
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    searchQuery.value = ''
    requestAnimationFrame(() => inputRef.value?.focus())
  }
}

/** Focus only opens. Toggling here would close the dropdown again right after a click opened it,
 * because opening focuses the search input */
const openDropdown = () => {
  if (props.disabled || isOpen.value) return
  isOpen.value = true
  searchQuery.value = ''
}

const selectOption = (option: { value: string | number; label: string }) => {
  emit('update:modelValue', option.value)
  isOpen.value = false
  searchQuery.value = ''
}

const clearSelection = (e: Event) => {
  if (props.disabled) return
  e.stopPropagation()
  emit('update:modelValue', '')
  searchQuery.value = ''
}

/* Close on outside click */
const handleClickOutside = (e: MouseEvent) => {
  if (wrapperRef.value && !wrapperRef.value.contains(e.target as Node)) {
    isOpen.value = false
    searchQuery.value = ''
  }
}

onMounted(() => document.addEventListener('click', handleClickOutside))
onBeforeUnmount(() => document.removeEventListener('click', handleClickOutside))
</script>

<template>
  <div ref="wrapperRef" class="search-select-wrapper" :class="className">
    <!-- Trigger -->
    <div
      :class="[tagClasses, 'search-select-trigger', { 'opacity-50 cursor-not-allowed': disabled }]"
      @click="toggleDropdown"
      @focusin="openDropdown"
    >
      <span v-if="selectedLabel && !isOpen" class="search-select-value">{{ selectedLabel }}</span>
      <input
        v-else
        ref="inputRef"
        v-model="searchQuery"
        type="text"
        :disabled="disabled"
        class="search-select-input"
        :placeholder="selectedLabel || placeholder"
        @click.stop
      />
      <div class="search-select-actions">
        <span
          v-if="selectedLabel && !disabled"
          class="search-select-clear"
          @click="clearSelection"
          title="Clear"
        >
          &times;
        </span>
        <svg
          class="search-select-chevron"
          :class="{ 'rotate-180': isOpen }"
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="m12 15.586-4.293-4.293-1.414 1.414L12 18.414l5.707-5.707-1.414-1.414z" />
        </svg>
      </div>
    </div>

    <!-- Dropdown -->
    <Transition name="dropdown">
      <div v-if="isOpen" class="search-select-dropdown">
        <div v-if="filteredOptions.length === 0" class="search-select-no-results">
          No results found
        </div>
        <div
          v-for="option in filteredOptions"
          :key="option.value"
          class="search-select-option"
          :class="{ 'search-select-option--active': option.value === modelValue }"
          @click="selectOption(option)"
        >
          {{ option.label }}
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.search-select-wrapper {
  position: relative;
  min-width: 180px;
}

.search-select-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  cursor: pointer;
  user-select: none;
}

.search-select-value {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.search-select-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: inherit;
  color: inherit;
  min-width: 0;
}

.search-select-input::placeholder {
  color: rgba(0, 0, 0, 0.35);
}

.search-select-actions {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  flex-shrink: 0;
}

.search-select-clear {
  font-size: 1.1rem;
  line-height: 1;
  color: rgba(0, 0, 0, 0.4);
  cursor: pointer;
  padding: 0 0.15rem;
  transition: color 0.15s;
}

.search-select-clear:hover {
  color: rgba(0, 0, 0, 0.8);
}

.search-select-chevron {
  color: rgba(0, 0, 0, 0.4);
  transition: transform 0.2s ease;
  flex-shrink: 0;
}

.search-select-dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  z-index: 50;
  background: white;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  max-height: 220px;
  overflow-y: auto;
}

.search-select-option {
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;
  cursor: pointer;
  transition:
    background-color 0.1s,
    color 0.1s;
}

.search-select-option:hover {
  background-color: var(--color-accent, #f0f4ff);
}

.search-select-option--active {
  background-color: var(--color-primary, #3b82f6);
  color: white;
}

.search-select-option--active:hover {
  background-color: var(--color-primary-hover, #2563eb);
}

.search-select-no-results {
  padding: 0.75rem;
  text-align: center;
  font-size: 0.875rem;
  color: rgba(0, 0, 0, 0.4);
}

/* Transition */
.dropdown-enter-active,
.dropdown-leave-active {
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
