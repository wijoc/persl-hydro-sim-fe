<script setup lang="ts">
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'

interface RoleOption {
  label: string
  value: string
}

const roleOption: RoleOption[] = [
  {
    label: 'Administrator',
    value: 'administrator',
  },
  {
    label: 'User',
    value: 'user',
  },
]
</script>

<template>
  <div class="dashboard-content">
    <PageHeader title="Settings" description="Manage your account and application preferences" />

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
            />
            <LabeledInput
              label="Email"
              type="text"
              wrapper-class="grid-cols-1 w-full"
              input-class="w-full"
            />
            <LabeledInput
              label="Institution / Organization"
              type="text"
              wrapper-class="grid-cols-1 w-full"
              input-class="w-full"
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
  </div>
</template>
