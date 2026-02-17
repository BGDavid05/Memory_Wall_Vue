import { ref } from 'vue'

// Inner types for modal management
interface Wall {
  _id: string
  name: string
  description: string
  coverImage?: string
}

export function useModal() {
  const isCreateWallModalOpen = ref<boolean>(false)
  const editWall = ref<Wall | null>(null)

  const openCreateWallModal = (): void => {
    editWall.value = null
    isCreateWallModalOpen.value = true
  }

  const openEditWallModal = (wall: Wall): void => {
    editWall.value = wall
    isCreateWallModalOpen.value = true
  }

  const closeCreateWallModal = (): void => {
    isCreateWallModalOpen.value = false
    editWall.value = null
  }

  return {
    // State
    isCreateWallModalOpen,
    editWall,
    
    // Actions
    openCreateWallModal,
    openEditWallModal,
    closeCreateWallModal
  }
}