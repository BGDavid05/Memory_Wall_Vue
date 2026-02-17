<template>
  <div class="min-h-screen bg-gray-50 p-6">
    <div class="max-w-4xl mx-auto">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Profile Settings</h1>
        <p class="text-gray-600 mt-2">
          Manage your account information and preferences
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Profile Overview -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div class="text-center">
              <div class="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span class="text-blue-700 font-bold text-2xl">
                  {{ authStore.user?.name.charAt(0).toUpperCase() }}
                </span>
              </div>
              <h3 class="text-lg font-semibold text-gray-900">{{ authStore.user?.name }}</h3>
              <p class="text-gray-500">{{ authStore.user?.email }}</p>
              <p class="text-sm text-gray-400 mt-2">
                Member since {{ formatDate(authStore.user?.createdAt) }}
              </p>
            </div>
            
            <!-- Stats -->
            <div class="mt-6 pt-6 border-t border-gray-200">
              <div class="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div class="text-xl font-bold text-gray-900">{{ wallStore.myWalls.length }}</div>
                  <div class="text-sm text-gray-500">My Walls</div>
                </div>
                <div>
                  <div class="text-xl font-bold text-gray-900">{{ wallStore.sharedWalls.length }}</div>
                  <div class="text-sm text-gray-500">Shared</div>
                </div>
              </div>
            </div>

            <!-- Logout Button -->
            <div class="mt-6 pt-6 border-t border-gray-200">
              <button
                @click="handleLogout"
                class="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                LOG OUT
              </button>
            </div>
          </div>
        </div>

        <!-- Profile Details -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Personal Information -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
            
            <form @submit.prevent="handleUpdateProfile" class="space-y-4">
              <!-- Name -->
              <div>
                <label for="name" class="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  id="name"
                  v-model="profileForm.name"
                  type="text"
                  :class="[
                    'w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                    $v.name.$error ? 'border-red-300' : 'border-gray-300'
                  ]"
                  placeholder="Enter your full name"
                  @blur="$v.name.$touch()"
                />
                <div v-if="$v.name.$error" class="mt-1 text-sm text-red-600">
                  <span v-if="!$v.name.required">Name is required</span>
                  <span v-else-if="!$v.name.minLength">Name must be at least 2 characters</span>
                </div>
              </div>

              <!-- Email -->
              <div>
                <label for="email" class="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  id="email"
                  v-model="profileForm.email"
                  type="email"
                  :class="[
                    'w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                    $v.email.$error ? 'border-red-300' : 'border-gray-300'
                  ]"
                  placeholder="Enter your email"
                  @blur="$v.email.$touch()"
                />
                <div v-if="$v.email.$error" class="mt-1 text-sm text-red-600">
                  <span v-if="!$v.email.required">Email is required</span>
                  <span v-else-if="!$v.email.email">Please enter a valid email</span>
                </div>
              </div>

              <!-- Submit Button -->
              <div class="flex justify-end">
                <button
                  type="submit"
                  :disabled="isUpdating"
                  :class="[
                    'px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white transition-colors',
                    isUpdating 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                  ]"
                >
                  <span v-if="isUpdating" class="flex items-center">
                    <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Updating...
                  </span>
                  <span v-else>Update Profile</span>
                </button>
              </div>
            </form>
          </div>

          <!-- Password Change -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Change Password</h3>
            
            <form @submit.prevent="handlePasswordChange" class="space-y-4">
              <!-- Current Password -->
              <div>
                <label for="current-password" class="block text-sm font-medium text-gray-700 mb-2">
                  Current Password
                </label>
                <input
                  id="current-password"
                  v-model="passwordForm.currentPassword"
                  type="password"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter current password"
                />
              </div>

              <!-- New Password -->
              <div>
                <label for="new-password" class="block text-sm font-medium text-gray-700 mb-2">
                  New Password
                </label>
                <input
                  id="new-password"
                  v-model="passwordForm.newPassword"
                  type="password"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter new password"
                />
                <p class="mt-1 text-xs text-gray-500">
                  Password must be at least 8 characters and contain at least 1 number
                </p>
              </div>

              <!-- Confirm New Password -->
              <div>
                <label for="confirm-password" class="block text-sm font-medium text-gray-700 mb-2">
                  Confirm New Password
                </label>
                <input
                  id="confirm-password"
                  v-model="passwordForm.confirmPassword"
                  type="password"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Confirm new password"
                />
              </div>

              <!-- Submit Button -->
              <div class="flex justify-end">
                <button
                  type="submit"
                  :disabled="isChangingPassword"
                  :class="[
                    'px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white transition-colors',
                    isChangingPassword 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                  ]"
                >
                  <span v-if="isChangingPassword" class="flex items-center">
                    <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Changing...
                  </span>
                  <span v-else>Change Password</span>
                </button>
              </div>
            </form>
          </div>

          <!-- Account Actions -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Account Actions</h3>
            
            <div class="space-y-4">
              <!-- Export Data -->
              <div class="flex items-center justify-between">
                <div>
                  <h4 class="text-sm font-medium text-gray-900">Export Your Data</h4>
                  <p class="text-sm text-gray-500">Download a copy of your walls and memories</p>
                </div>
                <button
                  @click="handleExportData"
                  class="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Export
                </button>
              </div>

              <!-- Delete Account -->
              <div class="flex items-center justify-between pt-4 border-t border-gray-200">
                <div>
                  <h4 class="text-sm font-medium text-red-600">Delete Account</h4>
                  <p class="text-sm text-gray-500">Permanently delete your account and all data</p>
                </div>
                <button
                  @click="handleDeleteAccount"
                  class="bg-red-100 hover:bg-red-200 text-red-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { useVuelidate } from '@vuelidate/core'
import { required, email, minLength } from '@vuelidate/validators'
import { useAuthStore } from '@/stores/auth'
import { useWallStore } from '@/stores/wall'
import { useToastStore } from '@/stores/toast'
import api from '@/services/api' // ADDED: API import for password change

// Inner types
interface ProfileForm {
  name: string
  email: string
}

interface PasswordForm {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

// Stores
const authStore = useAuthStore()
const wallStore = useWallStore()
const toastStore = useToastStore()

// Reactive state
const isUpdating = ref<boolean>(false)
const isChangingPassword = ref<boolean>(false)

const profileForm = reactive<ProfileForm>({
  name: '',
  email: ''
})

const passwordForm = reactive<PasswordForm>({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// Validation rules
const profileRules = {
  name: { 
    required, 
    minLength: minLength(2) 
  },
  email: { 
    required, 
    email 
  }
}

// Vuelidate instance
const $v = useVuelidate(profileRules, profileForm)

// Methods
const formatDate = (dateString: string | undefined): string => {
  if (!dateString) return 'Unknown'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long'
  })
}

const handleUpdateProfile = async (): Promise<void> => {
  // Validate form
  const isFormValid: boolean = await $v.value.$validate()
  
  if (!isFormValid) {
    toastStore.error('Validation Error', 'Please fix the errors above')
    return
  }

  try {
    isUpdating.value = true
    
    // TODO: Implement profile update API call
    // const result = await api.put('/auth/profile', {
    //   name: profileForm.name.trim(),
    //   email: profileForm.email.trim()
    // })
    
    // Mock success for now
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    toastStore.success('Profile Updated', 'Your profile has been updated successfully')
    
  } catch (error) {
    console.error('Profile update error:', error)
    toastStore.error('Update Failed', 'Unable to update profile')
  } finally {
    isUpdating.value = false
  }
}

// UPDATED: Real password change implementation
const handlePasswordChange = async (): Promise<void> => {
  // Basic validation
  if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
    toastStore.error('Validation Error', 'All password fields are required')
    return
  }

  if (passwordForm.newPassword.length < 8) {
    toastStore.error('Validation Error', 'New password must be at least 8 characters')
    return
  }

  if (!/\d/.test(passwordForm.newPassword)) {
    toastStore.error('Validation Error', 'New password must contain at least 1 number')
    return
  }

  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    toastStore.error('Validation Error', 'New passwords do not match')
    return
  }

  try {
    isChangingPassword.value = true
    
    // Call backend API to update password
    const response = await api.put('/auth/password', {
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword
    })
    
    if (response.data.success) {
      // Clear form
      passwordForm.currentPassword = ''
      passwordForm.newPassword = ''
      passwordForm.confirmPassword = ''
      
      toastStore.success('Password Changed', 'Your password has been changed successfully')
    } else {
      toastStore.error('Change Failed', response.data.message || 'Unable to change password')
    }
    
  } catch (error: any) {
    console.error('Password change error:', error)
    
    // Handle specific API errors from backend
    const errorMessage = error.response?.data?.message || 'Unable to change password'
    toastStore.error('Change Failed', errorMessage)
  } finally {
    isChangingPassword.value = false
  }
}

const handleLogout = async (): Promise<void> => {
  await authStore.logout()
}

const handleExportData = (): void => {
  // TODO: Implement data export
  toastStore.info('Export Started', 'Your data export will be ready shortly')
}

const handleDeleteAccount = (): void => {
  // TODO: Implement account deletion with confirmation modal
  toastStore.warning('Feature Coming Soon', 'Account deletion will be available soon')
}

// Initialize form with user data
onMounted((): void => {
  if (authStore.user) {
    profileForm.name = authStore.user.name
    profileForm.email = authStore.user.email
  }
  
  // Load wall statistics
  wallStore.fetchMyWalls()
  wallStore.fetchSharedWalls()
})
</script>