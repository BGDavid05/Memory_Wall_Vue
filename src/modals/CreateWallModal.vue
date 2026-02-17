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
              {{ isEditing ? 'Edit Wall' : 'Create New Wall' }}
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
            <!-- Wall Name -->
            <div>
              <label for="name" class="block text-sm font-medium text-gray-700 mb-2">
                Wall Name *
              </label>
              <input
                id="name"
                v-model="formData.name"
                type="text"
                :class="[
                  'w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                  $v.name.$error ? 'border-red-300' : 'border-gray-300'
                ]"
                placeholder="Enter wall name"
                @blur="$v.name.$touch()"
              />
              <div v-if="$v.name.$error" class="mt-1 text-sm text-red-600">
                <span v-if="!$v.name.required">Wall name is required</span>
                <span v-else-if="!$v.name.maxLength">Wall name must be less than 100 characters</span>
              </div>
            </div>

            <!-- Description -->
            <div>
              <label for="description" class="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                id="description"
                v-model="formData.description"
                rows="3"
                :class="[
                  'w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none',
                  $v.description.$error ? 'border-red-300' : 'border-gray-300'
                ]"
                placeholder="Describe your memory wall (optional)"
                @blur="$v.description.$touch()"
              ></textarea>
              
              <!-- Character count with dynamic styling -->
              <div class="flex justify-between items-center mt-1">
                <div v-if="$v.description.$error" class="text-sm text-red-600">
                  <span v-if="!$v.description.maxLength">Description must be less than 500 characters</span>
                </div>
                <div v-else class="text-sm invisible">Placeholder</div>
                
                <p :class="[
                  'text-xs',
                  formData.description.length > 500 ? 'text-red-500 font-medium' : 'text-gray-500'
                ]">
                  {{ formData.description.length }}/500 characters
                </p>
              </div>
            </div>

            <!-- Cover Image -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Cover Image
              </label>
              
              <!-- Image Preview -->
              <div v-if="imagePreview" class="mb-4">
                <div class="relative inline-block">
                  <img
                    :src="imagePreview"
                    alt="Cover preview"
                    class="w-32 h-32 object-cover rounded-lg border-2 border-gray-200"
                  />
                  <button
                    type="button"
                    @click="removeImage"
                    :disabled="isRemovingImage || isUploading"
                    class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors disabled:opacity-50"
                  >
                    ×
                  </button>
                  
                  <!-- Loading indicator for image operations -->
                  <div v-if="isRemovingImage" class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg">
                    <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                  </div>
                </div>
              </div>

              <!-- Upload Button -->
              <div v-else class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                  <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <div class="mt-4">
                  <label for="cover-image" class="cursor-pointer">
                    <span class="text-blue-600 hover:text-blue-500 font-medium">Upload a cover image</span>
                    <input
                      id="cover-image"
                      type="file"
                      accept="image/*"
                      class="sr-only"
                      @change="handleImageUpload"
                      :disabled="isUploading"
                    />
                  </label>
                  <p class="text-gray-500 text-sm mt-1">PNG, JPG, GIF up to 10MB</p>
                </div>
                
                <!-- Upload progress -->
                <div v-if="isUploading" class="mt-4">
                  <div class="flex items-center justify-center">
                    <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                    <span class="ml-2 text-sm text-gray-600">Uploading image...</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex space-x-3 pt-4">
              <button
                type="button"
                @click="closeModal"
                :disabled="wallStore.isCreating || wallStore.isUpdating"
                class="flex-1 bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                :disabled="wallStore.isCreating || wallStore.isUpdating || $v.$invalid || isUploading"
                :class="[
                  'flex-1 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white transition-colors',
                  (wallStore.isCreating || wallStore.isUpdating || $v.$invalid || isUploading)
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                ]"
              >
                <span v-if="wallStore.isCreating || wallStore.isUpdating" class="flex items-center justify-center">
                  <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {{ isEditing ? 'Updating...' : 'Creating...' }}
                </span>
                <span v-else>
                  {{ isEditing ? 'Update Wall' : 'Create Wall' }}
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
import { reactive, ref, watch, computed } from 'vue'
import { useVuelidate } from '@vuelidate/core'
import { required, maxLength } from '@vuelidate/validators'
import { useWallStore } from '@/stores/wall'
import { useToastStore } from '@/stores/toast'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'

// Types
interface WallFormData {
  name: string
  description: string
  coverImage?: string
}

interface Wall {
  _id: string
  name: string
  description: string
  coverImage?: string
}

// Props
interface Props {
  isOpen: boolean
  editWall?: Wall | null
}

const props = withDefaults(defineProps<Props>(), {
  editWall: null
})

// Emits
const emit = defineEmits<{
  close: []
  success: [wall: Wall]
}>()

// Stores
const wallStore = useWallStore()
const toastStore = useToastStore()
const authStore = useAuthStore()

// Form data
const formData = reactive<WallFormData>({
  name: '',
  description: '',
  coverImage: undefined
})

// State for image handling
const imagePreview = ref<string>('')
const uploadedCoverImage = ref<{url: string, publicId: string} | null>(null)
const isUploading = ref<boolean>(false)
const isRemovingImage = ref<boolean>(false)

// Computed
const isEditing = computed<boolean>(() => !!props.editWall)

// Validation rules
const rules = {
  name: { 
    required, 
    maxLength: maxLength(100) 
  },
  description: {
    maxLength: maxLength(500)
  }
}

// Vuelidate instance
const $v = useVuelidate(rules, formData)

// Watch for edit wall changes
watch(() => props.editWall, (newWall: Wall | null) => {
  if (newWall) {
    formData.name = newWall.name
    formData.description = newWall.description || ''
    formData.coverImage = newWall.coverImage
    imagePreview.value = newWall.coverImage || ''
    
    // Reset uploaded image tracking for editing
    uploadedCoverImage.value = null
  } else {
    resetForm()
  }
}, { immediate: true })

// Watch for modal close
watch(() => props.isOpen, (isOpen: boolean) => {
  if (!isOpen) {
    resetForm()
  }
})

// Methods
const resetForm = (): void => {
  formData.name = ''
  formData.description = ''
  formData.coverImage = undefined
  imagePreview.value = ''
  uploadedCoverImage.value = null
  $v.value.$reset()
}

const closeModal = async (): Promise<void> => {
  // Clean up uploaded but unsaved image
  await cleanupUploadedImage()
  isRemovingImage.value = false
  await removeImage()
  emit('close')
}

const handleOverlayClick = (event: Event): void => {
  if (event.target === event.currentTarget) {
    closeModal()
  }
}

const handleImageUpload = async (event: Event): Promise<void> => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  
  if (file) {
    // Validate file size
    if (file.size > 10 * 1024 * 1024) {
      toastStore.error('File too large', 'Please select an image smaller than 10MB')
      return
    }
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      toastStore.error('Invalid file type', 'Please select an image file')
      return
    }
    
    // Upload immediately to backend
    await uploadImageToBackend(file)
  }
  
  // Reset input
  input.value = ''
}

const uploadImageToBackend = async (file: File): Promise<void> => {
  isUploading.value = true
  
  try {
    // Clean up any previous uploaded image
    await cleanupUploadedImage()
    
    const uploadFormData = new FormData()
    uploadFormData.append('image', file)
    
    console.log('Uploading cover image to backend...')
    
    const response = await api.post<{
      success: boolean
      message?: string
      data?: {
        url: string
        publicId: string
        originalName: string
      }
    }>('/upload/single', uploadFormData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    
    if (response.data.success && response.data.data) {
      const result = response.data.data
      
      // Update UI
      imagePreview.value = result.url
      formData.coverImage = result.url
      
      // Track for cleanup if modal is closed without saving
      uploadedCoverImage.value = {
        url: result.url,
        publicId: result.publicId
      }
      
      console.log('Cover image uploaded successfully:', result.publicId)
      toastStore.success('Upload Complete', 'Cover image uploaded successfully')
    } else {
      throw new Error(response.data.message || 'Upload failed')
    }
  } catch (error: any) {
    console.error('Cover image upload error:', error)
    toastStore.error('Upload Failed', error.response?.data?.message || 'Failed to upload cover image')
  } finally {
    isUploading.value = false
  }
}

const removeImage = async (): Promise<void> => {
  if (isRemovingImage.value) return
  
  try {
    isRemovingImage.value = true
    
    // If this is a newly uploaded image, delete it from Cloudinary
    if (uploadedCoverImage.value) {
      console.log('Deleting uploaded cover image from Cloudinary:', uploadedCoverImage.value.publicId)
      
      try {
        await api.delete(`/upload/${encodeURIComponent(uploadedCoverImage.value.publicId)}`)
        console.log('Cover image deleted from Cloudinary')
        uploadedCoverImage.value = null
      } catch (error) {
        console.error('Failed to delete cover image from Cloudinary:', error)
        toastStore.error('Delete Failed', 'Could not delete image from cloud storage')
      }
    }
    
    // Clear UI
    imagePreview.value = ''
    formData.coverImage = undefined
    
  } catch (error) {
    console.error('Remove image error:', error)
    toastStore.error('Error', 'Failed to remove image')
  } finally {
    isRemovingImage.value = false
  }
}

const cleanupUploadedImage = async (): Promise<void> => {
  if (!uploadedCoverImage.value) return
  
  console.log('Cleaning up uploaded but unsaved cover image:', uploadedCoverImage.value.publicId)
  
  try {
    await api.delete(`/upload/${encodeURIComponent(uploadedCoverImage.value.publicId)}`)
    console.log('Cleaned up cover image:', uploadedCoverImage.value.publicId)
  } catch (error) {
    console.error('Cleanup error for cover image:', uploadedCoverImage.value.publicId, error)
  }
  
  uploadedCoverImage.value = null
}

const handleSubmit = async (): Promise<void> => {
  // Validate form
  const isFormValid: boolean = await $v.value.$validate()
  
  if (!isFormValid) {
    toastStore.error('Validation Error', 'Please fix the errors above')
    return
  }

  try {
    let result

    if (isEditing.value && props.editWall) {
      // Update existing wall
      result = await wallStore.updateWall(props.editWall._id, {
        name: formData.name.trim(),
        description: formData.description.trim(),
        coverImage: formData.coverImage
      })
    } else {
      // Create new wall
      result = await wallStore.createWall({
        name: formData.name.trim(),
        description: formData.description.trim(),
        coverImage: formData.coverImage
      })
    }

    if (result.success && result.data) {
      // Success - clear the uploaded image tracking (don't delete it)
      uploadedCoverImage.value = null
      
      toastStore.success(
        isEditing.value ? 'Wall Updated' : 'Wall Created', 
        isEditing.value ? 'Your wall has been updated successfully' : 'Your new wall has been created successfully'
      )
      await authStore.refreshUserStats()
      emit('success', result.data)
      closeModal()
    } else {
      // Failed - clean up uploaded image
      await cleanupUploadedImage()
      toastStore.error(
        isEditing.value ? 'Update Failed' : 'Creation Failed', 
        result.message || 'Something went wrong'
      )
    }
  } catch (error: any) {
    console.error('Wall operation error:', error)
    
    // Error - clean up uploaded image
    await cleanupUploadedImage()
    toastStore.error('Error', error.message || 'An unexpected error occurred')
  }
}
</script>