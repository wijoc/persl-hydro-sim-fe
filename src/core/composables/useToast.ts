import { ref } from 'vue'

export type ToastVariant = 'success' | 'warning' | 'danger' | 'info' | 'primary' | 'secondary'

export interface Toast {
  id: string
  message: string
  variant: ToastVariant
}

const toasts = ref<Toast[]>([])

export function useToast() {
  const addToast = (message: string, variant: ToastVariant = 'info', durationMs: number = 3000) => {
    const id = Math.random().toString(36).substring(2, 9)
    toasts.value.push({ id, message, variant })
    
    if (durationMs > 0) {
      setTimeout(() => {
        removeToast(id)
      }, durationMs)
    }
  }

  const removeToast = (id: string) => {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }

  return {
    toasts,
    addToast,
    removeToast
  }
}
