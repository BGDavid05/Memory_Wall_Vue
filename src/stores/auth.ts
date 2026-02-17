import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../services/api'
import router from '../router'

// Inner types for this store
interface User {
  id: string
  name: string
  email: string
  createdAt: string
  updatedAt?: string
}

interface LoginCredentials {
  email: string
  password: string
}

interface RegisterCredentials {
  name: string
  email: string
  password: string
}

interface AuthResult {
  success: boolean
  message?: string
}

// NEW: User stats interface
interface UserStats {
  myWallsCount: number
  sharedWallsCount: number
  totalMemoriesCount: number
  myWallsMemoriesCount: number
  sharedWallsMemoriesCount: number
  totalUniqueMembersCount: number
  myWallsTotalMembers: number
  sharedWallsTotalMembers: number
}

interface ApiResponse<T = any> {
  success: boolean
  message?: string
  data?: T
}

interface AuthUserData {
  user: User
}

interface AuthStatusData {
  authenticated: boolean
  user?: User
}

interface StatsResult {
  success: boolean
  message?: string
  data?: UserStats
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
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isAuthenticated = ref<boolean>(false)
  const isLoading = ref<boolean>(true) // Start with true for initial check
  const hasCheckedAuth = ref<boolean>(false)
  
  // NEW: User stats state
  const userStats = ref<UserStats | null>(null)
  const isLoadingStats = ref<boolean>(false)
  const lastStatsFetch = ref<number>(0)
  const STATS_CACHE_DURATION = 5 * 60 * 1000 // 5 minutes cache

  // Check authentication status on app start
  const checkAuthStatus = async (): Promise<void> => {
    if (hasCheckedAuth.value) return // Prevent multiple checks
    
    try {
      isLoading.value = true
      const response = await api.get<ApiResponse<AuthStatusData>>('/auth/status')
      
      if (response.data.success && response.data.data?.authenticated && response.data.data.user) {
        user.value = response.data.data.user
        isAuthenticated.value = true
        console.log('User authenticated:', user.value.name)
      } else {
        user.value = null
        isAuthenticated.value = false
        console.log('User not authenticated')
      }
    } catch (error) {
      console.error('Auth status check failed:', error)
      user.value = null
      isAuthenticated.value = false
    } finally {
      isLoading.value = false
      hasCheckedAuth.value = true
    }
  }

  // NEW: Fetch user stats
  const fetchUserStats = async (forceRefresh = false): Promise<StatsResult> => {
    // Check cache unless force refresh
    const now = Date.now()
    if (!forceRefresh && (now - lastStatsFetch.value) < STATS_CACHE_DURATION && userStats.value) {
      console.log('Using cached user stats')
      return { success: true, data: userStats.value }
    }

    try {
      isLoadingStats.value = true
      console.log('Fetching user stats...')
      
      const response = await api.get<ApiResponse<UserStats>>('/auth/stats')
      
      if (response.data.success && response.data.data) {
        userStats.value = response.data.data
        lastStatsFetch.value = now
        console.log('User stats fetched successfully:', response.data.data)
        return { success: true, data: response.data.data }
      } else {
        return { success: false, message: response.data.message || 'Failed to fetch stats' }
      }
    } catch (error) {
      const apiError = error as ApiError
      const message = apiError.response?.data?.message || 'Failed to fetch user stats'
      console.error('User stats fetch error:', error)
      return { success: false, message }
    } finally {
      isLoadingStats.value = false
    }
  }

  // Login function
  const login = async (credentials: LoginCredentials): Promise<AuthResult> => {
    try {
      isLoading.value = true
      const response = await api.post<ApiResponse<AuthUserData>>('/auth/login', credentials)
      
      if (response.data.success && response.data.data) {
        user.value = response.data.data.user
        isAuthenticated.value = true
        console.log('Login successful:', user.value.name)
        
        // Fetch user stats after successful login
        await fetchUserStats()
        
        return { success: true }
      } else {
        return { success: false, message: response.data.message || 'Login failed' }
      }
    } catch (error) {
      const apiError = error as ApiError
      const message = apiError.response?.data?.message || 'Login failed'
      return { success: false, message }
    } finally {
      isLoading.value = false
    }
  }

  // Register function
  const register = async (credentials: RegisterCredentials): Promise<AuthResult> => {
    try {
      isLoading.value = true
      const response = await api.post<ApiResponse<AuthUserData>>('/auth/register', credentials)
      
      if (response.data.success && response.data.data) {
        user.value = response.data.data.user
        isAuthenticated.value = true
        console.log('Registration successful:', user.value.name)
        
        // Fetch user stats after successful registration
        await fetchUserStats()
        
        return { success: true }
      } else {
        return { success: false, message: response.data.message || 'Registration failed' }
      }
    } catch (error) {
      const apiError = error as ApiError
      const message = apiError.response?.data?.message || 'Registration failed'
      return { success: false, message }
    } finally {
      isLoading.value = false
    }
  }

  // Logout function - FIXED
  const logout = async (): Promise<void> => {
    try {
      console.log('Logging out...')
      // Call backend logout to destroy session
      await api.post<ApiResponse>('/auth/logout')
    } catch (error) {
      console.error('Logout API error:', error)
      // Continue with logout even if API call fails
    } finally {
      // Always clear local state
      user.value = null
      isAuthenticated.value = false
      hasCheckedAuth.value = false // Reset for next auth check
      userStats.value = null // Clear stats
      lastStatsFetch.value = 0 // Reset stats cache
      isLoadingStats.value = false
      
      console.log('Logout completed, redirecting to home...')
      
      // Force navigation to home page
      await router.push('/')
      // Force page reload to ensure clean state
      window.location.reload()
    }
  }

  // Handle session timeout
  const handleSessionTimeout = async (): Promise<void> => {
    console.log('Session timeout detected')
    user.value = null
    isAuthenticated.value = false
    hasCheckedAuth.value = false
    userStats.value = null // Clear stats
    lastStatsFetch.value = 0
    isLoadingStats.value = false
    await router.push('/login')
  }

  // NEW: Refresh stats (useful after creating walls, inviting users, etc.)
  const refreshUserStats = async (): Promise<void> => {
    console.log('Refreshing user stats...')
    await fetchUserStats(true) // Force refresh
  }

  return {
    // States
    user,
    isAuthenticated,
    isLoading,
    hasCheckedAuth,
    userStats,
    isLoadingStats,
    
    // Existing actions
    checkAuthStatus,
    login,
    register,
    logout,
    handleSessionTimeout,
    fetchUserStats,
    refreshUserStats
  }
})