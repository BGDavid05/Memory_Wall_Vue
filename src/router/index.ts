import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import HomeView from '@/views/HomeView.vue'
import LoginView from '@/views/LoginView.vue'
import RegisterView from '@/views/RegisterView.vue'
import DashboardView from '@/views/DashboardView.vue'
import MyWallsView from '@/views/MyWallsView.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: HomeView,
    meta: {
      title: 'MemoryWall - Preserve and Share Your Precious Memories',
      requiresGuest: true // Redirect authenticated users to dashboard
    }
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: {
      title: 'Sign In - MemoryWall',
      requiresGuest: true
    }
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterView,
    meta: {
      title: 'Create Account - MemoryWall',
      requiresGuest: true
    }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: DashboardView,
    meta: {
      title: 'Dashboard - MemoryWall',
      requiresAuth: true
    }
  },
  {
    path: '/my-walls',
    name: 'MyWalls',
    component: MyWallsView,
    meta: {
      title: 'My Walls - MemoryWall',
      requiresAuth: true
    }
  },
  {
    path: '/shared-walls',
    name: 'SharedWalls',
    component: () => import('@/views/SharedWallsView.vue'),
    meta: {
      title: 'Shared Walls - MemoryWall',
      requiresAuth: true
    }
  },
  {
    path: '/walls/:id',
    name: 'WallDetail',
    component: () => import('@/views/WallDetailView.vue'),
    meta: {
      title: 'Memory Wall - MemoryWall',
      requiresAuth: true
    }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/ProfileView.vue'),
    meta: {
      title: 'Profile - MemoryWall',
      requiresAuth: true
    }
  },
  // Catch-all route for 404 handling
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    redirect: (to) => {
      // Redirect based on current auth status if available
      const authStore = useAuthStore()
      if (authStore.hasCheckedAuth) {
        return authStore.isAuthenticated ? '/dashboard' : '/'
      }
      // If auth not checked yet, go to home
      return '/'
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  // Smooth scrolling behavior
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else if (to.hash) {
      return {
        el: to.hash,
        behavior: 'smooth'
      }
    } else {
      return { top: 0 }
    }
  }
})

// Navigation guards - FIXED
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  // Set page title
  if (to.meta?.title) {
    document.title = to.meta.title as string
  }

  // If auth hasn't been checked yet, wait for it
  if (!authStore.hasCheckedAuth) {
    console.log('Checking auth status...')
    await authStore.checkAuthStatus()
  }

  const requiresAuth: boolean = to.meta?.requiresAuth as boolean
  const requiresGuest: boolean = to.meta?.requiresGuest as boolean
  const isAuthenticated: boolean = authStore.isAuthenticated

  console.log(`Navigation: ${from.path} → ${to.path}`, {
    requiresAuth,
    requiresGuest,
    isAuthenticated,
    hasCheckedAuth: authStore.hasCheckedAuth
  })

  // Route requires authentication but user is not logged in
  if (requiresAuth && !isAuthenticated) {
    console.log('Auth required but user not authenticated, redirecting to login')
    next('/login')
    return
  }

  // Route is for guests only but user is logged in - FIXED LOGIC
  if (requiresGuest && isAuthenticated) {
    console.log(' User authenticated but trying to access guest page, redirecting to dashboard')
    next('/dashboard')
    return
  }

  // All checks passed
  console.log(' Navigation allowed')
  next()
})

// Add response interceptor to handle session timeouts
import api from '@/services/api'
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const authStore = useAuthStore()
      if (authStore.isAuthenticated) {
        console.log('401 detected, session expired')
        // Session has expired
        await authStore.handleSessionTimeout()
      }
    }
    return Promise.reject(error)
  }
)

export default router