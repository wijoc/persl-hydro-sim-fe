<script setup lang="ts">
import type { IconName } from '@/core/icons'
import BaseButton from '@/core/components/atoms/BaseButton.vue'

interface Props {
  title: string
  submitLabel?: string
  submitIcon?: IconName
  /** Disables the submit button while saving */
  isSaving?: boolean
  /** Shown above the footer, example : the message of a failed request */
  errorMessage?: string
  /** Tailwind max width of the dialog */
  widthClass?: string
}

withDefaults(defineProps<Props>(), {
  submitLabel: 'Save',
  submitIcon: 'save',
  isSaving: false,
  errorMessage: '',
  widthClass: 'max-w-md',
})

const emit = defineEmits<{
  close: []
  submit: []
}>()
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
      @click.self="emit('close')"
    >
      <div
        class="bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-h-[90vh] flex flex-col overflow-hidden"
        :class="widthClass"
        role="dialog"
        aria-modal="true"
      >
        <form class="flex flex-col min-h-0" @submit.prevent="emit('submit')">
          <!-- Modal Header -->
          <div class="flex items-center justify-between px-5 py-4 border-b border-gray-200">
            <h3 class="text-base font-semibold text-gray-900">{{ title }}</h3>
            <button
              type="button"
              class="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Close"
              @click="emit('close')"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <!-- Modal Body -->
          <div class="px-5 py-4 flex flex-col gap-4 overflow-y-auto">
            <slot />
            <p v-if="errorMessage" class="text-xs text-destructive">{{ errorMessage }}</p>
          </div>

          <!-- Modal Footer -->
          <div class="flex justify-end gap-2 px-5 py-4 border-t border-gray-200">
            <BaseButton label="Cancel" color="muted" @click="emit('close')" />
            <BaseButton
              type="submit"
              :label="submitLabel"
              :icon="submitIcon"
              :disabled="isSaving"
              color="primary"
              class-name="gap-1"
            />
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>
