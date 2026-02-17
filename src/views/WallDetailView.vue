<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Loading State -->
    <div v-if="wallStore.isLoading" class="flex items-center justify-center min-h-screen">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>

    <!-- Error State -->
    <div v-else-if="!currentWall" class="flex items-center justify-center min-h-screen">
      <div class="text-center">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">Wall not found</h3>
        <p class="mt-1 text-sm text-gray-500">The wall you're looking for doesn't exist or you don't have access to it.</p>
        <div class="mt-6">
          <router-link
            to="/dashboard"
            class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Back to Dashboard
          </router-link>
        </div>
      </div>
    </div>

    <!-- Wall Content -->
    <div v-else>
      <!-- Hero Section -->
      <div class="relative h-64 bg-gradient-to-r from-blue-600 to-purple-600">
        <div 
          v-if="currentWall.coverImage"
          class="absolute inset-0 bg-cover bg-center"
          :style="{ backgroundImage: `url(${currentWall.coverImage})` }"
        >
          <div class="absolute inset-0 bg-black bg-opacity-40"></div>
        </div>
        
        <div class="relative h-full flex items-end">
          <div class="w-full px-6 pb-6">
            <div class="flex items-center justify-between">
              <div>
                <h1 class="text-3xl font-bold text-white mb-2">{{ currentWall.name }}</h1>
                <p v-if="currentWall.description" class="text-blue-100 text-lg mb-2">
                  {{ currentWall.description }}
                </p>
                <div class="flex items-center space-x-4 text-blue-100">
                  <span>by {{ currentWall.createdByName || 'Unknown' }}</span>
                  <span>•</span>
                  <span>{{ memoryStore.totalCount }} memories</span>
                  <span>•</span>
                  <span>{{ formatDate(currentWall.createdAt) }}</span>
                </div>
              </div>
              
              <!-- Action Buttons -->
              <div class="flex items-center space-x-3">
                <button
                  v-if="canEditWall"
                  @click="openCreateMemoryModal"
                  class="bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <span>Add Memory</span>
                </button>

                <button
                  v-if="canManageWall"
                  @click="openInviteUserModal"
                  class="bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <span>Invite</span>
                </button>

                <button
                  v-if="canManageWall"
                  @click="openMembersModal"
                  class="bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                  <span>Members</span>
                </button>
                
                <button
                  v-if="canEditWall"
                  @click="() => openEditWallModal(currentWall)"
                  class="bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <span>Edit Wall</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Memories Section -->
      <div class="max-w-7xl mx-auto px-6 py-8">
        <!-- Memories Header -->
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-2xl font-bold text-gray-900">Memories</h2>
          <div class="flex items-center space-x-4">
            <!-- Sort dropdown -->
            <select
              v-model="sortBy"
              class="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="memory-date">By Memory Date</option>
            </select>
          </div>
        </div>

        <!-- Loading Memories State -->
        <div v-if="memoryStore.isLoading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="i in 6" :key="i" class="bg-white rounded-lg shadow-sm border border-gray-200 animate-pulse">
            <div class="h-48 bg-gray-200 rounded-t-lg"></div>
            <div class="p-4">
              <div class="h-4 bg-gray-200 rounded mb-2"></div>
              <div class="h-3 bg-gray-200 rounded w-2/3"></div>
            </div>
          </div>
        </div>

        <!-- Empty Memories State -->
        <div v-else-if="memoryStore.memories.length === 0" class="text-center py-12">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No memories yet</h3>
          <p class="mt-1 text-sm text-gray-500">Start creating memories to bring this wall to life.</p>
          <div class="mt-6">
            <button
              @click="openCreateMemoryModal"
              class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              <svg class="-ml-1 mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add First Memory
            </button>
          </div>
        </div>

        <!-- Memories Grid -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div 
            v-for="memory in sortedMemories" 
            :key="memory._id"
            class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer group relative"
            @click="openMemoryModal(memory)"
          >
            <!-- Memory Image -->
            <div v-if="memory.assets && memory.assets.length > 0" class="h-48 bg-gray-200 relative overflow-hidden">
              <img 
                :src="memory.assets[0].url" 
                :alt="memory.title"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
              
              <!-- Edit/Delete overlay for creators -->
              <div 
                v-if="canEditMemory(memory)"
                class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100"
              >
                <div class="flex space-x-2">
                  <button
                    @click.stop="openEditMemoryModal(memory)"
                    class="bg-white bg-opacity-90 hover:bg-opacity-100 text-gray-800 p-2 rounded-full transition-colors shadow-lg"
                    title="Edit memory"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  
                  <button
                    @click.stop="deleteMemory(memory)"
                    class="bg-red-500 bg-opacity-90 hover:bg-opacity-100 text-white p-2 rounded-full transition-colors shadow-lg"
                    title="Delete memory"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
            
            <!-- No image placeholder -->
            <div v-else class="h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative">
              <svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              
              <!-- Edit/Delete overlay for text-only memories -->
              <div 
                v-if="canEditMemory(memory)"
                class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100"
              >
                <div class="flex space-x-2">
                  <button
                    @click.stop="openEditMemoryModal(memory)"
                    class="bg-white bg-opacity-90 hover:bg-opacity-100 text-gray-800 p-2 rounded-full transition-colors shadow-lg"
                    title="Edit memory"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  
                  <button
                    @click.stop="deleteMemory(memory)"
                    class="bg-red-500 bg-opacity-90 hover:bg-opacity-100 text-white p-2 rounded-full transition-colors shadow-lg"
                    title="Delete memory"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- Memory Content -->
            <div class="p-4">
              <h3 class="font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                {{ memory.title }}
              </h3>
              <p v-if="memory.content" class="text-gray-600 text-sm mb-3 line-clamp-2">
                {{ memory.content }}
              </p>
              <div class="flex items-center justify-between text-sm text-gray-500">
                <span>{{ formatDate(memory.memoryDate) }}</span>
                <div class="flex items-center space-x-2">
                  <span>by {{ memory.createdBy?.name || 'Unknown' }}</span>
                  <div v-if="memory.assets && memory.assets.length > 1" class="flex items-center space-x-1">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>+{{ memory.assets.length - 1 }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <InviteUserModal
      :isOpen="isInviteModalOpen"
      :wallId="wallId"
      :wallName="currentWall?.name"
      @close="closeInviteModal"
      @success="handleInviteSuccess"
    />

    <ManageMembersModal
      :isOpen="isMembersModalOpen"
      :wallId="wallId"
      :wallName="currentWall?.name"
      :wallCreatorId="wallCreatorId"
      @close="closeMembersModal"
      @openInvite="openInviteFromMembers"
    />

    <CreateMemoryModal
      :isOpen="isCreateMemoryModalOpen"
      :wallId="wallId"
      :editMemory="editMemory ?? undefined"
      @close="closeCreateMemoryModal"
      @success="handleMemorySuccess"
    />

    <MemoryDetailModal
      :isOpen="isMemoryDetailModalOpen"
      :memory="selectedMemory"
      :canEdit="selectedMemory ? canEditMemory(selectedMemory) : false"
      @close="closeMemoryDetailModal"
      @edit="handleMemoryEdit"
      @delete="handleMemoryDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useWallStore } from '@/stores/wall'
import { useMemoryStore } from '@/stores/memory'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import InviteUserModal from '@/modals/InviteUserModal.vue'
import ManageMembersModal from '@/modals/ManageMembersModal.vue'
import CreateMemoryModal from '@/modals/CreateMemoryModal.vue'
import MemoryDetailModal from '@/modals/MemoryDetailModal.vue'

// Types
interface Memory {
  _id: string
  title: string
  content: string
  memoryDate: string
  createdAt: string
  createdBy?: {
    _id: string
    name: string
  }
  assets: Array<{
    type: "image"
    url: string
    publicId: string
  }>
}

interface Wall {
  _id: string
  name: string
  description?: string
  coverImage?: string
  createdAt: string
  createdBy?: string
  createdByName?: string
  role?: string
  memoryCount?: number
}

// Stores and router
const wallStore = useWallStore()
const memoryStore = useMemoryStore()
const authStore = useAuthStore()
const toastStore = useToastStore()
const route = useRoute()
const router = useRouter()

// Inject modal functions
const openEditWallModal = inject<(wall: Wall) => void>('openEditWallModal')!

// Reactive state
const sortBy = ref<string>('newest')
const isInviteModalOpen = ref<boolean>(false)
const isMembersModalOpen = ref<boolean>(false)
const isCreateMemoryModalOpen = ref<boolean>(false)
const editMemory = ref<Memory | null>(null)
const isMemoryDetailModalOpen = ref<boolean>(false)
const selectedMemory = ref<Memory | null>(null)

// Computed properties with safer access patterns
const wallId = computed<string>(() => route.params.id as string)

const currentWall = computed<Wall | null>(() => wallStore.currentWall)

const canEditWall = computed<boolean>(() => {
  const user = authStore.user
  if (!user) return false

  const wall = currentWall.value
  if (!wall) return false

  // Wall creator can edit
  if (wall.createdByName === user.name) return true

  // Wall admin can edit
  if (wall.role === 'admin') return true

  // Viewers cannot edit
  return false
})

const wallCreatorId = computed<string>(() => {
  const wall = currentWall.value
  if (!wall?.createdBy) return ''
  
  if (typeof wall.createdBy === 'object' && wall.createdBy !== null) {
    const createdByObj = wall.createdBy as { _id?: string }
    return createdByObj._id || ''
  }
  
  return wall.createdBy.toString()
})

const canManageWall = computed<boolean>(() => canEditWall.value)

const sortedMemories = computed<Memory[]>(() => {
  const sorted = [...memoryStore.memories]
  
  switch (sortBy.value) {
    case 'oldest':
      return sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    case 'memory-date':
      return sorted.sort((a, b) => new Date(b.memoryDate).getTime() - new Date(a.memoryDate).getTime())
    default: // newest
      return sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }
})

// Methods
const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const canEditMemory = (memory: Memory): boolean => {
  const user = authStore.user
  if (!user) return false
  
  // Memory creator can always edit their own memories
  if (memory.createdBy?._id === user.id) return true
  
  // Only wall creator and admins can edit other people's memories
  const wall = currentWall.value
  if (!wall) return false
  
  // Wall creator can edit any memory
  if (wall.createdByName === user.name) return true
  
  // Wall admin can edit any memory
  if (wall.role === 'admin') return true
  
  // Viewers cannot edit other people's memories
  return false
}

// Memory modal management
const openCreateMemoryModal = (): void => {
  editMemory.value = null
  isCreateMemoryModalOpen.value = true
}

const openEditMemoryModal = (memory: Memory): void => {
  editMemory.value = memory
  isCreateMemoryModalOpen.value = true
}

const closeCreateMemoryModal = (): void => {
  isCreateMemoryModalOpen.value = false
  editMemory.value = null
}

const handleMemorySuccess = (memory: Memory): void => {
  console.log('Memory operation successful:', memory.title)
  // Memory store automatically updates the list
  
  // Update selectedMemory if it's the same memory being edited
  if (selectedMemory.value && selectedMemory.value._id === memory._id) {
    selectedMemory.value = memory
  }
}

const openMemoryModal = (memory: Memory): void => {
  selectedMemory.value = memory
  isMemoryDetailModalOpen.value = true
}

const closeMemoryDetailModal = (): void => {
  isMemoryDetailModalOpen.value = false
  selectedMemory.value = null
}

const handleMemoryEdit = (memory: Memory): void => {
  // Close detail modal and open edit modal
  closeMemoryDetailModal()
  editMemory.value = memory
  isCreateMemoryModalOpen.value = true
}

const handleMemoryDelete = async (memory: Memory): Promise<void> => {
  // Close detail modal first
  closeMemoryDetailModal()
  
  // Delete memory
  try {
    const result = await memoryStore.deleteMemory(wallId.value, memory._id)
    
    if (result.success) {
      toastStore.success('Memory Deleted', `${memory.title} has been deleted successfully`)
    } else {
      toastStore.error('Delete Failed', result.message || 'Unable to delete memory')
    }
  } catch (error) {
    console.error('Delete memory error:', error)
    toastStore.error('Error', 'An unexpected error occurred')
  }
}

const deleteMemory = async (memory: Memory): Promise<void> => {
  if (!confirm(`Are you sure you want to delete "${memory.title}"?`)) {
    return
  }

  try {
    const result = await memoryStore.deleteMemory(wallId.value, memory._id)
    
    if (result.success) {
      toastStore.success('Memory Deleted', `${memory.title} has been deleted successfully`)
    } else {
      toastStore.error('Delete Failed', result.message || 'Unable to delete memory')
    }
  } catch (error) {
    console.error('Delete memory error:', error)
    toastStore.error('Error', 'An unexpected error occurred')
  }
}

// Wall modal management functions
const openInviteUserModal = (): void => {
  isInviteModalOpen.value = true
}

const closeInviteModal = (): void => {
  isInviteModalOpen.value = false
}

const handleInviteSuccess = (): void => {
  // Refresh members if members modal is open
  if (isMembersModalOpen.value) {
    // The ManageMembersModal will auto-refresh when it detects changes
  }
}

const openMembersModal = (): void => {
  isMembersModalOpen.value = true
}

const closeMembersModal = (): void => {
  isMembersModalOpen.value = false
}

const openInviteFromMembers = (): void => {
  // Close members modal and open invite modal
  isMembersModalOpen.value = false
  isInviteModalOpen.value = true
}

// Load wall and memory data on mount
onMounted(async (): Promise<void> => {
  // Load wall data first
  const wallResult = await wallStore.fetchWallById(wallId.value)
  
  if (!wallResult.success) {
    // Wall not found or access denied, redirect to dashboard
    router.push('/dashboard')
    return
  }
  
  // Load memories for this wall
  const memoryResult = await memoryStore.fetchWallMemories(wallId.value)
  
  if (!memoryResult.success) {
    console.error('Failed to load memories:', memoryResult.message)
    toastStore.error('Load Failed', 'Unable to load memories')
  }
})
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>