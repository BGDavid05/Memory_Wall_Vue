<template>
  <div class="min-h-screen bg-gray-50 p-6">
    <!-- Header -->
    <div class="mb-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">Shared with Me</h1>
          <p class="text-gray-600 mt-2">
            Explore memory walls that others have shared with you
          </p>
        </div>
      </div>
    </div>

    <!-- Search and Filter -->
    <div class="mb-6 flex flex-col sm:flex-row gap-4">
      <div class="flex-1">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search shared walls..."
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
        <option value="creator">By Creator</option>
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

    <!-- Empty State -->
    <div v-else-if="filteredWalls.length === 0" class="text-center py-16">
      <div class="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
        </svg>
      </div>
      <h3 class="text-lg font-medium text-gray-900 mb-2">
        {{ searchQuery ? 'No walls found' : 'No shared walls yet' }}
      </h3>
      <p class="text-gray-600 mb-6">
        {{ searchQuery ? 'Try adjusting your search criteria' : 'When others share memory walls with you, they will appear here' }}
      </p>
    </div>

    <!-- Walls Grid -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <div 
        v-for="wall in filteredWalls" 
        :key="wall._id"
        class="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 cursor-pointer group"
        @click="navigateToWall(wall._id)"
      >
        <!-- Cover Image -->
        <div class="relative h-48 bg-gradient-to-br from-green-400 to-blue-500 rounded-t-lg overflow-hidden">
          <img 
            v-if="wall.coverImage" 
            :src="wall.coverImage" 
            :alt="wall.name"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
          <div v-else class="flex items-center justify-center h-full text-white text-4xl font-bold">
            {{ wall.name.charAt(0).toUpperCase() }}
          </div>
          
          <!-- Role Badge -->
          <div class="absolute top-4 right-4">
            <span :class="[
              'px-2 py-1 text-xs font-medium rounded-full',
              wall.role === 'admin' 
                ? 'bg-purple-100 text-purple-700' 
                : 'bg-green-100 text-green-700'
            ]">
              {{ wall.role || 'viewer' }}
            </span>
          </div>
        </div>

        <!-- Content -->
        <div class="p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
            {{ wall.name }}
          </h3>
          <p class="text-gray-600 text-sm mb-3 line-clamp-2">
            {{ wall.description || 'No description provided' }}
          </p>
          
          <!-- Creator info -->
          <div class="flex items-center mb-4">
            <div class="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center mr-2">
              <span class="text-xs font-medium text-gray-600">
                {{ (wall.createdByName || 'U').charAt(0).toUpperCase() }}
              </span>
            </div>
            <span class="text-sm text-gray-500">by {{ wall.createdByName || 'Unknown' }}</span>
          </div>
          
          <div class="flex items-center justify-between text-sm text-gray-500">
            <span>{{ formatDate(wall.createdAt) }}</span>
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

    <!-- Stats Summary -->
    <div v-if="wallStore.sharedWalls.length > 0" class="mt-12 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">Summary</h3>
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div class="text-center">
          <div class="text-2xl font-bold text-gray-900">{{ wallStore.sharedWalls.length }}</div>
          <div class="text-sm text-gray-500">Shared Walls</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-gray-900">{{ totalMemories }}</div>
          <div class="text-sm text-gray-500">Total Memories</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-gray-900">{{ totalMembers }}</div>
          <div class="text-sm text-gray-500">Total Members</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-gray-900">{{ adminCount }}</div>
          <div class="text-sm text-gray-500">Admin Access</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-gray-900">{{ viewerCount }}</div>
          <div class="text-sm text-gray-500">View Only</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useWallStore } from '@/stores/wall'
import { useAuthStore } from '@/stores/auth' // ADDED: Need current user ID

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
  createdBy?: string // ADDED: Need creator ID for unique calculation
}

// Stores
const wallStore = useWallStore()
const authStore = useAuthStore() // ADDED: Need current user
const router = useRouter()

// Reactive state
const searchQuery = ref<string>('')
const sortBy = ref<string>('newest')

// Computed properties
const filteredWalls = computed<Wall[]>(() => {
  let walls = [...wallStore.sharedWalls]

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    walls = walls.filter((wall: Wall) => 
      wall.name.toLowerCase().includes(query) || 
      (wall.description && wall.description.toLowerCase().includes(query)) ||
      (wall.createdByName && wall.createdByName.toLowerCase().includes(query))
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
    case 'creator':
      walls.sort((a: Wall, b: Wall) => (a.createdByName || '').localeCompare(b.createdByName || ''))
      break
    default: // newest
      walls.sort((a: Wall, b: Wall) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  return walls
})

const totalMemories = computed<number>(() => {
  return wallStore.sharedWalls.reduce((sum: number, wall: Wall) => sum + (wall.memoryCount || 0), 0)
})

// Total members computation
const totalMembers = computed<number>(() => {
  // Use backend stats if available, otherwise fallback to old calculation
  if (authStore.userStats?.sharedWallsTotalMembers) {
    return authStore.userStats.sharedWallsTotalMembers
  }
  
  // Fallback: Collect unique users from frontend data
  const uniqueUsers = new Set<string>()
  
  wallStore.sharedWalls.forEach((wall: Wall) => {
    // Add creator (if createdBy is available)
    if (wall.createdBy) {
      uniqueUsers.add(wall.createdBy.toString())
    }
    
    // Add current user (me - I'm shared with these walls)
    if (authStore.user?.id) {
      uniqueUsers.add(authStore.user.id.toString())
    }
  })
  
  return uniqueUsers.size
})

const adminCount = computed<number>(() => {
  return wallStore.sharedWalls.filter((wall: Wall) => wall.role === 'admin').length
})

const viewerCount = computed<number>(() => {
  return wallStore.sharedWalls.filter((wall: Wall) => wall.role !== 'admin').length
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

// Load data on mount
onMounted((): void => {
  wallStore.fetchSharedWalls()
  
  // Load user stats for accurate shared walls metrics
  if (!authStore.userStats) {
    console.log('Loading user stats for shared walls...')
    authStore.fetchUserStats().then(result => {
      if (!result.success) {
        console.error('Failed to load user stats:', result.message)
      }
    })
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