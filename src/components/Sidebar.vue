<template>
  <aside 
    :class="[
      'fixed left-0 top-0 h-full bg-white border-r border-gray-200 shadow-sm z-40 transition-all duration-300',
      isCollapsed ? 'w-16' : 'w-64'
    ]"
  >
    <!-- Header with toggle button -->
    <div class="flex items-center justify-between p-4 border-b border-gray-200">
      <div v-if="!isCollapsed" class="flex items-center space-x-2">
        <h1 class="text-xl font-bold text-gray-900">MemoryWall</h1>
      </div>
      
      <button
        @click="toggleSidebar"
        class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        :title="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
      >
        <!-- Hamburger Icon -->
        <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    </div>

    <!-- Navigation Menu -->
    <nav class="p-4 space-y-2">
      <!-- Dashboard -->
      <router-link
        to="/dashboard"
        :class="[
          'flex items-center space-x-3 rounded-lg transition-colors',
          isCollapsed ? 'px-3 py-3 justify-center' : 'px-3 py-2',
          $route.path === '/dashboard' 
            ? 'bg-blue-50 text-blue-700 border border-blue-200' 
            : 'text-gray-700 hover:bg-gray-100'
        ]"
      >
        <!-- Dashboard Icon -->
        <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5v4" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 5v4" />
        </svg>
        <span v-if="!isCollapsed" class="font-medium">Dashboard</span>
      </router-link>

      <!-- My Walls -->
      <router-link
        to="/my-walls"
        :class="[
          'flex items-center rounded-lg transition-colors',
          isCollapsed ? 'px-3 py-3 justify-center' : 'justify-between px-3 py-2',
          $route.path.startsWith('/my-walls') 
            ? 'bg-blue-50 text-blue-700 border border-blue-200' 
            : 'text-gray-700 hover:bg-gray-100'
        ]"
      >
        <div class="flex items-center space-x-3">
          <!-- Home Icon -->
          <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span v-if="!isCollapsed" class="font-medium">My Walls</span>
        </div>
        <span 
          v-if="!isCollapsed && myWallsCount > 0" 
          class="bg-blue-100 text-blue-700 text-xs font-medium px-2 py-1 rounded-full"
        >
          {{ myWallsCount }}
        </span>
      </router-link>

      <!-- Shared with Me -->
      <router-link
        to="/shared-walls"
        :class="[
          'flex items-center rounded-lg transition-colors',
          isCollapsed ? 'px-3 py-3 justify-center' : 'justify-between px-3 py-2',
          $route.path.startsWith('/shared-walls') 
            ? 'bg-blue-50 text-blue-700 border border-blue-200' 
            : 'text-gray-700 hover:bg-gray-100'
        ]"
      >
        <div class="flex items-center space-x-3">
          <!-- Users Icon -->
          <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
          </svg>
          <span v-if="!isCollapsed" class="font-medium">Shared with Me</span>
        </div>
        <span 
          v-if="!isCollapsed && sharedWallsCount > 0" 
          class="bg-green-100 text-green-700 text-xs font-medium px-2 py-1 rounded-full"
        >
          {{ sharedWallsCount }}
        </span>
      </router-link>

      <!-- Divider -->
      <div class="border-t border-gray-200 my-4"></div>

      <!-- Create Wall -->
      <button
        @click="openCreateWallModal"
        :class="[
          'w-full flex items-center rounded-lg text-gray-700 hover:bg-gray-100 transition-colors',
          isCollapsed ? 'px-3 py-3 justify-center' : 'space-x-3 px-3 py-2'
        ]"
      >
        <!-- Plus Icon -->
        <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        <span v-if="!isCollapsed" class="font-medium">Create Wall</span>
      </button>

      <!-- Profile -->
      <router-link
        to="/profile"
        :class="[
          'flex items-center space-x-3 rounded-lg transition-colors',
          isCollapsed ? 'px-3 py-3 justify-center' : 'px-3 py-2',
          $route.path === '/profile' 
            ? 'bg-blue-50 text-blue-700 border border-blue-200' 
            : 'text-gray-700 hover:bg-gray-100'
        ]"
      >
        <!-- User Icon -->
        <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        <span v-if="!isCollapsed" class="font-medium">Profile</span>
      </router-link>
    </nav>

    <!-- User info at bottom -->
    <div class="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-gray-50">
      <div v-if="!isCollapsed && authStore.user" class="flex items-center space-x-3">
        <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
          <span class="text-blue-700 font-medium text-sm">
            {{ authStore.user.name.charAt(0).toUpperCase() }}
          </span>
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium text-gray-900 truncate">
            {{ authStore.user.name }}
          </p>
          <p class="text-xs text-gray-500 truncate">
            {{ authStore.user.email }}
          </p>
        </div>
      </div>
      <div v-else-if="isCollapsed && authStore.user" class="flex justify-center">
        <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
          <span class="text-blue-700 font-medium text-sm">
            {{ authStore.user.name.charAt(0).toUpperCase() }}
          </span>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, onMounted, inject } from 'vue'
import { useSidebarStore } from '../stores/sidebar'
import { useAuthStore } from '../stores/auth'
import { useWallStore } from '../stores/wall'
import { storeToRefs } from 'pinia'

// Stores
const sidebarStore = useSidebarStore()
const authStore = useAuthStore()
const wallStore = useWallStore()
const { isCollapsed } = storeToRefs(sidebarStore)
const { toggleSidebar } = sidebarStore

// Inject modal functions
const openCreateWallModal = inject<() => void>('openCreateWallModal')!

// Computed properties for wall counts
const myWallsCount = computed<number>(() => wallStore.myWalls.length)
const sharedWallsCount = computed<number>(() => wallStore.sharedWalls.length)

// Initialize sidebar and load wall data
onMounted((): void => {
  sidebarStore.initializeSidebar()
  wallStore.fetchMyWalls()
  wallStore.fetchSharedWalls()
})
</script>