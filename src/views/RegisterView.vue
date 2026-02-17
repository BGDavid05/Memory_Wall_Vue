<template>
  <div class="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
    <div class="sm:mx-auto sm:w-full sm:max-w-md">
      <h2 class="mt-6 text-center text-3xl font-bold text-gray-900">
        Create your account
      </h2>
      <p class="mt-2 text-center text-sm text-gray-600">
        Or
        <router-link to="/login" class="font-medium text-blue-600 hover:text-blue-500">
          sign in to existing account
        </router-link>
      </p>
    </div>

    <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
      <div class="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- Name -->
          <div>
            <label for="name" class="block text-sm font-medium text-gray-700">
              Full name
            </label>
            <div class="mt-1">
              <input
                id="name"
                v-model="formData.name"
                type="text"
                autocomplete="name"
                :class="[
                  'appearance-none block w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm',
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
          </div>

          <!-- Email -->
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700">
              Email address
            </label>
            <div class="mt-1">
              <input
                id="email"
                v-model="formData.email"
                type="email"
                autocomplete="email"
                :class="[
                  'appearance-none block w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm',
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
          </div>

          <!-- Password -->
          <div>
            <label for="password" class="block text-sm font-medium text-gray-700">
              Password
            </label>
            <div class="mt-1">
              <input
                id="password"
                v-model="formData.password"
                type="password"
                autocomplete="new-password"
                :class="[
                  'appearance-none block w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm',
                  $v.password.$error ? 'border-red-300' : 'border-gray-300'
                ]"
                placeholder="Enter your password"
                @blur="$v.password.$touch()"
              />
              <div v-if="$v.password.$error" class="mt-1 text-sm text-red-600">
                <span v-if="!$v.password.required">Password is required</span>
                <span v-else-if="!$v.password.minLength">Password must be at least 8 characters</span>
                <span v-else-if="!$v.password.containsNumber">Password must contain at least 1 number</span>
              </div>
            </div>
            <p class="mt-1 text-xs text-gray-500">
              Password must be at least 8 characters and contain at least 1 number
            </p>
          </div>

          <!-- Confirm Password -->
          <div>
            <label for="confirmPassword" class="block text-sm font-medium text-gray-700">
              Confirm password
            </label>
            <div class="mt-1">
              <input
                id="confirmPassword"
                v-model="formData.confirmPassword"
                type="password"
                autocomplete="new-password"
                :class="[
                  'appearance-none block w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm',
                  $v.confirmPassword.$error ? 'border-red-300' : 'border-gray-300'
                ]"
                placeholder="Confirm your password"
                @blur="$v.confirmPassword.$touch()"
              />
              <div v-if="$v.confirmPassword.$error" class="mt-1 text-sm text-red-600">
                <span v-if="confirmPasswordErrors.isEmpty">Please confirm your password</span>
                <span v-else-if="confirmPasswordErrors.notMatching">Passwords do not match</span>
              </div>
            </div>
          </div>

          <!-- Submit Button -->
          <div>
            <button
              type="submit"
              :disabled="authStore.isLoading"
              :class="[
                'w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white transition-colors',
                authStore.isLoading 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
              ]"
            >
              <span v-if="authStore.isLoading" class="flex items-center">
                <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating account...
              </span>
              <span v-else>Create account</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useVuelidate } from '@vuelidate/core'
import { required, email, minLength, sameAs } from '@vuelidate/validators'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'

// Inner types
interface RegisterForm {
  name: string
  email: string
  password: string
  confirmPassword: string
}

// Stores
const authStore = useAuthStore()
const toastStore = useToastStore()
const router = useRouter()

// Form data
const formData = reactive<RegisterForm>({
  name: '',
  email: '',
  password: '',
  confirmPassword: ''
})

// Custom validator for password containing number
const containsNumber = (value: string): boolean => /\d/.test(value)

// Validation rules
const rules = {
  name: { 
    required, 
    minLength: minLength(2) 
  },
  email: { 
    required, 
    email 
  },
  password: { 
    required, 
    minLength: minLength(8),
    containsNumber
  },
  confirmPassword: { 
    required
    // Removed sameAs - we handle it manually
  }
}

// Vuelidate instance
const $v = useVuelidate(rules, formData)

// Computed properties for cleaner error handling
const confirmPasswordErrors = computed(() => {
  if (!$v.value.confirmPassword.$dirty) return { isEmpty: false, notMatching: false }
  
  const confirmPassword = formData.confirmPassword
  const password = formData.password
  
  return {
    isEmpty: !confirmPassword || confirmPassword.length === 0,
    notMatching: confirmPassword.length > 0 && confirmPassword !== password
  }
})

// Handle form submission
const handleSubmit = async (): Promise<void> => {
  // Validate form with Vuelidate
  const isFormValid: boolean = await $v.value.$validate()
  
  // Check password matching manually
  const passwordsMatch: boolean = formData.password === formData.confirmPassword
  
  if (!isFormValid) {
    toastStore.error('Validation Error', 'Please fix the errors above')
    return
  }
  
  if (!passwordsMatch) {
    toastStore.error('Validation Error', 'Passwords do not match')
    return
  }

  // Attempt registration
  const result = await authStore.register({
    name: formData.name.trim(),
    email: formData.email.trim(),
    password: formData.password
  })

  if (result.success) {
    toastStore.success('Welcome!', 'Your account has been created successfully')
    await router.push('/dashboard')
  } else {
    toastStore.error('Registration Failed', result.message || 'Unable to create account')
  }
}
</script>