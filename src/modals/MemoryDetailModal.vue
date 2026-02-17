<template>
  <Teleport to="body">
    <div
      v-if="isOpen && memory"
      class="fixed inset-0 z-50 overflow-y-auto"
      @click="handleOverlayClick"
    >
      <!-- Backdrop -->
      <div class="fixed inset-0 bg-black bg-opacity-75 transition-opacity"></div>
      
      <!-- Modal -->
      <div class="flex items-center justify-center min-h-screen px-4 py-8 text-center">
        <div
          class="relative inline-block align-middle bg-white rounded-xl text-left overflow-hidden shadow-2xl transform transition-all w-full max-w-4xl max-h-[90vh] overflow-y-auto"
          @click.stop
        >
          <!-- Header -->
          <div class="flex items-center justify-between p-8 border-b border-gray-200">
            <div class="flex-1 min-w-0">
              <h2 class="text-3xl font-bold text-gray-900 truncate">
                {{ memory.title }}
              </h2>
              <div class="flex items-center space-x-4 text-base text-gray-500 mt-2">
                <span>by {{ memory.createdBy?.name || 'Unknown' }}</span>
                <span>•</span>
                <span>{{ formatDate(memory.memoryDate) }}</span>
                <span v-if="memory.createdAt !== memory.updatedAt">
                  • edited {{ formatDate(memory.updatedAt || memory.createdAt) }}
                </span>
              </div>
            </div>
            
            <!-- Action buttons -->
            <div class="flex items-center space-x-3 ml-6">
              <button
                v-if="canEdit"
                @click="editMemory"
                class="p-3 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100 transition-colors"
                title="Edit memory"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              
              <button
                v-if="canEdit"
                @click="deleteMemory"
                class="p-3 text-gray-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition-colors"
                title="Delete memory"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
              
              <button
                @click="closeModal"
                class="p-3 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100 transition-colors"
                title="Close"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Content -->
          <div>
            <!-- Image Gallery -->
            <div v-if="memory.assets && memory.assets.length > 0" class="relative">
              <!-- Main Image -->
              <div class="relative bg-black">
                <img
                  :src="currentImage.url"
                  :alt="memory.title"
                  class="w-full h-80 md:h-96 lg:h-[450px] object-contain"
                />
                
                <!-- Navigation arrows for multiple images -->
                <template v-if="memory.assets.length > 1">
                  <button
                    v-if="currentImageIndex > 0"
                    @click="previousImage"
                    class="absolute left-6 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-60 hover:bg-opacity-80 text-white p-3 rounded-full transition-all shadow-lg"
                  >
                    <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  
                  <button
                    v-if="currentImageIndex < memory.assets.length - 1"
                    @click="nextImage"
                    class="absolute right-6 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-60 hover:bg-opacity-80 text-white p-3 rounded-full transition-all shadow-lg"
                  >
                    <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                  
                  <!-- Image counter -->
                  <div class="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-60 text-white px-4 py-2 rounded-full text-base font-medium">
                    {{ currentImageIndex + 1 }} / {{ memory.assets.length }}
                  </div>
                </template>
              </div>
              
              <!-- Thumbnail strip for multiple images -->
              <div v-if="memory.assets.length > 1" class="flex space-x-3 p-6 bg-gray-50 overflow-x-auto">
                <button
                  v-for="(asset, index) in memory.assets"
                  :key="asset.publicId"
                  @click="currentImageIndex = index"
                  :class="[
                    'flex-shrink-0 w-20 h-20 md:w-24 md:h-24 rounded-xl overflow-hidden border-3 transition-all',
                    index === currentImageIndex 
                      ? 'border-blue-500 shadow-lg ring-2 ring-blue-200' 
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                  ]"
                >
                  <img
                    :src="asset.url"
                    :alt="`Thumbnail ${index + 1}`"
                    class="w-full h-full object-cover"
                  />
                </button>
              </div>
            </div>

            <!-- Text Content -->
            <div class="p-8">
              <div v-if="memory.content" class="prose prose-lg max-w-none">
                <p class="text-gray-700 leading-relaxed whitespace-pre-wrap text-lg">{{ memory.content }}</p>
              </div>
              
              <!-- Empty content state -->
              <div v-else class="text-center py-12 text-gray-500">
                <svg class="w-16 h-16 mx-auto mb-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <p class="text-lg">No description provided for this memory</p>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="flex items-center justify-between px-8 py-6 bg-gray-50 border-t border-gray-200">
            <div class="text-base text-gray-500">
              Created {{ formatDate(memory.createdAt) }}
            </div>
            
            <div class="flex items-center space-x-4">
              <button
                v-if="canEdit"
                @click="editMemory"
                class="px-6 py-3 text-base font-medium text-blue-600 hover:text-blue-700 transition-colors"
              >
                Edit Memory
              </button>
              
              <button
                @click="closeModal"
                class="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 text-base font-medium rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'

// Types
interface Memory {
  _id: string
  title: string
  content?: string
  memoryDate: string
  createdAt: string
  updatedAt?: string
  createdBy?: {
    _id: string
    name: string
  }
  assets?: Array<{
    type: string
    url: string
    publicId: string
  }>
}

// Props
interface Props {
  isOpen: boolean
  memory?: Memory | null
  canEdit?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  memory: null,
  canEdit: false
})

// Emits
const emit = defineEmits<{
  close: []
  edit: [memory: Memory]
  delete: [memory: Memory]
}>()

// Stores
const authStore = useAuthStore()

// Reactive state
const currentImageIndex = ref<number>(0)

// Computed properties
const currentImage = computed(() => {
  if (!props.memory?.assets || props.memory.assets.length === 0) {
    return null
  }
  return props.memory.assets[currentImageIndex.value]
})

// Watch for memory changes to reset image index
watch(() => props.memory, () => {
  currentImageIndex.value = 0
})

// Watch for modal open state to reset image index
watch(() => props.isOpen, (isOpen: boolean) => {
  if (isOpen) {
    currentImageIndex.value = 0
  }
})

// Methods
const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - date.getTime())
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) return 'today'
  if (diffDays === 1) return 'yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`
  
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const closeModal = (): void => {
  emit('close')
}

const handleOverlayClick = (event: Event): void => {
  if (event.target === event.currentTarget) {
    closeModal()
  }
}

const editMemory = (): void => {
  if (props.memory) {
    emit('edit', props.memory)
  }
}

const deleteMemory = (): void => {
  if (props.memory && confirm(`Are you sure you want to delete "${props.memory.title}"?`)) {
    emit('delete', props.memory)
  }
}

const previousImage = (): void => {
  if (currentImageIndex.value > 0) {
    currentImageIndex.value--
  }
}

const nextImage = (): void => {
  if (props.memory?.assets && currentImageIndex.value < props.memory.assets.length - 1) {
    currentImageIndex.value++
  }
}

// Keyboard navigation
const handleKeydown = (event: KeyboardEvent): void => {
  if (!props.isOpen) return
  
  switch (event.key) {
    case 'Escape':
      closeModal()
      break
    case 'ArrowLeft':
      event.preventDefault()
      previousImage()
      break
    case 'ArrowRight':
      event.preventDefault()
      nextImage()
      break
  }
}

// Add keyboard event listener
import { onMounted, onUnmounted } from 'vue'

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
/* Custom border width for thumbnails */
.border-3 {
  border-width: 3px;
}
</style>