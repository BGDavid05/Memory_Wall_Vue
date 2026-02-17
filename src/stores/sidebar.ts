import { defineStore } from 'pinia'
import { ref } from 'vue'

// Inner types for this store
interface SidebarState {
  isCollapsed: boolean
}

export const useSidebarStore = defineStore('sidebar', () => {
  const isCollapsed = ref<boolean>(false)

  // Load sidebar state from localStorage on initialization
  const initializeSidebar = (): void => {
    const savedState: string | null = localStorage.getItem('memorywall-sidebar-collapsed')
    if (savedState !== null) {
      isCollapsed.value = JSON.parse(savedState)
    }
  }

  // Toggle sidebar state and save to localStorage
  const toggleSidebar = (): void => {
    isCollapsed.value = !isCollapsed.value
    localStorage.setItem('memorywall-sidebar-collapsed', JSON.stringify(isCollapsed.value))
  }

  return {
    isCollapsed,
    initializeSidebar,
    toggleSidebar
  }
})