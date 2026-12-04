<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { getApiErrorMessage } from '@/core/utils/apiError'

import BaseButton from '@/core/components/atoms/BaseButton.vue'
import LabeledRadio from '@/core/components/molecules/form/LabeledRadio.vue'

import { useAuthStore } from '@/modules/auth/stores/AuthStore'
import { getSafeRedirect } from '@/modules/auth/utils/redirect'

/** Radio value for "all organizations", the API expects null for it */
const ALL_ORGANIZATIONS = 'all'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const organizations = computed(() => authStore.session?.organizations || [])

/** Start with the active organization selected */
const getInitialSelection = (): string => {
  const activeOrganization = authStore.session?.organization
  if (activeOrganization) return activeOrganization.uid
  if (authStore.isSuperadmin) return ALL_ORGANIZATIONS
  if (organizations.value.length > 0) return organizations.value[0]!.uid
  return ''
}

const selectedOrganization = ref<string>(getInitialSelection())
const errorMessage = ref('')
const isSubmitting = ref(false)

const hasChoices = computed(() => organizations.value.length > 0 || authStore.isSuperadmin)

const handleSubmit = async () => {
  if (isSubmitting.value || !selectedOrganization.value) return

  errorMessage.value = ''
  isSubmitting.value = true
  try {
    let organizationUid: string | null = selectedOrganization.value
    if (organizationUid === ALL_ORGANIZATIONS) {
      organizationUid = null
    }

    await authStore.switchOrganization(organizationUid)
    await router.push(getSafeRedirect(route.query.redirect))
  } catch (error) {
    console.error('Failed to select organization:', error)
    errorMessage.value = getApiErrorMessage(
      error,
      'Failed to select organization. Please try again.',
    )
  } finally {
    isSubmitting.value = false
  }
}

const handleLogout = async () => {
  await authStore.logout()
  await router.push({ name: 'login' })
}
</script>

<template>
  <form class="flex flex-col gap-4" @submit.prevent="handleSubmit">
    <div class="flex flex-col gap-1">
      <h2 class="text-xl font-semibold">Select Organization</h2>
      <p class="text-sm text-muted-foreground">Choose the organization you want to work in</p>
    </div>

    <p v-if="errorMessage" class="text-sm text-destructive" role="alert">{{ errorMessage }}</p>

    <div v-if="hasChoices" class="flex flex-col gap-3">
      <LabeledRadio
        v-if="authStore.isSuperadmin"
        v-model="selectedOrganization"
        :value="ALL_ORGANIZATIONS"
        name="organization"
        id="organization-all"
        label="All Organizations"
        description="View data of every organization (superadmin)"
        wrapper-class="border rounded p-3"
      />
      <LabeledRadio
        v-for="organization in organizations"
        :key="organization.uid"
        v-model="selectedOrganization"
        :value="organization.uid"
        name="organization"
        :id="`organization-${organization.uid}`"
        :label="organization.name"
        :description="organization.role ? organization.role.name : ''"
        wrapper-class="border rounded p-3"
      />
    </div>

    <p v-else class="text-sm text-muted-foreground">
      Your account is not a member of any organization yet. Please contact your administrator.
    </p>

    <BaseButton
      v-if="hasChoices"
      type="submit"
      color="primary"
      class-name="w-full"
      :label="isSubmitting ? 'Please wait...' : 'Continue'"
      :attributes="{ disabled: isSubmitting || !selectedOrganization }"
    />
    <BaseButton
      type="button"
      color="outline-secondary"
      class-name="w-full"
      label="Log out"
      @click="handleLogout"
    />
  </form>
</template>
