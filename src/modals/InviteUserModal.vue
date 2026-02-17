<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 overflow-y-auto"
      @click="handleOverlayClick"
    >
      <!-- Backdrop -->
      <div class="fixed inset-0 bg-black bg-opacity-50 transition-opacity"></div>
      
      <!-- Modal -->
      <div class="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div
          class="relative inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6"
          @click.stop
        >
          <!-- Header -->
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-lg font-medium text-gray-900">
              Invite User to Wall
            </h3>
            <button
              @click="closeModal"
              class="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Form -->
          <form @submit.prevent="handleSubmit" class="space-y-6">
            <!-- Email -->
            <div>
              <label for="email" class="block text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </label>
              <input
                id="email"
                v-model="formData.email"
                type="email"
                :class="[
                  'w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                  $v.email.$error ? 'border-red-300' : 'border-gray-300'
                ]"
                placeholder="Enter user's email address"
                @blur="$v.email.$touch()"
              />
              <div v-if="$v.email.$error" class="mt-1 text-sm text-red-600">
                <span v-if="!$v.email.required">Email is required</span>
                <span v-else-if="!$v.email.email">Please enter a valid email</span>
              </div>
            </div>

            <!-- Role -->
            <div>
              <label for="role" class="block text-sm font-medium text-gray-700 mb-2">
                Access Level *
              </label>
              <select
                id="role"
                v-model="formData.role"
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="viewer">Viewer</option>
                <option value="admin">Admin</option>
              </select>
              <div class="mt-2 text-sm text-gray-500">
                <div class="space-y-1">
                  <div><strong>Viewer:</strong> Can view memories and add new ones</div>
                  <div><strong>Admin:</strong> Can manage wall settings and invite others</div>
                </div>
              </div>
            </div>

            <!-- Personal Message (Optional) -->
            <div>
              <label for="message" class="block text-sm font-medium text-gray-700 mb-2">
                Personal Message (Optional)
              </label>
              <textarea
                id="message"
                v-model="formData.message"
                rows="3"
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                placeholder="Add a personal message to your invitation..."
              ></textarea>
              <p class="mt-1 text-xs text-gray-500">
                {{ formData.message.length }}/200 characters
              </p>
            </div>

            <!-- Action Buttons -->
            <div class="flex space-x-3 pt-4">
              <button
                type="button"
                @click="closeModal"
                class="flex-1 bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                :disabled="isInviting"
                :class="[
                  'flex-1 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white transition-colors',
                  isInviting
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                ]"
              >
                <span v-if="isInviting" class="flex items-center justify-center">
                  <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Sending...
                </span>
                <span v-else>
                  <svg class="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                  Send Invitation
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useVuelidate } from '@vuelidate/core'
import { required, email } from '@vuelidate/validators'
import { useWallStore } from '@/stores/wall'
import { useToastStore } from '@/stores/toast'
import { useAuthStore } from '@/stores/auth'

// Inner types
interface InviteForm {
  email: string
  role: 'admin' | 'viewer'
  message: string
}

// Props
interface Props {
  isOpen: boolean
  wallId: string
  wallName?: string
}

const props = withDefaults(defineProps<Props>(), {
  wallName: ''
})

// Emits
const emit = defineEmits<{
  close: []
  success: []
}>()

// Stores
const wallStore = useWallStore()
const toastStore = useToastStore()
const authStore = useAuthStore()

// Form data
const formData = reactive<InviteForm>({
  email: '',
  role: 'viewer',
  message: ''
})

// Other reactive state
const isInviting = ref<boolean>(false)

// Validation rules
const rules = {
  email: { required, email }
}

// Vuelidate instance
const $v = useVuelidate(rules, formData)

// Methods
const resetForm = (): void => {
  formData.email = ''
  formData.role = 'viewer'
  formData.message = ''
  $v.value.$reset()
}

const closeModal = (): void => {
  resetForm()
  emit('close')
}

const handleOverlayClick = (event: Event): void => {
  if (event.target === event.currentTarget) {
    closeModal()
  }
}

const handleSubmit = async (): Promise<void> => {
  // Validate form
  const isFormValid: boolean = await $v.value.$validate()
  
  if (!isFormValid) {
    toastStore.error('Validation Error', 'Please fix the errors above')
    return
  }

  // Trim message if it's too long
  if (formData.message.length > 200) {
    formData.message = formData.message.substring(0, 200)
  }

  try {
    isInviting.value = true

    const result = await wallStore.inviteUser(props.wallId, {
      email: formData.email.trim(),
      role: formData.role
      // TODO: Include message when backend supports it
    })

    if (result.success) {
      toastStore.success(
        'Invitation Sent', 
        `Invitation sent to ${formData.email} as ${formData.role}`
      )
      emit('success')
      await authStore.refreshUserStats()
      await wallStore.fetchMyWalls(true)
      closeModal()
    } else {
      toastStore.error('Invitation Failed', result.message || 'Unable to send invitation')
    }
  } catch (error) {
    console.error('Invite user error:', error)
    toastStore.error('Error', 'An unexpected error occurred')
  } finally {
    isInviting.value = false
  }
}
</script>