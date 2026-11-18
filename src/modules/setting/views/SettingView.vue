<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import { useToast } from '@/core/composables/useToast'

import { getApiErrorMessage, getApiFieldErrors } from '@/core/utils/apiError'

import { getApiAssetUrl } from '@/api/config'
import { useAuthStore } from '@/modules/auth/stores/AuthStore'

import {
  FULL_NAME_MAX_LENGTH,
  PICTURE_ACCEPTED_TYPES,
  PICTURE_MAX_BYTES,
} from '@/modules/setting/types/constants'
import type { SettingFormData } from '@/modules/setting/types/setting'

const authStore = useAuthStore()
const { addToast } = useToast()

const formData = ref<SettingFormData>({ fullName: '' })
const fullNameError = ref('')
const isSubmitting = ref(false)

const user = computed(() => authStore.session?.user ?? null)
const organizationName = computed(() => authStore.session?.organization?.name ?? '-')
const roleName = computed(() => user.value?.role?.name ?? '-')

/** Profile picture */
const pictureInput = ref<HTMLInputElement | null>(null)
const pictureError = ref('')
const isPictureBusy = ref(false)

const pictureSrc = computed(() => {
  if (user.value?.pictureUrl) return getApiAssetUrl(user.value.pictureUrl)
  const name = user.value?.fullName || user.value?.username || ''
  return 'https://ui-avatars.com/api/?size=128&name=' + encodeURIComponent(name)
})

const openPicturePicker = () => {
  pictureInput.value?.click()
}

const validatePicture = (picture: File): string => {
  if (!PICTURE_ACCEPTED_TYPES.includes(picture.type)) {
    return 'Picture must be a JPEG, PNG, or WebP image'
  }

  if (picture.size > PICTURE_MAX_BYTES) {
    return 'Picture must not exceed 5 MB'
  }

  return ''
}

const handlePictureChange = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const picture = input.files?.[0]

  /** reset input */
  input.value = ''

  if (!picture || isPictureBusy.value) {
    return
  }

  pictureError.value = validatePicture(picture)
  if (pictureError.value) {
    return
  }

  isPictureBusy.value = true

  try {
    await authStore.updatePicture(picture)
    addToast('Profile picture updated.', 'success', 5000)
  } catch (error) {
    console.error('Failed to update profile picture:', error)

    pictureError.value = getApiFieldErrors(error).picture ?? ''

    addToast(
      getApiErrorMessage(error, 'Failed to update profile picture. Please try again.'),
      'danger',
      5000,
    )
  } finally {
    isPictureBusy.value = false
  }
}

const handleRemovePicture = async () => {
  if (isPictureBusy.value) return

  pictureError.value = ''
  isPictureBusy.value = true

  try {
    await authStore.removePicture()

    addToast('Profile picture removed.', 'success', 5000)
  } catch (error) {
    console.error('Failed to remove profile picture:', error)

    addToast(
      getApiErrorMessage(error, 'Failed to remove profile picture. Please try again.'),
      'danger',
      5000,
    )
  } finally {
    isPictureBusy.value = false
  }
}

const savedFullName = computed(() => user.value?.fullName ?? '')
const hasChanges = computed(() => formData.value.fullName.trim() !== savedFullName.value)

watch(
  savedFullName,
  (fullName) => {
    formData.value.fullName = fullName
  },
  { immediate: true },
)

/** Notes :
 * Picture is handled separately
 */
const handleSubmit = async () => {
  if (isSubmitting.value || !hasChanges.value) return

  const fullName = formData.value.fullName.trim()
  if (fullName.length > FULL_NAME_MAX_LENGTH) {
    fullNameError.value = `Full name must be at most ${FULL_NAME_MAX_LENGTH} characters`
    return
  }
  fullNameError.value = ''

  isSubmitting.value = true
  try {
    await authStore.updateProfile({ fullName: fullName === '' ? null : fullName })

    addToast('Profile updated.', 'success', 5000)
  } catch (error) {
    console.error('Failed to update profile:', error)
    fullNameError.value = getApiFieldErrors(error).fullName ?? ''

    addToast(
      getApiErrorMessage(error, 'Failed to update profile. Please try again.'),
      'danger',
      5000,
    )
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="dashboard-content">
    <PageHeader title="Settings" description="Manage your account and application preferences" />

    <!-- Section : User Profile -->
    <section>
      <form @submit.prevent="handleSubmit">
        <Card class-name="p-2">
          <template #body>
            <!-- Header -->
            <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div class="flex items-center gap-2">
                <div class="bg-primary/10 p-1.5 rounded">
                  <BaseIcon name="user" :size="16" class="text-primary" />
                </div>
                <div>
                  <p class="font-semibold text-sm">Profile Settings</p>
                  <p class="text-xs text-gray-400 font-light">Update your personal information</p>
                </div>
              </div>
              <BaseButton
                label="Change Password"
                icon="lock"
                :icon-size="{
                  width: 20,
                  height: 20,
                }"
                color="outline-danger"
                size="sm"
                icon-position="start"
                class-name="gap-1"
                as-link
                :to="`/settings/change-password`"
              />
            </div>

            <!-- Profile picture -->
            <div class="flex flex-wrap items-center gap-4 pb-6">
              <img
                :src="pictureSrc"
                :alt="user?.fullName || user?.username || 'Profile picture'"
                class="w-20 h-20 rounded-full object-cover border border-gray-200"
              />
              <div class="flex flex-col gap-2">
                <div class="flex flex-wrap gap-2">
                  <BaseButton
                    :label="isPictureBusy ? 'Please wait...' : 'Change Picture'"
                    icon="edit"
                    :icon-size="{ width: 16, height: 16 }"
                    color="outline-primary"
                    size="sm"
                    icon-position="start"
                    class-name="gap-1"
                    :attributes="{ disabled: isPictureBusy }"
                    @click="openPicturePicker"
                  />
                  <BaseButton
                    v-if="user?.pictureUrl"
                    label="Remove"
                    icon="trash"
                    :icon-size="{ width: 16, height: 16 }"
                    color="outline-danger"
                    size="sm"
                    icon-position="start"
                    class-name="gap-1"
                    :attributes="{ disabled: isPictureBusy }"
                    @click="handleRemovePicture"
                  />
                </div>
                <p v-if="pictureError" class="text-[11px] text-destructive">{{ pictureError }}</p>
                <p v-else class="text-[11px] text-gray-400">JPEG, PNG, or WebP, at most 5 MB.</p>
                <input
                  ref="pictureInput"
                  type="file"
                  class="hidden"
                  :accept="PICTURE_ACCEPTED_TYPES.join(',')"
                  aria-label="Profile picture"
                  @change="handlePictureChange"
                />
              </div>
            </div>

            <!-- Editable -->
            <div class="grid grid-cols-1 gap-4 pb-6">
              <LabeledInput
                v-model="formData.fullName"
                label="Full Name"
                type="text"
                wrapper-class="w-full"
                input-class="w-full"
                :error="fullNameError"
                :input-attributes="{
                  id: 'profile-full-name',
                  placeholder: 'Full Name',
                  autocomplete: 'name',
                  maxlength: FULL_NAME_MAX_LENGTH,
                }"
              />
            </div>

            <!-- Read only : managed by an administrator -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pb-2">
              <LabeledInput
                :model-value="user?.username ?? ''"
                label="Username"
                type="text"
                wrapper-class="w-full"
                input-class="w-full"
                :input-attributes="{ id: 'profile-username', disabled: true }"
              />
              <LabeledInput
                :model-value="user?.email ?? ''"
                label="Email"
                type="email"
                wrapper-class="w-full"
                input-class="w-full"
                :input-attributes="{ id: 'profile-email', disabled: true }"
              />
              <LabeledInput
                :model-value="organizationName"
                label="Institution / Organization"
                type="text"
                wrapper-class="w-full"
                input-class="w-full"
                :input-attributes="{ id: 'profile-organization', disabled: true }"
              />
              <LabeledInput
                :model-value="roleName"
                label="Role"
                type="text"
                wrapper-class="w-full"
                input-class="w-full"
                :input-attributes="{ id: 'profile-role', disabled: true }"
              />
            </div>
          </template>
          <template #footer>
            <div class="flex justify-end pt-2">
              <BaseButton
                type="submit"
                :label="isSubmitting ? 'Saving...' : 'Save Changes'"
                icon="save"
                color="primary"
                icon-position="start"
                class-name="gap-2"
                :attributes="{ disabled: isSubmitting || !hasChanges }"
              />
            </div>
          </template>
        </Card>
      </form>
    </section>
  </div>
</template>
