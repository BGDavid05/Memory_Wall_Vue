<template>
  <div class="min-h-screen bg-gray-50 p-6">
    <!-- Header -->
    <div class="mb-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">
            Welcome back, {{ authStore.user?.name }}!
          </h1>
          <p class="text-gray-600 mt-2">
            Manage your memory walls and explore shared collections
          </p>
        </div>
        
        <button
          @click="openCreateWallModal"
          class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center space-x-2 shadow-sm"
        >
          <!-- Plus Icon -->
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span>Create New Wall</span>
        </button>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div class="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div class="flex items-center">
          <div class="p-3 rounded-lg bg-blue-100">
            <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">My Walls</p>
            <p class="text-2xl font-bold text-gray-900">
              {{ authStore.userStats?.myWallsCount || wallStore.myWalls.length }}
            </p>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div class="flex items-center">
          <div class="p-3 rounded-lg bg-green-100">
            <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Shared with Me</p>
            <p class="text-2xl font-bold text-gray-900">
              {{ authStore.userStats?.sharedWallsCount || wallStore.sharedWalls.length }}
            </p>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div class="flex items-center">
          <div class="p-3 rounded-lg bg-purple-100">
            <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Total Memories</p>
            <p class="text-2xl font-bold text-gray-900">
              {{ authStore.userStats?.totalMemoriesCount || totalMemoriesFallback }}
            </p>
          </div>
        </div>
      </div>

      <!-- UPDATED: Total Members Card - Now uses backend stats -->
      <div class="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div class="flex items-center">
          <div class="p-3 rounded-lg bg-orange-100">
            <svg class="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Total Members</p>
            <p class="text-2xl font-bold text-gray-900">
              {{ authStore.userStats?.totalUniqueMembersCount || totalMembersFallback }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- My Walls Section -->
    <div class="mb-12">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-2xl font-bold text-gray-900">My Walls</h2>
        <router-link 
          to="/my-walls"
          class="text-blue-600 hover:text-blue-700 font-medium text-sm"
        >
          View all →
        </router-link>
      </div>

      <!-- Loading State -->
      <div v-if="wallStore.isLoading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="i in 3" :key="i" class="bg-white rounded-lg shadow-sm border border-gray-200 animate-pulse">
          <div class="h-48 bg-gray-200 rounded-t-lg"></div>
          <div class="p-6">
            <div class="h-4 bg-gray-200 rounded mb-2"></div>
            <div class="h-3 bg-gray-200 rounded w-2/3"></div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="wallStore.myWalls.length === 0" class="text-center py-12">
        <div class="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </div>
        <h3 class="text-lg font-medium text-gray-900 mb-2">No walls yet</h3>
        <p class="text-gray-600 mb-6">Create your first memory wall to start preserving your precious moments</p>
        <button
          @click="openCreateWallModal"
          class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
        >
          Create Your First Wall
        </button>
      </div>

      <!-- Walls Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div 
          v-for="wall in displayedMyWalls" 
          :key="wall._id"
          class="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-lg hover:border-blue-300 transform hover:scale-105 transition-all duration-200 cursor-pointer"          @click="navigateToWall(wall._id)"
        >
          <!-- Cover Image -->
          <div class="h-48 bg-gradient-to-br from-blue-400 to-purple-500 rounded-t-lg flex items-center justify-center">
            <img 
              v-if="wall.coverImage" 
              :src="wall.coverImage" 
              :alt="wall.name"
              class="w-full h-full object-cover rounded-t-lg"
            />
            <div v-else class="text-white text-4xl font-bold">
              {{ wall.name.charAt(0).toUpperCase() }}
            </div>
          </div>

          <!-- Content -->
          <div class="p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-2">{{ wall.name }}</h3>
            <p class="text-gray-600 text-sm mb-4 line-clamp-2">
              {{ wall.description || 'No description provided' }}
            </p>
            
            <div class="flex items-center justify-between text-sm text-gray-500">
              <span>Created {{ formatDate(wall.createdAt) }}</span>
              <div class="flex items-center space-x-4">
                <!-- Memories count -->
                <div class="flex items-center space-x-1">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  <span>{{ wall.memoryCount || 0 }}</span>
                </div>
                <!-- Members count -->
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
    </div>

    <!-- Shared Walls Section -->
    <div v-if="wallStore.sharedWalls.length > 0">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-2xl font-bold text-gray-900">Shared with Me</h2>
        <router-link 
          to="/shared-walls"
          class="text-blue-600 hover:text-blue-700 font-medium text-sm"
        >
          View all →
        </router-link>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div 
          v-for="wall in displayedSharedWalls" 
          :key="wall._id"
          class="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-lg hover:border-blue-300 transform hover:scale-105 transition-all duration-200 cursor-pointer"          @click="navigateToWall(wall._id)"
        >
          <!-- Cover Image -->
          <div class="h-48 bg-gradient-to-br from-green-400 to-blue-500 rounded-t-lg flex items-center justify-center">
            <img 
              v-if="wall.coverImage" 
              :src="wall.coverImage" 
              :alt="wall.name"
              class="w-full h-full object-cover rounded-t-lg"
            />
            <div v-else class="text-white text-4xl font-bold">
              {{ wall.name.charAt(0).toUpperCase() }}
            </div>
          </div>

          <!-- Content -->
          <div class="p-6">
            <div class="flex items-center justify-between mb-2">
              <h3 class="text-lg font-semibold text-gray-900">{{ wall.name }}</h3>
              <span class="bg-green-100 text-green-700 text-xs font-medium px-2 py-1 rounded-full">
                {{ wall.role || 'viewer' }}
              </span>
            </div>
            
            <p class="text-gray-600 text-sm mb-4 line-clamp-2">
              {{ wall.description || 'No description provided' }}
            </p>
            
            <div class="flex items-center justify-between text-sm text-gray-500">
              <span>by {{ wall.createdByName || 'Unknown' }}</span>
              <div class="flex items-center space-x-4">
                <!-- Memories count -->
                <div class="flex items-center space-x-1">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  <span>{{ wall.memoryCount || 0 }}</span>
                </div>
                <!-- Members count -->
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
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, inject } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useWallStore } from '@/stores/wall'

// Inner types
interface Wall {
  _id: string
  name: string
  description: string
  coverImage?: string
  createdAt: string
  memoryCount?: number
  memberCount?: number // ADDED: Now comes from backend
  role?: string
  createdByName?: string
}

// Stores and router
const authStore = useAuthStore()
const wallStore = useWallStore()
const router = useRouter()

// Inject modal functions
const openCreateWallModal = inject<() => void>('openCreateWallModal')!

// Computed properties
const displayedMyWalls = computed<Wall[]>(() => 
  wallStore.myWalls.slice(0, 6) // Show max 6 on dashboard
)

const displayedSharedWalls = computed<Wall[]>(() => 
  wallStore.sharedWalls.slice(0, 6) // Show max 6 on dashboard
)

// UPDATED: Fallback computeds for when stats are not loaded yet
const totalMemoriesFallback = computed<number>(() => {
  const myMemories = wallStore.myWalls.reduce((sum: number, wall: Wall) => sum + (wall.memoryCount || 0), 0)
  const sharedMemories = wallStore.sharedWalls.reduce((sum: number, wall: Wall) => sum + (wall.memoryCount || 0), 0)
  return myMemories + sharedMemories
})

const totalMembersFallback = computed<number>(() => {
  const myMembers = wallStore.myWalls.reduce((sum: number, wall: Wall) => sum + (wall.memberCount || 1), 0)
  const sharedMembers = wallStore.sharedWalls.reduce((sum: number, wall: Wall) => sum + (wall.memberCount || 1), 0)
  return myMembers + sharedMembers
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
  return `${Math.floor(diffDays / 365)} years ago`
}

const navigateToWall = (wallId: string): void => {
  router.push(`/walls/${wallId}`)
}

// Load data on mount
onMounted(async (): Promise<void> => {
  // Load wall data
  wallStore.fetchMyWalls()
  wallStore.fetchSharedWalls()
  
  // Load user stats for accurate dashboard metrics
  if (!authStore.userStats) {
    console.log('Loading user stats for dashboard...')
    const result = await authStore.fetchUserStats()
    if (!result.success) {
      console.error('Failed to load user stats:', result.message)
    }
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