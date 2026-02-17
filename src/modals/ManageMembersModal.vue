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
          class="relative inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full sm:p-6"
          @click.stop
        >
          <!-- Header -->
          <div class="flex items-center justify-between mb-6">
            <div>
              <h3 class="text-lg font-medium text-gray-900">
                Manage Wall Members
              </h3>
              <p class="text-sm text-gray-500 mt-1">
                {{ wallName || 'Wall' }} • {{ members.length }} member{{ members.length !== 1 ? 's' : '' }}
              </p>
            </div>
            <button
              @click="closeModal"
              class="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Loading State -->
          <div v-if="isLoading" class="flex items-center justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>

          <!-- Members List -->
          <div v-else-if="members.length > 0" class="space-y-4">
            <div
              v-for="member in members"
              :key="member._id"
              class="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <!-- Member Info -->
              <div class="flex items-center space-x-3">
                <div class="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span class="text-blue-700 font-medium text-sm">
                    {{ member.userName.charAt(0).toUpperCase() }}
                  </span>
                </div>
                <div>
                  <h4 class="text-sm font-medium text-gray-900">{{ member.userName }}</h4>
                  <p class="text-sm text-gray-500">{{ member.userEmail }}</p>
                  <p class="text-xs text-gray-400">
                    {{ member.isCreator ? 'Creator' : `Added ${formatDate(member.createdAt)}` }}
                  </p>
                </div>
              </div>

              <!-- Role and Actions -->
              <div class="flex items-center space-x-3">
                <!-- Creator Badge -->
                <div v-if="isWallCreator(member)" class="flex items-center">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                    <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3l14 9-14 9V3z" />
                    </svg>
                    Creator
                  </span>
                </div>
                
                <!-- Role Editor for Admins/Viewers (if current user can edit) -->
                <div v-else-if="canEditMember(member)" class="flex items-center space-x-2">
                  <select
                    :value="member.role"
                    @change="updateMemberRole(member, ($event.target as HTMLSelectElement).value as 'admin' | 'viewer')"
                    :disabled="isUpdatingRole"
                    class="text-sm border border-gray-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="viewer">Viewer</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                
                <!-- Read-only Role Display -->
                <div v-else>
                  <span :class="[
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                    member.role === 'admin' 
                      ? 'bg-orange-100 text-orange-800' 
                      : 'bg-green-100 text-green-800'
                  ]">
                    {{ member.role === 'admin' ? 'Admin' : 'Viewer' }}
                  </span>
                </div>

                <!-- Remove Button -->
                <button
                  v-if="canRemoveMember(member)"
                  @click="confirmRemoveMember(member)"
                  :disabled="isRemovingMember"
                  class="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Remove member"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- Empty State -->
          <div v-else class="text-center py-8">
            <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
            <h3 class="mt-2 text-sm font-medium text-gray-900">No members yet</h3>
            <p class="mt-1 text-sm text-gray-500">Start by inviting people to your wall.</p>
          </div>

          <!-- Action Buttons -->
          <div class="flex space-x-3 pt-6 border-t border-gray-200">
            <button
              @click="openInviteModal"
              class="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md shadow-sm text-sm font-medium transition-colors flex items-center justify-center"
            >
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Invite More Users
            </button>
            <button
              @click="closeModal"
              class="flex-1 bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirmation Modal for Member Removal -->
    <div
      v-if="memberToRemove"text-xs
      class="fixed inset-0 z-[60] overflow-y-auto"
    >
      <div class="fixed inset-0 bg-black bg-opacity-50 transition-opacity"></div>
      <div class="flex items-center justify-center min-h-screen px-4">
        <div class="relative bg-white rounded-lg p-6 max-w-md w-full">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Remove Member</h3>
          <p class="text-sm text-gray-500 mb-6">
            Are you sure you want to remove <strong>{{ memberToRemove.userName }}</strong> from this wall?
            They will lose access to all memories and won't be able to view or contribute to this wall.
          </p>
          <div class="flex space-x-3">
            <button
              @click="memberToRemove = null"
              class="flex-1 bg-white py-2 px-4 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              @click="removeMember"
              :disabled="isRemovingMember"
              class="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-md text-sm font-medium transition-colors disabled:opacity-50"
            >
              <span v-if="isRemovingMember">Removing...</span>
              <span v-else>Remove</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useWallStore } from '@/stores/wall'
import { useToastStore } from '@/stores/toast'
import { useAuthStore } from '@/stores/auth'

// Inner types
interface WallMember {
  _id: string
  userId: string
  userName: string
  userEmail: string
  role: 'admin' | 'viewer' | 'creator'
  createdAt: string
  isCreator?: boolean
}

// Props
interface Props {
  isOpen: boolean
  wallId: string
  wallName?: string
  wallCreatorId?: string
}

const props = withDefaults(defineProps<Props>(), {
  wallName: '',
  wallCreatorId: ''
})

// Emits
const emit = defineEmits<{
  close: []
  openInvite: []
}>()

// Stores
const wallStore = useWallStore()
const toastStore = useToastStore()
const authStore = useAuthStore()

// Reactive state
const members = ref<WallMember[]>([])
const isLoading = ref<boolean>(false)
const isUpdatingRole = ref<boolean>(false)
const isRemovingMember = ref<boolean>(false)
const memberToRemove = ref<WallMember | null>(null)

// Computed
const currentUserId = computed<string>(() => authStore.user?.id || '')

// Methods
const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const isWallCreator = (member: WallMember): boolean => {
  return member.isCreator === true || member.role === 'creator'
}

const canEditMember = (member: WallMember): boolean => {
  // Cannot edit creator
  if (isWallCreator(member)) return false
  
  // Cannot edit yourself  
  if (member.userId === currentUserId.value) return false
  
  // Only creator can edit anyone
  // Only admins can edit viewers (but not other admins)
  const currentWall = wallStore.currentWall
  const isCurrentUserCreator = currentUserId.value.toString() === props.wallCreatorId.toString()
  const isCurrentUserAdmin = currentWall?.role === 'admin'
  console.log(currentUserId.value)
  console.log(props.wallCreatorId)
  if (isCurrentUserCreator) {
    return true // Creator can edit anyone (except themselves)
  }
  
  if (isCurrentUserAdmin && member.role === 'viewer') {
    return true // Admin can edit viewers only
  }
  
  return false
}

const canRemoveMember = (member: WallMember): boolean => {
  // Cannot remove creator
  if (isWallCreator(member)) return false
  
  // Cannot remove yourself
  if (member.userId === currentUserId.value) return false
  
  // Only creator can remove admins
  // Admins can remove viewers
  const isCurrentUserCreator = currentUserId.value === props.wallCreatorId
  const currentWall = wallStore.currentWall
  const isCurrentUserAdmin = currentWall?.role === 'admin'
  
  if (isCurrentUserCreator) {
    return true // Creator can remove anyone (except themselves)
  }
  
  if (isCurrentUserAdmin && member.role === 'viewer') {
    return true // Admin can remove viewers only
  }
  
  return false
}

const loadMembers = async (): Promise<void> => {
  try {
    isLoading.value = true
    const result = await wallStore.fetchWallMembers(props.wallId)
    
    if (result.success && result.data) {
      members.value = result.data
      console.log('Members loaded:', members.value.length)
    } else {
      toastStore.error('Load Failed', result.message || 'Unable to load members')
    }
  } catch (error) {
    console.error('Load members error:', error)
    toastStore.error('Error', 'An unexpected error occurred')
  } finally {
    isLoading.value = false
  }
}

const updateMemberRole = async (member: WallMember, newRole: 'admin' | 'viewer'): Promise<void> => {
  if (member.role === newRole) return

  try {
    isUpdatingRole.value = true
    
    const result = await wallStore.updateMemberRole(props.wallId, member._id, newRole)
    
    if (result.success) {
      // Update local state
      const memberIndex = members.value.findIndex(m => m._id === member._id)
      if (memberIndex !== -1) {
        members.value[memberIndex].role = newRole
      }

      
      toastStore.success(
        'Role Updated', 
        `${member.userName} is now ${newRole === 'admin' ? 'an admin' : 'a viewer'}`
      )
      await authStore.refreshUserStats()
    } else {
      toastStore.error('Update Failed', result.message || 'Unable to update member role')
    }
  } catch (error) {
    console.error('Update role error:', error)
    toastStore.error('Update Failed', 'Unable to update member role')
  } finally {
    isUpdatingRole.value = false
  }
}

const confirmRemoveMember = (member: WallMember): void => {
  memberToRemove.value = member
}

const removeMember = async (): Promise<void> => {
  if (!memberToRemove.value) return

  try {
    isRemovingMember.value = true
    
    const result = await wallStore.removeUserAccess(props.wallId, memberToRemove.value.userId)
    
    if (result.success) {
      // Remove from local state
      members.value = members.value.filter(m => m._id !== memberToRemove.value!._id)
      
      toastStore.success(
        'Member Removed', 
        `${memberToRemove.value.userName} has been removed from the wall`
      )
      memberToRemove.value = null
      await authStore.refreshUserStats()
    } else {
      toastStore.error('Remove Failed', result.message || 'Unable to remove member')
    }
  } catch (error) {
    console.error('Remove member error:', error)
    toastStore.error('Error', 'An unexpected error occurred')
  } finally {
    isRemovingMember.value = false
  }
}

const closeModal = (): void => {
  emit('close')
}

const handleOverlayClick = (event: Event): void => {
  if (event.target === event.currentTarget) {
    closeModal()
  }
}

const openInviteModal = (): void => {
  emit('openInvite')
}

// Load members when modal opens
onMounted((): void => {
  if (props.isOpen) {
    loadMembers()
  }
})

// Watch for modal open state changes
import { watch } from 'vue'
watch(() => props.isOpen, (isOpen: boolean) => {
  if (isOpen) {
    loadMembers()
  }
})
</script>