<script setup lang="ts">
import { ref } from 'vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import { getApiErrorMessage } from '@/core/utils/apiError'
import { validateForm, validators } from '@/core/utils/validators'
import { fetchForgotPassword } from '@/modules/auth/types/api'
import type { ForgotPasswordFormData } from '@/modules/auth/types/auth'

const formData = ref<ForgotPasswordFormData>({
  email: '',
})
const errors = ref<Partial<Record<keyof ForgotPasswordFormData, string>>>({})
const errorMessage = ref('')
const isSubmitting = ref(false)
const isSent = ref(false)

const handleSubmit = async () => {
  if (isSubmitting.value) return

  errorMessage.value = ''
  const result = validateForm(formData.value, {
    email: [validators.required('Email is required'), validators.email()],
  })
  errors.value = result.errors
  if (!result.isValid) return

  isSubmitting.value = true
  try {
    await fetchForgotPassword(formData.value.email.trim())
    isSent.value = true
  } catch (error) {
    console.error('Forgot password failed:', error)
    errorMessage.value = getApiErrorMessage(
      error,
      'Failed to send the reset link. Please try again.',
    )
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <div class="flex flex-col gap-1">
      <h2 class="text-xl font-semibold">Forgot Password</h2>
      <p class="text-sm text-muted-foreground">
        Enter your account email and we will send you a link to reset your password
      </p>
    </div>

    <p v-if="isSent" class="text-sm text-success" role="status">
      If an account exists for {{ formData.email }}, a reset link has been sent. Please check your
      inbox.
    </p>

    <form v-else class="flex flex-col gap-5" @submit.prevent="handleSubmit">
      <p v-if="errorMessage" class="text-sm text-destructive" role="alert">{{ errorMessage }}</p>

      <LabeledInput
        v-model="formData.email"
        type="email"
        label="Email"
        :input-attributes="{ id: 'email', placeholder: 'name@example.com', autocomplete: 'email' }"
        input-class="w-full"
        :error="errors.email"
      />

      <BaseButton
        type="submit"
        color="primary"
        class-name="w-full"
        :label="isSubmitting ? 'Sending...' : 'Send Reset Link'"
        :attributes="{ disabled: isSubmitting }"
      />
    </form>

    <router-link :to="{ name: 'login' }" class="text-sm text-center text-primary hover:underline">
      Back to login
    </router-link>
  </div>
</template>
