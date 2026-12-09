<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import BaseButton from '@/core/components/atoms/BaseButton.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import { useToast } from '@/core/composables/useToast'
import { getApiErrorMessage } from '@/core/utils/apiError'

import { useAuthStore } from '@/modules/auth/stores/AuthStore'
import { useOrganizationStore } from '@/modules/organization/stores/OrganizationStore'

interface Props {
  /** The page creates organization data (basin, dataset, project) */
  required?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  required: false,
})

const { addToast } = useToast()
const authStore = useAuthStore()
const organizationStore = useOrganizationStore()

/**
 * New data belongs to one organization, and the backend takes it from the active organization.
 * So a superadmin picks the organization every time they open a create page.
 * The router switches them back when they leave the page.
 */
const mustSelectOrganization = computed(() => {
  if (!props.required || !authStore.isSuperadmin) {
    return false
  }
  return authStore.organizationBeforeCreate === null
})

const organizationUid = ref('')
const isSubmitting = ref(false)

/** Load the options when the picker shows, the session isn't loaded yet when the app starts */
watch(
  mustSelectOrganization,
  (isShown) => {
    if (!isShown) return

    organizationUid.value = authStore.session?.organization?.uid || ''
    organizationStore.getOrganizationOptions()
  },
  { immediate: true },
)

/** Switches the session to that organization, the page is then shown inside it */
const handleContinue = async () => {
  if (isSubmitting.value || !organizationUid.value) return

  isSubmitting.value = true
  try {
    await authStore.selectOrganizationForCreate(organizationUid.value)
  } catch (error) {
    console.error('Failed to switch organization:', error)
    addToast(
      getApiErrorMessage(error, 'Failed to select organization. Please try again.'),
      'danger',
      5000,
    )
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div v-if="mustSelectOrganization" class="dashboard-content">
    <PageHeader
      title="Select Organization"
      description="New data belongs to one organization. Choose the organization to create it in."
    />

    <Card>
      <template #body>
        <form class="flex flex-col gap-4" @submit.prevent="handleContinue">
          <LabeledSelect
            v-model="organizationUid"
            label="Organization"
            :options="organizationStore.options"
            option-default="Select Organization"
            :disabled="organizationStore.isLoadingOptions"
            :input-attributes="{ id: 'active-organization' }"
            required
          />
          <p class="text-sm text-gray-500">
            After you leave this page, you go back to the organization you were in.
          </p>
          <div>
            <BaseButton
              type="submit"
              color="primary"
              :label="isSubmitting ? 'Please wait...' : 'Continue'"
              :attributes="{ disabled: isSubmitting || !organizationUid }"
            />
          </div>
        </form>
      </template>
    </Card>
  </div>
  <slot v-else />
</template>
