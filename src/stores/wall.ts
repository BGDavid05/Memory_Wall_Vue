import { defineStore } from 'pinia'
import { ref } from 'vue'
import { makeRequest, clearPendingRequests } from '../services/api'

// Inner types for this store
interface Wall {
  _id: string
  name: string
  description: string
  coverImage?: string
  createdBy: string
  createdAt: string
  updatedAt: string
  memoryCount?: number
  role?: string // For shared walls
  createdByName?: string // For shared walls
}

interface CreateWallData {
  name: string
  description?: string
  coverImage?: string
}

interface UpdateWallData {
  name?: string
  description?: string
  coverImage?: string
}

interface WallMember {
  _id: string
  userId: string
  userName: string
  userEmail: string
  role: 'admin' | 'viewer'
  createdAt: string
}

interface InviteUserData {
  email: string
  role: 'admin' | 'viewer'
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

interface WallResult {
  success: boolean
  message?: string
  data?: Wall
}

interface WallListResult {
  success: boolean
  message?: string
  data?: Wall[]
}

interface MembersResult {
  success: boolean
  message?: string
  data?: WallMember[]
}

export const useWallStore = defineStore('wall', () => {
  const myWalls = ref<Wall[]>([])
  const sharedWalls = ref<Wall[]>([])
  const currentWall = ref<Wall | null>(null)
  const isLoading = ref<boolean>(false)
  const isCreating = ref<boolean>(false)
  const isUpdating = ref<boolean>(false)

  // FIXED: Cache management to prevent duplicate requests
  const lastMyWallsFetch = ref<number>(0)
  const lastSharedWallsFetch = ref<number>(0)
  const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

  // FIXED: Request deduplication flags
  const fetchingMyWalls = ref<boolean>(false)
  const fetchingSharedWalls = ref<boolean>(false)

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

    console.error('API Error:', error)
    return { success: false, message }
  }

  // FIXED: Fetch user's own walls with caching and deduplication
  const fetchMyWalls = async (forceRefresh = false): Promise<WallListResult> => {
    // Check cache unless force refresh
    const now = Date.now()
    if (!forceRefresh && (now - lastMyWallsFetch.value) < CACHE_DURATION && myWalls.value.length > 0) {
      console.log('Using cached my walls data')
      return { success: true, data: myWalls.value }
    }

    // Prevent duplicate requests
    if (fetchingMyWalls.value) {
      console.log(' My walls fetch already in progress, skipping...')
      // Wait for current request to complete
      while (fetchingMyWalls.value) {
        await new Promise(resolve => setTimeout(resolve, 100))
      }
      return { success: true, data: myWalls.value }
    }

    try {
      fetchingMyWalls.value = true
      isLoading.value = true
      
      console.log('Fetching my walls...')
      
      const response = await makeRequest<ApiResponse<Wall[]>>({
        method: 'GET',
        url: '/walls'
      })
      
      if (response.success && response.data) {
        myWalls.value = response.data
        lastMyWallsFetch.value = now
        console.log(' My walls fetched successfully:', response.data.length, 'walls')
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message || 'Failed to fetch walls' }
      }
    } catch (error) {
      return handleApiError(error, 'Failed to fetch walls')
    } finally {
      isLoading.value = false
      fetchingMyWalls.value = false
    }
  }

  // FIXED: Fetch walls shared with user with caching and deduplication
  const fetchSharedWalls = async (forceRefresh = false): Promise<WallListResult> => {
    // Check cache unless force refresh
    const now = Date.now()
    if (!forceRefresh && (now - lastSharedWallsFetch.value) < CACHE_DURATION && sharedWalls.value.length > 0) {
      console.log('Using cached shared walls data')
      return { success: true, data: sharedWalls.value }
    }

    // Prevent duplicate requests
    if (fetchingSharedWalls.value) {
      console.log(' Shared walls fetch already in progress, skipping...')
      // Wait for current request to complete
      while (fetchingSharedWalls.value) {
        await new Promise(resolve => setTimeout(resolve, 100))
      }
      return { success: true, data: sharedWalls.value }
    }

    try {
      fetchingSharedWalls.value = true
      isLoading.value = true
      
      console.log(' Fetching shared walls...')
      
      const response = await makeRequest<ApiResponse<Wall[]>>({
        method: 'GET',
        url: '/walls/shared'
      })
      
      if (response.success && response.data) {
        sharedWalls.value = response.data
        lastSharedWallsFetch.value = now
        console.log(' Shared walls fetched successfully:', response.data.length, 'walls')
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message || 'Failed to fetch shared walls' }
      }
    } catch (error) {
      return handleApiError(error, 'Failed to fetch shared walls')
    } finally {
      isLoading.value = false
      fetchingSharedWalls.value = false
    }
  }

  // Get wall by ID with optimized error handling
  const fetchWallById = async (wallId: string): Promise<WallResult> => {
    try {
      isLoading.value = true
      
      console.log('Fetching wall by ID:', wallId)
      
      const response = await makeRequest<ApiResponse<Wall>>({
        method: 'GET',
        url: `/walls/${wallId}`
      })
      
      if (response.success && response.data) {
        currentWall.value = response.data
        console.log(' Wall fetched successfully:', response.data.name)
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message || 'Wall not found' }
      }
    } catch (error) {
      return handleApiError(error, 'Failed to fetch wall')
    } finally {
      isLoading.value = false
    }
  }

  // Create new wall with optimistic updates
  const createWall = async (wallData: CreateWallData): Promise<WallResult> => {
    try {
      isCreating.value = true
      
      console.log(' Creating wall:', wallData.name)
      
      const response = await makeRequest<ApiResponse<Wall>>({
        method: 'POST',
        url: '/walls',
        data: wallData
      })
      
      if (response.success && response.data) {
        const newWall = response.data
        
        // FIXED: Optimistic update - add to beginning of array
        myWalls.value.unshift(newWall)
        
        // Invalidate cache to force refresh next time
        lastMyWallsFetch.value = 0
        
        console.log(' Wall created successfully:', newWall.name)
        return { success: true, data: newWall }
      } else {
        return { success: false, message: response.message || 'Failed to create wall' }
      }
    } catch (error) {
      return handleApiError(error, 'Failed to create wall')
    } finally {
      isCreating.value = false
    }
  }

  // Update wall with optimistic updates
  const updateWall = async (wallId: string, wallData: UpdateWallData): Promise<WallResult> => {
    try {
      isUpdating.value = true
      
      console.log(' Updating wall:', wallId)
      
      const response = await makeRequest<ApiResponse<Wall>>({
        method: 'PUT',
        url: `/walls/${wallId}`,
        data: wallData
      })
      
      if (response.success && response.data) {
        const updatedWall = response.data
        
        // FIXED: Optimistic update in myWalls array
        const myWallIndex = myWalls.value.findIndex((wall: Wall) => wall._id === wallId)
        if (myWallIndex !== -1) {
          myWalls.value[myWallIndex] = updatedWall
        }
        
        // Update currentWall if it's the same
        if (currentWall.value?._id === wallId) {
          currentWall.value = updatedWall
        }
        
        // Invalidate cache
        lastMyWallsFetch.value = 0
        
        console.log(' Wall updated successfully:', updatedWall.name)
        return { success: true, data: updatedWall }
      } else {
        return { success: false, message: response.message || 'Failed to update wall' }
      }
    } catch (error) {
      return handleApiError(error, 'Failed to update wall')
    } finally {
      isUpdating.value = false
    }
  }

  // Delete wall with optimistic updates
  const deleteWall = async (wallId: string): Promise<{ success: boolean; message?: string }> => {
    try {
      console.log(' Deleting wall:', wallId)
      
      const response = await makeRequest<ApiResponse>({
        method: 'DELETE',
        url: `/walls/${wallId}`
      })
      
      if (response.success) {
        // FIXED: Optimistic update - remove from myWalls array
        myWalls.value = myWalls.value.filter((wall: Wall) => wall._id !== wallId)
        
        // Clear currentWall if it's the deleted one
        if (currentWall.value?._id === wallId) {
          currentWall.value = null
        }
        
        // Invalidate cache
        lastMyWallsFetch.value = 0
        
        console.log(' Wall deleted successfully')
        return { success: true }
      } else {
        return { success: false, message: response.message || 'Failed to delete wall' }
      }
    } catch (error) {
      return handleApiError(error, 'Failed to delete wall')
    }
  }

  // Invite user to wall
  const inviteUser = async (wallId: string, inviteData: InviteUserData): Promise<{ success: boolean; message?: string }> => {
    try {
      console.log(' Inviting user to wall:', wallId, inviteData.email)
      
      const response = await makeRequest<ApiResponse>({
        method: 'POST',
        url: `/walls/${wallId}/members/invite`,
        data: inviteData
      })
      
      if (response.success) {
        console.log(' User invited successfully')
        return { success: true, message: response.message || 'User invited successfully' }
      } else {
        return { success: false, message: response.message || 'Failed to invite user' }
      }
    } catch (error) {
      return handleApiError(error, 'Failed to invite user')
    }
  }

  // Remove user access from wall
  const removeUserAccess = async (wallId: string, userId: string): Promise<{ success: boolean; message?: string }> => {
    try {
      console.log('Removing user access from wall:', wallId, userId)
      
      const response = await makeRequest<ApiResponse>({
        method: 'DELETE',
        url: `/walls/${wallId}/members/invite`,
        data: { userId }
      })
      
      if (response.success) {
        console.log(' User access removed successfully')
        return { success: true, message: response.message || 'User access removed successfully' }
      } else {
        return { success: false, message: response.message || 'Failed to remove user access' }
      }
    } catch (error) {
      return handleApiError(error, 'Failed to remove user access')
    }
  }

  // Get wall members
  const fetchWallMembers = async (wallId: string): Promise<MembersResult> => {
    try {
      console.log(' Fetching wall members:', wallId)
      
      const response = await makeRequest<ApiResponse<WallMember[]>>({
        method: 'GET',
        url: `/walls/${wallId}/members`
      })
      
      if (response.success && response.data) {
        console.log(' Wall members fetched successfully:', response.data.length, 'members')
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message || 'Failed to fetch wall members' }
      }
    } catch (error) {
      return handleApiError(error, 'Failed to fetch wall members')
    }
  }

  // FIXED: Clear current wall
  const clearCurrentWall = (): void => {
    currentWall.value = null
    console.log(' Current wall cleared')
  }

  // FIXED: Clear all walls and cache (for logout)
  const clearAllWalls = (): void => {
    myWalls.value = []
    sharedWalls.value = []
    currentWall.value = null
    lastMyWallsFetch.value = 0
    lastSharedWallsFetch.value = 0
    fetchingMyWalls.value = false
    fetchingSharedWalls.value = false
    
    // Clear any pending requests
    clearPendingRequests()
    
    console.log(' All walls and cache cleared')
  }

  const updateMemberRole = async (wallId: string, memberId: string, newRole: 'admin' | 'viewer'): Promise<{ success: boolean; message?: string; data?: WallMember }> => {
    try {
      console.log(' Updating member role:', wallId, memberId, newRole)
      
      const response = await makeRequest<ApiResponse<WallMember>>({
        method: 'PUT',
        url: `/walls/${wallId}/members/${memberId}/role`,
        data: { role: newRole }
      })
      
      if (response.success && response.data) {
        console.log(' Member role updated successfully')
        return { success: true, message: response.message || 'Member role updated successfully', data: response.data }
      } else {
        return { success: false, message: response.message || 'Failed to update member role' }
      }
    } catch (error) {
      return handleApiError(error, 'Failed to update member role')
    }
  }

  // FIXED: Force refresh data
  const refreshAllData = async (): Promise<void> => {
    console.log(' Force refreshing all wall data...')
    
    // Clear cache and fetch fresh data
    await Promise.allSettled([
      fetchMyWalls(true),
      fetchSharedWalls(true)
    ])
    
    console.log(' All wall data refreshed')
  }

  return {
    // State
    myWalls,
    sharedWalls,
    currentWall,
    isLoading,
    isCreating,
    isUpdating,
    
    // Actions
    fetchMyWalls,
    fetchSharedWalls,
    fetchWallById,
    createWall,
    updateWall,
    deleteWall,
    inviteUser,
    updateMemberRole,
    removeUserAccess,
    fetchWallMembers,
    clearCurrentWall,
    clearAllWalls,
    refreshAllData
  }
})