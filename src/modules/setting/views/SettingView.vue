<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import type { SettingFormData, settingPayload } from '@/modules/setting/types/setting'

const formData = ref<SettingFormData>({
  profile: {
    fullName: '',
    email: '',
    institution: '',
  },
})

// Mock original data from backend
const originalData: SettingFormData = {
  profile: { fullName: '', email: '', institution: '' },
}

const preparePayload = () => {
  const payload: settingPayload = {}

  /** Compare Profile */
  if (formData.value.profile.fullName !== originalData.profile.fullName)
    payload.fullName = formData.value.profile.fullName
  if (formData.value.profile.email !== originalData.profile.email)
    payload.email = formData.value.profile.email
  if (formData.value.profile.institution !== originalData.profile.institution)
    payload.institution = formData.value.profile.institution
  return payload
}

const handleSubmit = async () => {
  const payload: settingPayload = preparePayload()
  console.log('Sending partial payload to API:', payload)
  // await api.patch('/settings', payload)
}
</script>

<template>
  <div class="dashboard-content">
    <PageHeader title="Settings" description="Manage your account and application preferences" />

    <form @submit.prevent="handleSubmit">
      <!-- Section : User Profile -->
      <section>
        <Card class-name="p-2">
          <template #body>
            <!-- Header -->
            <div class="flex items-center justify-between mb-4">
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

            <!-- Form -->
            <div class="grid grid-cols-3 gap-4">
              <LabeledInput
                label="Full Name"
                type="text"
                wrapper-class="grid-cols-1 w-full"
                input-class="w-full"
                v-model="formData.profile.fullName"
              />
              <LabeledInput
                label="Email"
                type="text"
                wrapper-class="grid-cols-1 w-full"
                input-class="w-full"
                v-model="formData.profile.email"
              />
              <LabeledInput
                label="Institution / Organization"
                type="text"
                wrapper-class="grid-cols-1 w-full"
                input-class="w-full"
                v-model="formData.profile.institution"
              />
            </div>
          </template>
        </Card>
      </section>

      <!-- Section : Submit Action -->
      <div class="flex justify-end gap-2">
        <BaseButton
          type="submit"
          label="Save Changes"
          icon="save"
          color="primary"
          icon-position="start"
          class-name="gap-2"
        />
      </div>
    </form>
  </div>
</template>
