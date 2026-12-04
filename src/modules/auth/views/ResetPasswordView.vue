<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import PasswordInput from '@/core/components/molecules/form/PasswordInput.vue'
import { useToast } from '@/core/composables/useToast'
import { getApiErrorMessage, getApiFieldErrors } from '@/core/utils/apiError'
import { fetchResetPassword } from '@/modules/auth/types/api'
import type { ResetPasswordFormData } from '@/modules/auth/types/auth'
import { validateNewPassword } from '@/modules/auth/utils/authValidation'
import type { NewPasswordErrors } from '@/modules/auth/utils/authValidation'

const route = useRoute()
const router = useRouter()
const { addToast } = useToast()

/** Token from the link in the reset email, example : /reset-password?token=abc */
const token = computed(() => {
  const value = route.query.token
  return typeof value === 'string' ? value : ''
})

const formData = ref<ResetPasswordFormData>({
  newPassword: '',
  newPasswordConfirmation: '',
})
const errors = ref<NewPasswordErrors>({})
const errorMessage = ref('')
const isSubmitting = ref(false)

const handleSubmit = async () => {
  if (isSubmitting.value) return

  errorMessage.value = ''
  errors.value = validateNewPassword(
    formData.value.newPassword,
    formData.value.newPasswordConfirmation,
  )
  if (Object.keys(errors.value).length > 0) return

  isSubmitting.value = true
  try {
    await fetchResetPassword({
      token: token.value,
      newPassword: formData.value.newPassword,
    })
    addToast('Your password has been reset. Please log in.', 'success', 5000)
    await router.push({ name: 'login' })
  } catch (error) {
    console.error('Reset password failed:', error)
    const fieldErrors = getApiFieldErrors(error)
    errors.value = { newPassword: fieldErrors.newPassword }
    errorMessage.value = getApiErrorMessage(
      error,
      'Failed to reset the password. The link may have expired.',
    )
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <div class="flex flex-col gap-1">
      <h2 class="text-xl font-semibold">Reset Password</h2>
      <p class="text-sm text-muted-foreground">Choose a new password for your account</p>
    </div>

    <p v-if="!token" class="text-sm text-destructive" role="alert">
      This reset link is invalid. Please request a new one.
    </p>

    <form v-else class="flex flex-col gap-4" @submit.prevent="handleSubmit">
      <p v-if="errorMessage" class="text-sm text-destructive" role="alert">{{ errorMessage }}</p>

      <div class="flex flex-col gap-2">
        <label for="new-password" class="text-sm font-medium text-gray-700">New Password</label>
        <PasswordInput
          v-model="formData.newPassword"
          :attributes="{ id: 'new-password', placeholder: 'New password', autocomplete: 'new-password' }"
          input-class="w-full"
          :error="errors.newPassword"
        />
      </div>

      <div class="flex flex-col gap-2">
        <label for="new-password-confirmation" class="text-sm font-medium text-gray-700">
          New Password Confirmation
        </label>
        <PasswordInput
          v-model="formData.newPasswordConfirmation"
          :attributes="{
            id: 'new-password-confirmation',
            placeholder: 'New password confirmation',
            autocomplete: 'new-password',
          }"
          input-class="w-full"
          :error="errors.newPasswordConfirmation"
        />
      </div>

      <BaseButton
        type="submit"
        color="primary"
        class-name="w-full"
        :label="isSubmitting ? 'Saving...' : 'Reset Password'"
        :attributes="{ disabled: isSubmitting }"
      />
    </form>

    <router-link
      :to="{ name: token ? 'login' : 'forgot-password' }"
      class="text-sm text-center text-primary hover:underline"
    >
      {{ token ? 'Back to login' : 'Request a new link' }}
    </router-link>
  </div>
</template>
