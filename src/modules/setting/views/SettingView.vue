<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import type { SettingFormData, settingPayload } from '@/modules/setting/types/setting'

const formData = ref<SettingFormData>({
  profile: {
    fullName: '',
    email: '',
    institution: '',
  },
  basinDefaultValues: {
    infiltrationCoefficient: 0,
    runoffCoefficient: 0,
    soilMoistureCapacity: 0,
    baseflowFactor: 0,
    exposedSurfaceFactor: 0,
  },
  projectDefaultValues: {
    isScenarioProject: 'true',
    projectResolution: 'biweekly',
    projectMethod: 'fj-mock',
    initialSoilMoisture: 0,
    initialGroundwaterStorage: 0,
  },
  datasetDefaultValues: {
    inputResolution: 'daily',
    etSource: 'manual',
    normalizationMode: 'manual',
  },
})

// Mock original data from backend
const originalData: SettingFormData = {
  profile: { fullName: '', email: '', institution: '' },
  basinDefaultValues: {
    infiltrationCoefficient: 0,
    runoffCoefficient: 0,
    soilMoistureCapacity: 0,
    baseflowFactor: 0,
    exposedSurfaceFactor: 0,
  },
  projectDefaultValues: {
    isScenarioProject: 'true',
    projectResolution: 'biweekly',
    projectMethod: 'fj-mock',
    initialSoilMoisture: 0,
    initialGroundwaterStorage: 0,
  },
  datasetDefaultValues: {
    inputResolution: 'daily',
    etSource: 'manual',
    normalizationMode: 'manual',
  },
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

  /** Compare Basin defautl */
  /** Compare Project default */
  /** Compare Dataset default */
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

      <!-- Section : Basin Default Value Settings -->
      <section>
        <Card class-name="p-2">
          <template #body>
            <!-- Header -->
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-2">
                <div class="bg-category-1/10 p-1.5 rounded">
                  <BaseIcon name="layer" :size="16" class="text-category-1" />
                </div>
                <div>
                  <p class="font-semibold text-sm">Basin Default Value Settings</p>
                  <p class="text-xs text-gray-400 font-light">
                    Set default values for input fields in basin creation form
                  </p>
                </div>
              </div>
            </div>

            <!-- Form -->
            <div class="grid grid-cols-2 gap-4">
              <LabeledInput
                label="Infiltration Coefficient"
                type="number"
                :input-attributes="{
                  step: 0.01,
                  min: 0,
                }"
                wrapper-class="grid-cols-1 w-full"
                input-class="w-full"
                v-model="formData.basinDefaultValues.infiltrationCoefficient"
              />
              <LabeledInput
                label="Runoff Coefficient"
                type="number"
                :input-attributes="{
                  step: 0.01,
                  min: 0,
                }"
                wrapper-class="grid-cols-1 w-full"
                input-class="w-full"
                v-model="formData.basinDefaultValues.runoffCoefficient"
              />
              <LabeledInput
                label="Soil Moisture Capacity (mm)"
                type="number"
                :input-attributes="{
                  step: 0.01,
                  min: 0,
                }"
                wrapper-class="grid-cols-1 w-full"
                input-class="w-full"
                v-model="formData.basinDefaultValues.soilMoistureCapacity"
              />
              <LabeledInput
                label="Baseflow Factor"
                type="number"
                :input-attributes="{
                  step: 0.01,
                  min: 0,
                }"
                wrapper-class="grid-cols-1 w-full"
                input-class="w-full"
                v-model="formData.basinDefaultValues.baseflowFactor"
              />
              <LabeledInput
                label="Exposed Surface Factor"
                type="number"
                :input-attributes="{
                  step: 0.01,
                  min: 0,
                }"
                wrapper-class="grid-cols-1 w-full"
                input-class="w-full"
                v-model="formData.basinDefaultValues.exposedSurfaceFactor"
              />
            </div>
          </template>
        </Card>
      </section>

      <!-- Section : Project Default Value Settings -->
      <section>
        <Card class-name="p-2">
          <template #body>
            <!-- Header -->
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-2">
                <div class="bg-category-3/10 p-1.5 rounded">
                  <BaseIcon name="folder" :size="16" class="text-category-3" />
                </div>
                <div>
                  <p class="font-semibold text-sm">Project Default Value Settings</p>
                  <p class="text-xs text-gray-400 font-light">
                    Set default values for input fields in project creation form
                  </p>
                </div>
              </div>
            </div>

            <!-- Form -->
            <div class="grid grid-cols-2 gap-4 mb-4">
              <LabeledSelect
                label="Is Scenario Project"
                :options="[
                  {
                    value: 'true',
                    label: 'True',
                  },
                  {
                    value: 'false',
                    label: 'False',
                  },
                ]"
                wrapper-class="grid-cols-1 w-full"
                input-class="w-full"
                v-model="formData.projectDefaultValues.isScenarioProject"
              />
              <LabeledSelect
                label="Project's Resolution"
                :options="[
                  {
                    value: 'biweekly',
                    label: 'Biweekly',
                  },
                  {
                    value: 'monthly',
                    label: 'Monthly',
                  },
                ]"
                wrapper-class="grid-cols-1 w-full"
                input-class="w-full"
                v-model="formData.projectDefaultValues.projectResolution"
              />
              <LabeledSelect
                label="Project's Method"
                :options="[
                  {
                    value: 'fj-mock',
                    label: 'FJ Mock',
                  },
                  {
                    value: 'nreca',
                    label: 'NRECA',
                  },
                  {
                    value: 'all',
                    label: 'Both',
                  },
                ]"
                wrapper-class="grid-cols-1 w-full"
                input-class="w-full"
                v-model="formData.projectDefaultValues.projectMethod"
              />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <LabeledInput
                label="Initial Soil Moisture (mm)"
                type="number"
                :input-attributes="{
                  step: 0.01,
                  min: 0,
                }"
                wrapper-class="grid-cols-1 w-full"
                input-class="w-full"
                v-model="formData.projectDefaultValues.initialSoilMoisture"
              />
              <LabeledInput
                label="Initial Groundwater Storage"
                type="number"
                :input-attributes="{
                  step: 0.01,
                  min: 0,
                }"
                wrapper-class="grid-cols-1 w-full"
                input-class="w-full"
                v-model="formData.projectDefaultValues.initialGroundwaterStorage"
              />
            </div>
          </template>
        </Card>
      </section>

      <!-- Section : Dataset Default Value Settings -->
      <section>
        <Card class-name="p-2">
          <template #body>
            <!-- Header -->
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-2">
                <div class="bg-category-7/10 p-1.5 rounded">
                  <BaseIcon name="folder" :size="16" class="text-category-7" />
                </div>
                <div>
                  <p class="font-semibold text-sm">Dataset Default Value Settings</p>
                  <p class="text-xs text-gray-400 font-light">
                    Set default values for input fields in Dataset creation form
                  </p>
                </div>
              </div>
            </div>

            <!-- Form -->
            <div class="grid grid-cols-2 gap-4 mb-4">
              <LabeledSelect
                label="Input Resolution"
                :options="[
                  {
                    value: 'biweekly',
                    label: 'Biweekly',
                  },
                  {
                    value: 'monthly',
                    label: 'Monthly',
                  },
                ]"
                wrapper-class="grid-cols-1 w-full"
                input-class="w-full"
                v-model="formData.datasetDefaultValues.inputResolution"
              />
              <LabeledSelect
                label="ET Source"
                :options="[
                  {
                    value: 'manual',
                    label: 'Manual',
                  },
                  {
                    value: 'penman-mod',
                    label: 'Penman Mod',
                  },
                ]"
                wrapper-class="grid-cols-1 w-full"
                input-class="w-full"
                v-model="formData.datasetDefaultValues.etSource"
              />
              <LabeledSelect
                label="Normalization Mode"
                :options="[
                  {
                    value: 'manual',
                    label: 'Manual',
                  },
                  {
                    value: 'automatic',
                    label: 'Automatic',
                  },
                ]"
                wrapper-class="grid-cols-1 w-full"
                input-class="w-full"
                v-model="formData.datasetDefaultValues.normalizationMode"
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
