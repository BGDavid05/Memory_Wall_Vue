<template>
  <div class="min-h-screen bg-gray-50 p-6">
    <!-- Header -->
    <div class="mb-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">My Walls</h1>
          <p class="text-gray-600 mt-2">
            Manage and organize your memory walls
          </p>
        </div>
        
        <button
          @click="handleCreateWall"
          :disabled="wallStore.isLoading"
          class="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center space-x-2 shadow-sm"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span>Create New Wall</span>
        </button>
      </div>
    </div>

    <!-- Search and Filter -->
    <div class="mb-6 flex flex-col sm:flex-row gap-4">
      <div class="flex-1">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search walls..."
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      <select
        v-model="sortBy"
        class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="newest">Newest First</option>
        <option value="oldest">Oldest First</option>
        <option value="name">Name A-Z</option>
        <option value="memories">Most Memories</option>
        <option value="members">Most Members</option>
      </select>
    </div>

    <!-- Loading State -->
    <div v-if="wallStore.isLoading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <div v-for="i in 8" :key="i" class="bg-white rounded-lg shadow-sm border border-gray-200 animate-pulse">
        <div class="h-48 bg-gray-200 rounded-t-lg"></div>
        <div class="p-6">
          <div class="h-4 bg-gray-200 rounded mb-2"></div>
          <div class="h-3 bg-gray-200 rounded w-2/3"></div>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="hasError" class="text-center py-16">
      <div class="mx-auto w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mb-4">
        <svg class="w-12 h-12 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h3 class="text-lg font-medium text-gray-900 mb-2">Failed to load walls</h3>
      <p class="text-gray-600 mb-6">There was an error loading your walls. Please try again.</p>
      <button
        @click="retryLoad"
        :disabled="isRetrying"
        class="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-medium transition-colors"
      >
        <span v-if="isRetrying">Retrying...</span>
        <span v-else">Try Again</span>
      </button>
    </div>

    <!-- Empty State -->
    <div v-else-if="filteredWalls.length === 0 && !wallStore.isLoading" class="text-center py-16">
      <div class="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      </div>
      <h3 class="text-lg font-medium text-gray-900 mb-2">
        {{ searchQuery ? 'No walls found' : 'No walls yet' }}
      </h3>
      <p class="text-gray-600 mb-6">
        {{ searchQuery ? 'Try adjusting your search criteria' : 'Create your first memory wall to start preserving your precious moments' }}
      </p>
      <button
        v-if="!searchQuery"
        @click="handleCreateWall"
        class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
      >
        Create Your First Wall
      </button>
    </div>

    <!-- Walls Grid -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <div 
        v-for="wall in filteredWalls" 
        :key="wall._id"
        class="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 cursor-pointer group relative"
      >
        <!-- Cover Image és overlay -->
        <div 
          class="relative h-48 bg-gradient-to-br from-blue-400 to-purple-500 rounded-t-lg overflow-hidden"
          @click="navigateToWall(wall._id)"
        >
          <img 
            v-if="wall.coverImage" 
            :src="wall.coverImage" 
            :alt="wall.name"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
          <div v-else class="flex items-center justify-center h-full text-white text-4xl font-bold">
            {{ wall.name.charAt(0).toUpperCase() }}
          </div>
          
          <!-- Overlay csak hover-nél jelenik meg -->
          <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
            <div class="flex space-x-2">
              <!-- Edit button -->
              <button
                @click.stop="openEditModal(wall)"
                class="bg-white bg-opacity-90 hover:bg-opacity-100 text-gray-800 p-2 rounded-full transition-colors shadow-lg"
                title="Edit wall"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              
              <!-- Delete button -->
              <button
                @click.stop="openDeleteModal(wall)"
                class="bg-red-500 bg-opacity-90 hover:bg-opacity-100 text-white p-2 rounded-full transition-colors shadow-lg"
                title="Delete wall"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Content -->
        <div class="p-6" @click="navigateToWall(wall._id)">
          <h3 class="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
            {{ wall.name }}
          </h3>
          <p class="text-gray-600 text-sm mb-4 line-clamp-2">
            {{ wall.description || 'No description provided' }}
          </p>
          
          <div class="flex items-center justify-between text-sm text-gray-500">
            <span>{{ formatDate(wall.createdAt) }}</span>
            <div class="flex items-center space-x-4">
              <div class="flex items-center space-x-1">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                <span>{{ wall.memoryCount || 0 }}</span>
              </div>
              <div class="flex items-center space-x-1">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
                <span>{{ wall.memberCount || 1 }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div
      v-if="wallToDelete"
      class="fixed inset-0 z-50 overflow-y-auto"
    >
      <div class="fixed inset-0 bg-black bg-opacity-50 transition-opacity"></div>
      <div class="flex items-center justify-center min-h-screen px-4">
        <div class="relative bg-white rounded-lg p-6 max-w-md w-full">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Delete Wall</h3>
          <p class="text-sm text-gray-500 mb-6">
            Are you sure you want to delete <strong>{{ wallToDelete.name }}</strong>? 
            This action cannot be undone and all memories in this wall will be lost.
          </p>
          <div class="flex space-x-3">
            <button
              @click="wallToDelete = null"
              class="flex-1 bg-white py-2 px-4 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              @click="confirmDelete"
              :disabled="isDeleting"
              class="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-md text-sm font-medium transition-colors disabled:opacity-50"
            >
              <span v-if="isDeleting">Deleting...</span>
              <span v-else>Delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, inject, watch, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useWallStore } from '@/stores/wall'
import { useToastStore } from '@/stores/toast'
import { useAuthStore } from '@/stores/auth'

// Inner types
interface Wall {
  _id: string
  name: string
  description: string
  coverImage?: string
  createdAt: string
  memoryCount?: number
  memberCount?: number // ADDED: Now comes from backend
}

// Stores
const wallStore = useWallStore()
const toastStore = useToastStore()
const router = useRouter()
const authStore = useAuthStore()
// Inject modal functions
const openCreateWallModal = inject<() => void>('openCreateWallModal')
const openEditWallModal = inject<(wall: Wall) => void>('openEditWallModal')

// FIXED: Component state management
const isDataLoaded = ref<boolean>(false)
const hasError = ref<boolean>(false)
const isRetrying = ref<boolean>(false)
const isDeleting = ref<boolean>(false)
const wallToDelete = ref<Wall | null>(null)
const mountId = ref<string>(`mount-${Date.now()}-${Math.random()}`)

// Reactive state
const searchQuery = ref<string>('')
const sortBy = ref<string>('newest')

// FIXED: Prevent multiple mounts and API calls
let loadDataPromise: Promise<void> | null = null

// Computed properties
const filteredWalls = computed<Wall[]>(() => {
  let walls = [...wallStore.myWalls]

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    walls = walls.filter((wall: Wall) => 
      wall.name.toLowerCase().includes(query) || 
      (wall.description && wall.description.toLowerCase().includes(query))
    )
  }

  // Sort walls
  switch (sortBy.value) {
    case 'oldest':
      walls.sort((a: Wall, b: Wall) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      break
    case 'name':
      walls.sort((a: Wall, b: Wall) => a.name.localeCompare(b.name))
      break
    case 'memories':
      walls.sort((a: Wall, b: Wall) => (b.memoryCount || 0) - (a.memoryCount || 0))
      break
    case 'members': // NEW: Sort by member count
      walls.sort((a: Wall, b: Wall) => (b.memberCount || 1) - (a.memberCount || 1))
      break
    default: // newest
      walls.sort((a: Wall, b: Wall) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  return walls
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

const navigateToWall = (wallId: string): void => {
  router.push(`/walls/${wallId}`)
}

// Edit modal
const openEditModal = (wall: Wall): void => {
  console.log('Opening edit modal for wall:', wall.name)
  if (openEditWallModal) {
    openEditWallModal(wall)
  } else {
    console.error('Edit wall modal function not available')
    toastStore.error('Error', 'Unable to open edit modal')
  }
}

// Delete modal
const openDeleteModal = (wall: Wall): void => {
  console.log('Opening delete modal for wall:', wall.name)
  wallToDelete.value = wall
}

const confirmDelete = async (): Promise<void> => {
  if (!wallToDelete.value) return

  try {
    isDeleting.value = true
    
    const result = await wallStore.deleteWall(wallToDelete.value._id)
    
    if (result.success) {
      toastStore.success('Wall Deleted', `${wallToDelete.value.name} has been deleted successfully`)
      wallToDelete.value = null
      await authStore.refreshUserStats()
    } else {
      toastStore.error('Delete Failed', result.message || 'Unable to delete wall')
    }
  } catch (error) {
    console.error('Delete wall error:', error)
    toastStore.error('Error', 'An unexpected error occurred')
  } finally {
    isDeleting.value = false
  }
}

// FIXED: Safe modal opener with better error handling
const handleCreateWall = (): void => {
  console.log('handleCreateWall called in MyWallsView')
  
  if (openCreateWallModal) {
    console.log('Calling openCreateWallModal')
    openCreateWallModal()
  } else {
    console.error('Create wall modal function not available in MyWallsView')
    toastStore.error('Error', 'Unable to open create wall modal')
  }
}

// FIXED: Load data with deduplication and error handling
const loadData = async (): Promise<void> => {
  // Prevent multiple simultaneous calls
  if (loadDataPromise) {
    console.log('Data load already in progress, waiting...')
    return loadDataPromise
  }

  if (isDataLoaded.value && wallStore.myWalls.length > 0) {
    console.log('Data already loaded, skipping...')
    return
  }

  console.log(`Loading my walls data (${mountId.value})...`)
  hasError.value = false

  loadDataPromise = (async () => {
    try {
      const result = await wallStore.fetchMyWalls()
      
      if (result.success) {
        isDataLoaded.value = true
        console.log(`My walls loaded successfully (${mountId.value}):`, result.data?.length || 0, 'walls')
      } else {
        hasError.value = true
        console.error('Failed to load my walls:', result.message)
        toastStore.error('Load Failed', result.message || 'Unable to load walls')
      }
    } catch (error) {
      hasError.value = true
      console.error('My walls load error:', error)
      toastStore.error('Error', 'An unexpected error occurred while loading walls')
    } finally {
      loadDataPromise = null
    }
  })()

  return loadDataPromise
}

// Retry mechanism
const retryLoad = async (): Promise<void> => {
  isRetrying.value = true
  isDataLoaded.value = false
  
  try {
    await loadData()
  } finally {
    isRetrying.value = false
  }
}

// FIXED: Single mount with proper cleanup
onMounted(async (): Promise<void> => {
  console.log(`MyWallsView mounted (${mountId.value})`)
  console.log('openCreateWallModal injected:', !!openCreateWallModal)
  console.log('openEditWallModal injected:', !!openEditWallModal)
  
  await loadData()
})

// Watch for store state changes
watch(() => wallStore.myWalls.length, (newLength, oldLength) => {
  if (newLength !== oldLength) {
    console.log(`My walls count changed: ${oldLength} → ${newLength}`)
  }
})

// Cleanup on unmount
onBeforeUnmount(() => {
  console.log(`MyWallsView unmounting (${mountId.value})`)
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