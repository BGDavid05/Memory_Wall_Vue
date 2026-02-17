<template>
  <div id="app" class="min-h-screen bg-gray-50">
   
    <!-- Conditional rendering based on route and auth status - FIXED -->
    <template v-if="shouldShowNavbar">
      <!-- Navbar for public pages and home -->
      <Navbar />
      
      <!-- Main content with top padding to account for sticky navbar -->
      <main class="pt-16">
        <RouterView />
      </main>
    </template>

    <template v-else>
      <!-- Sidebar for authenticated users on protected pages -->
      <Sidebar />
      
      <!-- Main content with left padding to account for sidebar -->
      <main 
        :class="[
          'transition-all duration-300',
          sidebarStore.isCollapsed ? 'ml-16' : 'ml-64'
        ]"
      >
        <RouterView />
      </main>
    </template>
    
    <!-- Toast notifications -->
    <Toast />
    
    <!-- Create Wall Modal -->
    <CreateWallModal 
      :isOpen="isCreateWallModalOpen"
      :editWall="editWall"
      @close="closeCreateWallModal"
      @success="handleWallSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, provide, watch, ref, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import Navbar from './components/Navbar.vue'
import Sidebar from './components/Sidebar.vue'
import Toast from './components/Toast.vue'
import CreateWallModal from './modals/CreateWallModal.vue'
import { useAuthStore } from './stores/auth'
import { useSidebarStore } from './stores/sidebar'
import { useToastStore } from './stores/toast'
import { useModal } from './composabels/useModal'

// Inner types
interface Wall {
  _id: string
  name: string
  description: string
  coverImage?: string
}

// Stores
const authStore = useAuthStore()
const sidebarStore = useSidebarStore()
const toastStore = useToastStore()
const route = useRoute()

// Modal management
const { 
  isCreateWallModalOpen, 
  editWall, 
  openCreateWallModal, 
  openEditWallModal, 
  closeCreateWallModal 
} = useModal()

// FIXED: Prevent multiple auth checks
const isAuthCheckComplete = ref<boolean>(false)

// Provide modal functions globally
provide('openCreateWallModal', openCreateWallModal)
provide('openEditWallModal', openEditWallModal)

// FIXED: Computed property to determine which layout to show
const shouldShowNavbar = computed((): boolean => {
  // Wait for auth check to complete to prevent layout flashing
  if (!isAuthCheckComplete.value) {
    return true // Show navbar as default during loading
  }

  // Public pages that should always show navbar
  const publicPages: string[] = ['/', '/login', '/register']
  
  // If current route is a public page, show navbar
  if (publicPages.includes(route.path)) {
    return true
  }
  
  // For protected pages, show sidebar if authenticated, navbar if not
  return !authStore.isAuthenticated
})

// Handle wall creation/update success
const handleWallSuccess = (wall: Wall): void => {
  // Refresh wall data in case we're on a page that shows walls
  if (route.path === '/dashboard' || route.path === '/my-walls') {
    console.log('Wall operation successful:', wall.name)
  }
}

// FIXED: Single auth check with proper state management
onMounted(async (): Promise<void> => {
  console.log('App mounted, checking auth status...')
  
  // Prevent multiple auth checks
  if (authStore.hasCheckedAuth) {
    console.log(' Auth already checked, skipping...')
    isAuthCheckComplete.value = true
    return
  }
  
  try {
    await authStore.checkAuthStatus()
    console.log(' Auth check completed')
  } catch (error) {
    console.error(' Auth check failed:', error)
  } finally {
    // Ensure UI updates happen after auth check completes
    await nextTick()
    isAuthCheckComplete.value = true
  }
})

// FIXED: Watch for auth state changes with debouncing
let authChangeTimeout: number | null = null

watch(() => authStore.isAuthenticated, (newVal, oldVal) => {
  // Clear previous timeout
  if (authChangeTimeout) {
    clearTimeout(authChangeTimeout)
  }
  
  // Debounce auth state changes to prevent rapid updates
  authChangeTimeout = window.setTimeout(() => {
    console.log(` Auth state changed: ${oldVal} → ${newVal}`)
  }, 100)
}, { immediate: false }) // Don't fire immediately to avoid initial duplicates

watch(() => authStore.isLoading, (newVal, oldVal) => {
  if (oldVal !== newVal) { // Only log actual changes
    console.log(` Loading state changed: ${oldVal} → ${newVal}`)
  }
}, { immediate: false })

// FIXED: Watch route changes to prevent unnecessary re-renders
watch(() => route.path, (newPath, oldPath) => {
  if (newPath !== oldPath) {
    console.log(` Route changed: ${oldPath} → ${newPath}`)
  }
}, { immediate: false })
</script>

<style>
/* Custom scrollbar for smooth scrolling */
html {
  scroll-behavior: smooth;
}

/* Hide scrollbar for Chrome, Safari and Opera */
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}

/* Hide scrollbar for IE, Edge and Firefox */
.hide-scrollbar {
  -ms-overflow-style: none;  /* IE and Edge */
  scrollbar-width: none;  /* Firefox */
}

/* Prevent layout shift during loading */
#app {
  min-height: 100vh;
  overflow-x: hidden;
}

/* Smooth transitions for layout changes */
main {
  transition: margin-left 0.3s ease;
}
</style>