<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import SettingNavigation from '@/modules/setting/organism/SettingNavigation.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import PasswordInput from '@/core/components/molecules/form/PasswordInput.vue'
import type { ChangePasswordFormData } from '@/modules/setting/types/change-password'

const formData = ref<ChangePasswordFormData>({
  currentPassword: '',
  newPassword: '',
  newPasswordConfirmation: '',
})

const handleSubmit = async () => {
  console.log('Sending payload to API:', formData)
  // await api.patch('/settings', payload)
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
                <label class="text-sm font-medium text-gray-700">Current Password </label>
                <PasswordInput
                  v-model="formData.currentPassword"
                  :attributes="{
                    id: 'current-password',
                    placeholder: 'Current Password',
                  }"
                  wrapper-class="w-full"
                  input-class="w-full"
                />
              </div>

              <div class="flex flex-col gap-2 w-full">
                <label class="text-sm font-medium text-gray-700">New Password </label>
                <PasswordInput
                  v-model="formData.newPassword"
                  :attributes="{
                    id: 'new-password',
                    placeholder: 'New Password',
                  }"
                  wrapper-class="w-full"
                  input-class="w-full"
                />
              </div>

              <div class="flex flex-col gap-2 w-full">
                <label class="text-sm font-medium text-gray-700">New Password Confirmation</label>
                <PasswordInput
                  v-model="formData.newPasswordConfirmation"
                  :attributes="{
                    id: 'new-password-confirmation',
                    placeholder: 'New Password Confirmation',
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
                label="Update Password"
                type="submit"
              />
            </div>
          </template>
        </Card>
      </form>
    </section>
  </div>
</template>
