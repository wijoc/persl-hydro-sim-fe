<script setup lang="ts">
import { useToast } from '@/core/composables/useToast'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import type { IconName } from '@/core/icons'

const { toasts, removeToast } = useToast()

const getVariantClasses = (variant: string) => {
  const map: Record<string, string> = {
    success: 'bg-green-100 text-green-800 border-green-200',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    danger: 'bg-red-100 text-red-800 border-red-200',
    info: 'bg-blue-100 text-blue-800 border-blue-200',
    primary: 'bg-primary/10 text-primary border-primary/20',
    secondary: 'bg-gray-100 text-gray-800 border-gray-200',
  }
  return map[variant] || map.primary
}

const getVariantIcon = (variant: string): IconName => {
  const map: Record<string, IconName> = {
    success: 'check',
    warning: 'info-circle',
    danger: 'info-circle',
    info: 'info-circle',
  }
  return map[variant] || 'info-circle'
}
</script>

<template>
  <div class="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
    <TransitionGroup 
      name="toast" 
      enter-active-class="transition-all duration-300 ease-out" 
      enter-from-class="opacity-0 translate-x-8" 
      enter-to-class="opacity-100 translate-x-0" 
      leave-active-class="transition-all duration-200 ease-in absolute w-full" 
      leave-from-class="opacity-100" 
      leave-to-class="opacity-0 scale-95"
      move-class="transition-all duration-300 ease-in-out"
    >
      <div 
        v-for="toast in toasts" 
        :key="toast.id" 
        :class="[
          'pointer-events-auto flex items-start p-3 md:p-4 rounded shadow-lg border backdrop-blur-sm min-w-[280px] max-w-sm',
          getVariantClasses(toast.variant)
        ]"
      >
        <BaseIcon :name="getVariantIcon(toast.variant)" class="mr-3 shrink-0 mt-0.5" :size="20" />
        <div class="flex-1 mr-2 text-sm font-medium leading-tight">
          {{ toast.message }}
        </div>
        <button 
          @click="removeToast(toast.id)" 
          class="shrink-0 opacity-70 hover:opacity-100 transition-opacity p-0.5 -m-1"
        >
          <BaseIcon name="x" :size="16" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
