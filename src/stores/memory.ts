import { defineStore } from 'pinia'
import { ref } from 'vue'
import { makeRequest, clearPendingRequests } from '../services/api'

// Types for this store
interface Memory {
  _id: string
  wallId: string
  createdBy: {
    _id: string
    name: string
    email: string
  }
  title: string
  content: string
  memoryDate: string
  assets: Array<{
    type: 'image'
    url: string
    publicId: string
  }>
  createdAt: string
  updatedAt: string
}

interface CreateMemoryData {
  title: string
  content?: string
  memoryDate?: string
  assets?: Array<{
    type: 'image'
    url: string
    publicId: string
  }>
}

interface UpdateMemoryData {
  title?: string
  content?: string
  memoryDate?: string
  assets?: Array<{
    type: 'image'
    url: string
    publicId: string
  }>
}

interface ApiResponse<T = any> {
  success: boolean
  message?: string
  data?: T
}

interface ApiError {
  response?: {
    data?: {
      success: boolean
      message: string
      error?: string
    }
    status: number
  }
  message: string
  code?: string
}

interface MemoryResult {
  success: boolean
  message?: string
  data?: Memory
}

interface MemoryListResult {
  success: boolean
  message?: string
  data?: {
    memories: Memory[]
    pagination: {
      currentPage: number
      totalPages: number
      totalCount: number
      hasNextPage: boolean
      hasPrevPage: boolean
    }
  }
}

export const useMemoryStore = defineStore('memory', () => {
  // State
  const memories = ref<Memory[]>([])
  const currentMemory = ref<Memory | null>(null)
  const isLoading = ref<boolean>(false)
  const isCreating = ref<boolean>(false)
  const isUpdating = ref<boolean>(false)

  // Pagination state
  const currentPage = ref<number>(1)
  const totalPages = ref<number>(1)
  const totalCount = ref<number>(0)

  // Current wall memories cache
  const currentWallId = ref<string>('')
  const lastFetch = ref<number>(0)
  const CACHE_DURATION = 2 * 60 * 1000 // 2 minutes cache for memories

  // Helper function to handle API errors
  const handleApiError = (error: unknown, defaultMessage: string): { success: false; message: string } => {
    const apiError = error as ApiError
    let message = defaultMessage

    if (apiError.response?.data?.message) {
      message = apiError.response.data.message
    } else if (apiError.message) {
      message = apiError.message
    }

    // Handle specific error types
    if (apiError.code === 'ECONNABORTED') {
      message = 'Request timeout - please check your connection and try again'
    } else if (apiError.code === 'ERR_NETWORK') {
      message = 'Network error - please check your internet connection'
    }

    console.error('Memory API Error:', error)
    return { success: false, message }
  }

  // Fetch memories for a specific wall
  const fetchWallMemories = async (wallId: string, page: number = 1, forceRefresh: boolean = false): Promise<MemoryListResult> => {
    // Check cache for same wall unless force refresh
    const now = Date.now()
    if (!forceRefresh && 
        wallId === currentWallId.value && 
        page === 1 && 
        (now - lastFetch.value) < CACHE_DURATION && 
        memories.value.length > 0) {
      console.log('Using cached wall memories')
      return { 
        success: true, 
        data: {
          memories: memories.value,
          pagination: {
            currentPage: currentPage.value,
            totalPages: totalPages.value,
            totalCount: totalCount.value,
            hasNextPage: currentPage.value < totalPages.value,
            hasPrevPage: currentPage.value > 1
          }
        }
      }
    }

    try {
      isLoading.value = true
      
      console.log('Fetching memories for wall:', wallId, 'page:', page)
      
      const response = await makeRequest<ApiResponse<{
        memories: Memory[]
        pagination: {
          currentPage: number
          totalPages: number
          totalCount: number
          hasNextPage: boolean
          hasPrevPage: boolean
        }
      }>>({
        method: 'GET',
        url: `/walls/${wallId}/memories`,
        params: { page, limit: 20 }
      })
      
      if (response.success && response.data) {
        const { memories: fetchedMemories, pagination } = response.data
        
        if (page === 1) {
          // Replace all memories for first page
          memories.value = fetchedMemories
          currentWallId.value = wallId
          lastFetch.value = now
        } else {
          // Append for pagination
          memories.value.push(...fetchedMemories)
        }
        
        // Update pagination state
        currentPage.value = pagination.currentPage
        totalPages.value = pagination.totalPages
        totalCount.value = pagination.totalCount
        
        console.log('Wall memories fetched successfully:', fetchedMemories.length, 'memories')
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message || 'Failed to fetch memories' }
      }
    } catch (error) {
      return handleApiError(error, 'Failed to fetch memories')
    } finally {
      isLoading.value = false
    }
  }

  // Get memory by ID
  const fetchMemoryById = async (wallId: string, memoryId: string): Promise<MemoryResult> => {
    try {
      isLoading.value = true
      
      console.log('Fetching memory by ID:', memoryId)
      
      const response = await makeRequest<ApiResponse<Memory>>({
        method: 'GET',
        url: `/walls/${wallId}/memories/${memoryId}`
      })
      
      if (response.success && response.data) {
        currentMemory.value = response.data
        console.log('Memory fetched successfully:', response.data.title)
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message || 'Memory not found' }
      }
    } catch (error) {
      return handleApiError(error, 'Failed to fetch memory')
    } finally {
      isLoading.value = false
    }
  }

  // Create new memory
  const createMemory = async (wallId: string, memoryData: CreateMemoryData): Promise<MemoryResult> => {
    try {
      isCreating.value = true
      
      console.log('Creating memory:', memoryData.title)
      
      const response = await makeRequest<ApiResponse<Memory>>({
        method: 'POST',
        url: `/walls/${wallId}/memories`,
        data: memoryData
      })
      
      if (response.success && response.data) {
        const newMemory = response.data
        
        // Add to beginning of array if we're viewing this wall
        if (wallId === currentWallId.value) {
          memories.value.unshift(newMemory)
          totalCount.value += 1
        }
        
        // Invalidate cache to force refresh next time
        lastFetch.value = 0
        
        console.log('Memory created successfully:', newMemory.title)
        return { success: true, data: newMemory }
      } else {
        return { success: false, message: response.message || 'Failed to create memory' }
      }
    } catch (error) {
      return handleApiError(error, 'Failed to create memory')
    } finally {
      isCreating.value = false
    }
  }

  // Update memory
  const updateMemory = async (wallId: string, memoryId: string, memoryData: UpdateMemoryData): Promise<MemoryResult> => {
    try {
      isUpdating.value = true
      
      console.log('Updating memory:', memoryId)
      
      const response = await makeRequest<ApiResponse<Memory>>({
        method: 'PUT',
        url: `/walls/${wallId}/memories/${memoryId}`,
        data: memoryData
      })
      
      if (response.success && response.data) {
        const updatedMemory = response.data
        
        // Update in memories array
        const memoryIndex = memories.value.findIndex((memory: Memory) => memory._id === memoryId)
        if (memoryIndex !== -1) {
          memories.value[memoryIndex] = updatedMemory
        }
        
        // Update currentMemory if it's the same
        if (currentMemory.value?._id === memoryId) {
          currentMemory.value = updatedMemory
        }
        
        // Invalidate cache
        lastFetch.value = 0
        
        console.log('Memory updated successfully:', updatedMemory.title)
        return { success: true, data: updatedMemory }
      } else {
        return { success: false, message: response.message || 'Failed to update memory' }
      }
    } catch (error) {
      return handleApiError(error, 'Failed to update memory')
    } finally {
      isUpdating.value = false
    }
  }

  // Delete memory
  const deleteMemory = async (wallId: string, memoryId: string): Promise<{ success: boolean; message?: string }> => {
    try {
      console.log('Deleting memory:', memoryId)
      
      const response = await makeRequest<ApiResponse>({
        method: 'DELETE',
        url: `/walls/${wallId}/memories/${memoryId}`
      })
      
      if (response.success) {
        // Remove from memories array
        memories.value = memories.value.filter((memory: Memory) => memory._id !== memoryId)
        
        // Clear currentMemory if it's the deleted one
        if (currentMemory.value?._id === memoryId) {
          currentMemory.value = null
        }
        
        // Update total count
        totalCount.value = Math.max(0, totalCount.value - 1)
        
        // Invalidate cache
        lastFetch.value = 0
        
        console.log('Memory deleted successfully')
        return { success: true }
      } else {
        return { success: false, message: response.message || 'Failed to delete memory' }
      }
    } catch (error) {
      return handleApiError(error, 'Failed to delete memory')
    }
  }

  // Clear current memory
  const clearCurrentMemory = (): void => {
    currentMemory.value = null
    console.log('Current memory cleared')
  }

  // Clear all memories and cache
  const clearAllMemories = (): void => {
    memories.value = []
    currentMemory.value = null
    currentWallId.value = ''
    lastFetch.value = 0
    currentPage.value = 1
    totalPages.value = 1
    totalCount.value = 0
    
    // Clear any pending requests
    clearPendingRequests()
    
    console.log('All memories and cache cleared')
  }

  return {
    // State
    memories,
    currentMemory,
    isLoading,
    isCreating,
    isUpdating,
    currentPage,
    totalPages,
    totalCount,
    currentWallId,
    
    // Actions
    fetchWallMemories,
    fetchMemoryById,
    createMemory,
    updateMemory,
    deleteMemory,
    clearCurrentMemory,
    clearAllMemories
  }
})