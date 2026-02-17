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
              {{ isEditing ? 'Edit Memory' : 'Create New Memory' }}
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
            <!-- Memory Title -->
            <div>
              <label for="title" class="block text-sm font-medium text-gray-700 mb-2">
                Memory Title *
              </label>
              <input
                id="title"
                v-model="formData.title"
                type="text"
                :class="[
                  'w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                  $v.title.$error ? 'border-red-300' : 'border-gray-300'
                ]"
                placeholder="Enter memory title"
                @blur="$v.title.$touch()"
              />
              <div v-if="$v.title.$error" class="mt-1 text-sm text-red-600">
                <span v-if="!$v.title.required">Memory title is required</span>
                <span v-else-if="!$v.title.maxLength">Title must be less than 200 characters</span>
              </div>
            </div>

            <!-- Memory Date -->
            <div>
              <label for="memoryDate" class="block text-sm font-medium text-gray-700 mb-2">
                Memory Date
              </label>
              <input
                id="memoryDate"
                v-model="formData.memoryDate"
                type="date"
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p class="mt-1 text-xs text-gray-500">
                When did this memory happen? Defaults to today if not specified
              </p>
            </div>

            <!-- Content -->
            <div>
              <label for="content" class="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                id="content"
                v-model="formData.content"
                rows="4"
                :class="[
                  'w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none',
                  $v.content.$error ? 'border-red-300' : 'border-gray-300'
                ]"
                placeholder="Tell the story behind this memory (optional)"
                @blur="$v.content.$touch()"
              ></textarea>
              
              <!-- Character count -->
              <div class="flex justify-between items-center mt-1">
                <div v-if="$v.content.$error" class="text-sm text-red-600">
                  <span v-if="!$v.content.maxLength">Description must be less than 1000 characters</span>
                </div>
                <div v-else class="text-sm invisible">Placeholder</div>
                
                <p :class="[
                  'text-xs',
                  formData.content.length > 1000 ? 'text-red-500 font-medium' : 'text-gray-500'
                ]">
                  {{ formData.content.length }}/1000 characters
                </p>
              </div>
            </div>

            <!-- Images -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Images
              </label>
              
              <!-- Image Previews -->
              <div v-if="imagePreviews.length > 0" class="mb-4">
                <div class="grid grid-cols-2 gap-4">
                  <div 
                    v-for="(preview, index) in imagePreviews" 
                    :key="index"
                    class="relative"
                  >
                    <img
                      :src="preview.url"
                      :alt="`Preview ${index + 1}`"
                      class="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                    />
                    <button
                      type="button"
                      @click="removeImage(index)"
                      :disabled="isRemovingImage"
                      class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors disabled:opacity-50"
                    >
                      ×
                    </button>
                    
                    <!-- Loading indicator for image removal -->
                    <div v-if="isRemovingImage" class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg">
                      <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Upload Button -->
              <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                  <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <div class="mt-4">
                  <label for="memory-images" class="cursor-pointer">
                    <span class="text-blue-600 hover:text-blue-500 font-medium">Upload images</span>
                    <input
                      id="memory-images"
                      type="file"
                      accept="image/*"
                      multiple
                      class="sr-only"
                      @change="handleImageUpload"
                      :disabled="isUploading"
                    />
                  </label>
                  <p class="text-gray-500 text-sm mt-1">PNG, JPG, GIF up to 10MB each (max 5 images)</p>
                </div>
                
                <!-- Upload progress -->
                <div v-if="isUploading" class="mt-4">
                  <div class="flex items-center justify-center">
                    <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                    <span class="ml-2 text-sm text-gray-600">Uploading images...</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex space-x-3 pt-4">
              <button
                type="button"
                @click="closeModal"
                :disabled="memoryStore.isCreating || memoryStore.isUpdating"
                class="flex-1 bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                :disabled="memoryStore.isCreating || memoryStore.isUpdating || $v.$invalid || isUploading"
                :class="[
                  'flex-1 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white transition-colors',
                  (memoryStore.isCreating || memoryStore.isUpdating || $v.$invalid || isUploading)
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                ]"
              >
                <span v-if="memoryStore.isCreating || memoryStore.isUpdating" class="flex items-center justify-center">
                  <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {{ isEditing ? 'Updating...' : 'Creating...' }}
                </span>
                <span v-else>
                  {{ isEditing ? 'Update Memory' : 'Create Memory' }}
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
import { useMemoryStore } from '@/stores/memory'
import { useToastStore } from '@/stores/toast'
import api from '@/services/api'

// Types
interface MemoryFormData {
  title: string
  content: string
  memoryDate: string
  assets: Array<{
    type: 'image'
    url: string
    publicId: string
  }>
}

interface Memory {
  _id: string
  title: string
  content: string
  memoryDate: string
  assets: Array<{
    type: 'image'
    url: string
    publicId: string
  }>
}

interface ImagePreview {
  url: string
  file: File | null
  publicId?: string
}

// Props
interface Props {
  isOpen: boolean
  wallId: string
  editMemory?: Memory | null
}

const props = withDefaults(defineProps<Props>(), {
  editMemory: null
})

// Emits
const emit = defineEmits<{
  close: []
  success: [memory: Memory]
}>()

// Stores
const memoryStore = useMemoryStore()
const toastStore = useToastStore()

// Form data
const formData = reactive<MemoryFormData>({
  title: '',
  content: '',
  memoryDate: new Date().toISOString().split('T')[0],
  assets: []
})

// State for image handling
const imagePreviews = ref<ImagePreview[]>([])
const uploadedAssets = ref<Array<{url: string, publicId: string}>>([])
const isUploading = ref<boolean>(false)
const isRemovingImage = ref<boolean>(false)

// Computed
const isEditing = computed<boolean>(() => !!props.editMemory)

// Validation rules
const rules = {
  title: { 
    required, 
    maxLength: maxLength(200) 
  },
  content: {
    maxLength: maxLength(1000)
  }
}

// Vuelidate instance
const $v = useVuelidate(rules, formData)

// Watch for edit memory changes
watch(() => props.editMemory, (newMemory: Memory | null) => {
  if (newMemory) {
    formData.title = newMemory.title
    formData.content = newMemory.content || ''
    formData.memoryDate = new Date(newMemory.memoryDate).toISOString().split('T')[0]
    formData.assets = [...newMemory.assets]
    
    // Set image previews for existing assets (no cleanup needed for these)
    imagePreviews.value = newMemory.assets.map(asset => ({
      url: asset.url,
      file: null,
      publicId: asset.publicId
    }))
    
    // Reset uploaded assets tracking
    uploadedAssets.value = []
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
  formData.title = ''
  formData.content = ''
  formData.memoryDate = new Date().toISOString().split('T')[0]
  formData.assets = []
  imagePreviews.value = []
  uploadedAssets.value = []
  $v.value.$reset()
}

const closeModal = async (): Promise<void> => {
  // Clean up any uploaded but unsaved images
  await cleanupUploadedAssets()
  emit('close')
}

const handleOverlayClick = (event: Event): void => {
  if (event.target === event.currentTarget) {
    closeModal()
  }
}

const handleImageUpload = async (event: Event): Promise<void> => {
  const input = event.target as HTMLInputElement
  const files = input.files
  
  if (files) {
    // Check total image limit
    if (imagePreviews.value.length + files.length > 5) {
      toastStore.error('Too many images', 'You can upload maximum 5 images per memory')
      return
    }
    
    const validFiles: File[] = []
    
    // Validate files before upload
    Array.from(files).forEach(file => {
      if (file.size > 10 * 1024 * 1024) {
        toastStore.error('File too large', `${file.name} is larger than 10MB`)
        return
      }
      
      if (!file.type.startsWith('image/')) {
        toastStore.error('Invalid file type', `${file.name} is not an image`)
        return
      }
      
      validFiles.push(file)
    })
    
    if (validFiles.length === 0) return
    
    // Upload files to backend immediately
    await uploadImmediately(validFiles)
  }
  
  // Reset input
  input.value = ''
}

const uploadImmediately = async (files: File[]): Promise<void> => {
  isUploading.value = true
  
  try {
    const uploadFormData = new FormData()
    files.forEach((file, index) => {
      uploadFormData.append('images', file, `memory-image-${index}`)
    })

    console.log('Uploading images to backend...')
    
    const response = await api.post<{
      success: boolean
      message?: string
      data?: Array<{
        url: string
        publicId: string
      }>
    }>('/upload/memory', uploadFormData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })

    if (response.data.success && response.data.data) {
      console.log('Images uploaded successfully:', response.data.data.length)
      
      // Add to previews
      response.data.data.forEach((upload, index) => {
        imagePreviews.value.push({
          url: upload.url,
          file: null, // No longer need the file
          publicId: upload.publicId
        })
      })
      
      // Track for cleanup if modal is closed without saving
      uploadedAssets.value.push(...response.data.data)
      
      toastStore.success('Upload Complete', `${response.data.data.length} image(s) uploaded successfully`)
    } else {
      throw new Error(response.data.message || 'Upload failed')
    }
  } catch (error: any) {
    console.error('Image upload error:', error)
    toastStore.error('Upload Failed', error.response?.data?.message || 'Failed to upload images')
  } finally {
    isUploading.value = false
  }
}

const removeImage = async (index: number): Promise<void> => {
  if (isRemovingImage.value) return
  
  try {
    isRemovingImage.value = true
    const preview = imagePreviews.value[index]
    
    // If this is a newly uploaded image, delete it from Cloudinary
    if (preview.publicId && uploadedAssets.value.some(asset => asset.publicId === preview.publicId)) {
      console.log('Deleting uploaded image from Cloudinary:', preview.publicId)
      
      try {
        await api.delete(`/upload/${encodeURIComponent(preview.publicId)}`)
        console.log('Image deleted from Cloudinary')
        
        // Remove from uploaded assets tracking
        uploadedAssets.value = uploadedAssets.value.filter(asset => asset.publicId !== preview.publicId)
      } catch (error) {
        console.error('Failed to delete image from Cloudinary:', error)
        toastStore.error('Delete Failed', 'Could not delete image from cloud storage')
      }
    }
    
    // Remove from previews
    imagePreviews.value.splice(index, 1)
    
    // If editing and this was an existing asset, remove from form data too
    if (index < formData.assets.length) {
      formData.assets.splice(index, 1)
    }
    
  } catch (error) {
    console.error('Remove image error:', error)
    toastStore.error('Error', 'Failed to remove image')
  } finally {
    isRemovingImage.value = false
  }
}

const prepareAssetsForSubmission = (): Array<{ type: 'image'; url: string; publicId: string }> => {
  const allAssets: Array<{ type: 'image'; url: string; publicId: string }> = []
  
  // Add all previews that have publicId (both existing and newly uploaded)
  imagePreviews.value.forEach(preview => {
    if (preview.publicId) {
      allAssets.push({
        type: 'image',
        url: preview.url,
        publicId: preview.publicId
      })
    }
  })
  
  return allAssets
}

const cleanupUploadedAssets = async (): Promise<void> => {
  if (uploadedAssets.value.length === 0) return
  
  console.log('Cleaning up uploaded but unsaved images:', uploadedAssets.value.length)
  
  for (const asset of uploadedAssets.value) {
    try {
      await api.delete(`/upload/${asset.publicId}`)
      console.log('Cleaned up:', asset.publicId)
    } catch (error) {
      console.error('Cleanup error for:', asset.publicId, error)
    }
  }
  
  uploadedAssets.value = []
}

const handleSubmit = async (): Promise<void> => {
  // Validate form
  const isFormValid: boolean = await $v.value.$validate()
  
  if (!isFormValid) {
    toastStore.error('Validation Error', 'Please fix the errors above')
    return
  }

  try {
    const processedAssets = prepareAssetsForSubmission()

    let result

    if (isEditing.value && props.editMemory) {
      // Update existing memory
      result = await memoryStore.updateMemory(props.wallId, props.editMemory._id, {
        title: formData.title.trim(),
        content: formData.content.trim(),
        memoryDate: formData.memoryDate,
        assets: processedAssets
      })
    } else {
      // Create new memory
      result = await memoryStore.createMemory(props.wallId, {
        title: formData.title.trim(),
        content: formData.content.trim(),
        memoryDate: formData.memoryDate,
        assets: processedAssets
      })
    }

    if (result.success && result.data) {
      // Success - clear the uploaded assets tracking (don't delete them)
      uploadedAssets.value = []
      
      toastStore.success(
        isEditing.value ? 'Memory Updated' : 'Memory Created', 
        isEditing.value ? 'Your memory has been updated successfully' : 'Your new memory has been created successfully'
      )
      emit('success', result.data)
      closeModal()
    } else {
      // Failed - clean up uploaded images
      await cleanupUploadedAssets()
      toastStore.error(
        isEditing.value ? 'Update Failed' : 'Creation Failed', 
        result.message || 'Something went wrong'
      )
    }
  } catch (error: any) {
    console.error('Memory operation error:', error)
    
    // Error - clean up uploaded images
    await cleanupUploadedAssets()
    toastStore.error('Error', error.message || 'An unexpected error occurred')
  }
}
</script>