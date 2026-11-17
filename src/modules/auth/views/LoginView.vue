<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { getApiErrorMessage } from '@/core/utils/apiError'

import BaseButton from '@/core/components/atoms/BaseButton.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import PasswordInput from '@/core/components/molecules/form/PasswordInput.vue'
import { validateForm, validators } from '@/core/utils/validators'

import { useAuthStore } from '@/modules/auth/stores/AuthStore'
import type { LoginFormData } from '@/modules/auth/types/auth'
import { getSafeRedirect } from '@/modules/auth/utils/redirect'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const formData = ref<LoginFormData>({
  login: '',
  password: '',
})
const errors = ref<Partial<Record<keyof LoginFormData, string>>>({})
const errorMessage = ref('')
const isSubmitting = ref(false)

const handleSubmit = async () => {
  if (isSubmitting.value) return

  errorMessage.value = ''
  const result = validateForm(formData.value, {
    login: [validators.required('Username or email is required')],
    password: [validators.required('Password is required')],
  })
  errors.value = result.errors
  if (!result.isValid) return

  isSubmitting.value = true
  try {
    await authStore.login(formData.value)

    const redirect = getSafeRedirect(route.query.redirect)
    if (authStore.canChooseOrganization || !authStore.hasOrganization) {
      await router.push({ name: 'select-organization', query: { redirect: redirect } })
    } else {
      await router.push(redirect)
    }
  } catch (error) {
    console.error('Login failed:', error)
    errorMessage.value = getApiErrorMessage(error, 'Login failed. Please try again.')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <form class="flex flex-col gap-5" @submit.prevent="handleSubmit">
    <div class="flex flex-col gap-1">
      <h2 class="text-xl font-semibold">Log in</h2>
      <p class="text-sm text-muted-foreground">Enter your account details to continue</p>
    </div>

    <p v-if="errorMessage" class="text-sm text-destructive" role="alert">{{ errorMessage }}</p>

    <LabeledInput
      v-model="formData.login"
      label="Username or Email"
      :input-attributes="{
        id: 'login',
        placeholder: 'Username or email',
        autocomplete: 'username',
      }"
      input-class="w-full"
      :error="errors.login"
    />

    <div class="flex flex-col gap-2">
      <div class="flex justify-between items-center">
        <label for="password" class="text-sm font-medium text-gray-700">Password</label>
        <router-link :to="{ name: 'forgot-password' }" class="text-sm text-primary hover:underline">
          Forgot password?
        </router-link>
      </div>
      <PasswordInput
        v-model="formData.password"
        :attributes="{ id: 'password', placeholder: 'Password', autocomplete: 'current-password' }"
        input-class="w-full"
        :error="errors.password"
      />
    </div>

    <BaseButton
      type="submit"
      color="primary"
      class-name="w-full"
      :label="isSubmitting ? 'Logging in...' : 'Log in'"
      :attributes="{ disabled: isSubmitting }"
    />
  </form>
</template>
