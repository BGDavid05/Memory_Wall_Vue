import { defineStore } from 'pinia'
import { ref } from 'vue'

// Inner types for this store
interface Toast {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  duration?: number
}

export const useToastStore = defineStore('toast', () => {
  const toasts = ref<Toast[]>([])

  const addToast = (toast: Omit<Toast, 'id'>): string => {
    const id: string = Date.now().toString() + Math.random().toString(36).substr(2, 9)
    const newToast: Toast = {
      id,
      duration: 5000, // default 5 seconds
      ...toast
    }

    toasts.value.push(newToast)

    // Auto remove toast after duration
    if (newToast.duration && newToast.duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, newToast.duration)
    }

    return id
  }

  const removeToast = (id: string): void => {
    const index: number = toasts.value.findIndex((toast: Toast) => toast.id === id)
    if (index > -1) {
      toasts.value.splice(index, 1)
    }
  }

  const clearAllToasts = (): void => {
    toasts.value = []
  }

  // Helper methods for different toast types
  const success = (title: string, message?: string): string => {
    return addToast({ type: 'success', title, message })
  }

  const error = (title: string, message?: string): string => {
    return addToast({ type: 'error', title, message })
  }

  const warning = (title: string, message?: string): string => {
    return addToast({ type: 'warning', title, message })
  }

  const info = (title: string, message?: string): string => {
    return addToast({ type: 'info', title, message })
  }

  return {
    toasts,
    addToast,
    removeToast,
    clearAllToasts,
    success,
    error,
    warning,
    info
  }
})