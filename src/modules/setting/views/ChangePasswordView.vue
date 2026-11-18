<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import SettingNavigation from '@/modules/setting/organism/SettingNavigation.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import PasswordInput from '@/core/components/molecules/form/PasswordInput.vue'
import { useToast } from '@/core/composables/useToast'
import { getApiErrorMessage, getApiFieldErrors } from '@/core/utils/apiError'
import { fetchChangePassword } from '@/modules/auth/types/api'
import { validateNewPassword } from '@/modules/auth/utils/authValidation'
import type {
  ChangePasswordFormData,
  ChangePasswordFormErrors,
} from '@/modules/setting/types/change-password'

const { addToast } = useToast()

const createEmptyForm = (): ChangePasswordFormData => {
  return {
    currentPassword: '',
    newPassword: '',
    newPasswordConfirmation: '',
  }
}

const formData = ref<ChangePasswordFormData>(createEmptyForm())
const errors = ref<ChangePasswordFormErrors>({})
const isSubmitting = ref(false)

const validateChangePasswordForm = (): ChangePasswordFormErrors => {
  const formErrors: ChangePasswordFormErrors = validateNewPassword(
    formData.value.newPassword,
    formData.value.newPasswordConfirmation,
  )

  if (!formData.value.currentPassword) {
    formErrors.currentPassword = 'Current password is required'
  } else if (formData.value.newPassword === formData.value.currentPassword) {
    formErrors.newPassword = 'New password must be different from the current password'
  }

  return formErrors
}

const handleSubmit = async () => {
  if (isSubmitting.value) return

  errors.value = validateChangePasswordForm()
  if (Object.keys(errors.value).length > 0) return

  isSubmitting.value = true
  try {
    await fetchChangePassword({
      currentPassword: formData.value.currentPassword,
      newPassword: formData.value.newPassword,
      newPasswordConfirmation: formData.value.newPasswordConfirmation,
    })

    formData.value = createEmptyForm()

    addToast('Password updated. Other devices have been logged out.', 'success', 5000)
  } catch (error) {
    console.error('Failed to change password:', error)

    const fieldErrors = getApiFieldErrors(error)

    errors.value = {
      currentPassword: fieldErrors.currentPassword,
      newPassword: fieldErrors.newPassword,
      newPasswordConfirmation: fieldErrors.newPasswordConfirmation,
    }

    addToast(
      getApiErrorMessage(error, 'Failed to change password. Please try again.'),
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
    <SettingNavigation />

    <PageHeader title="Change Password" description="Change your account password" />

    <!-- Section : Form -->
    <section>
      <form @submit.prevent="handleSubmit">
        <Card class-name="p-2">
          <template #body>
            <div class="flex flex-col gap-3 pb-2">
              <div class="flex flex-col gap-2 w-full">
                <label for="current-password" class="text-sm font-medium text-gray-700">
                  Current Password
                </label>
                <PasswordInput
                  v-model="formData.currentPassword"
                  :error="errors.currentPassword"
                  :attributes="{
                    id: 'current-password',
                    placeholder: 'Current Password',
                    autocomplete: 'current-password',
                  }"
                  wrapper-class="w-full"
                  input-class="w-full"
                />
              </div>

              <div class="flex flex-col gap-2 w-full">
                <label for="new-password" class="text-sm font-medium text-gray-700"
                  >New Password</label
                >
                <PasswordInput
                  v-model="formData.newPassword"
                  :error="errors.newPassword"
                  :attributes="{
                    id: 'new-password',
                    placeholder: 'New Password',
                    autocomplete: 'new-password',
                  }"
                  wrapper-class="w-full"
                  input-class="w-full"
                />
              </div>

              <div class="flex flex-col gap-2 w-full">
                <label for="new-password-confirmation" class="text-sm font-medium text-gray-700">
                  New Password Confirmation
                </label>
                <PasswordInput
                  v-model="formData.newPasswordConfirmation"
                  :error="errors.newPasswordConfirmation"
                  :attributes="{
                    id: 'new-password-confirmation',
                    placeholder: 'New Password Confirmation',
                    autocomplete: 'new-password',
                  }"
                  wrapper-class="w-full"
                  input-class="w-full"
                />
              </div>
            </div>
          </template>
          <template #footer>
            <div class="flex justify-end pt-2">
              <BaseButton
                icon="save"
                color="primary"
                class-name="gap-1"
                :label="isSubmitting ? 'Updating...' : 'Update Password'"
                :attributes="{ disabled: isSubmitting }"
                type="submit"
              />
            </div>
          </template>
        </Card>
      </form>
    </section>
  </div>
</template>
