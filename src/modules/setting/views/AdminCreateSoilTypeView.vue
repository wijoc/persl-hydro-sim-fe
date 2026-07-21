<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import AdminSettingNavigation from '../organism/AdminSettingNavigation.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import type { SoilTypeFormData } from '../types/basin-data'

const formData = ref<SoilTypeFormData>({
  name: '',
  group: '',
})

const handleSubmit = async () => {
  console.log('Sending payload to API:', formData)
  // await api.patch('/settings', payload)
}
</script>

<template>
  <div class="dashboard-content">
    <AdminSettingNavigation />

    <PageHeader title="Create Soil Type" description="Create new soil type" />

    <!-- Section : Form -->
    <section>
      <form @submit.prevent="handleSubmit">
        <Card class-name="p-2">
          <template #body>
            <div class="flex flex-col gap-3 pb-2">
              <LabeledInput
                :model-value="String(formData.name)"
                label="Name"
                type="text"
                wrapper-class="form-field"
                input-class="w-full"
                :input-attributes="{
                  id: `soil-type-name`,
                  placeholder: 'e.g. Sand',
                }"
                @update:model-value="formData.name = $event"
              />

              <LabeledInput
                :model-value="String(formData.group)"
                label="Group"
                type="text"
                wrapper-class="form-field"
                input-class="w-full"
                :input-attributes="{
                  id: `soil-type-group`,
                  placeholder: 'e.g. A',
                }"
                @update:model-value="formData.group = $event"
              />
            </div>
          </template>
          <template #footer>
            <div class="flex justify-end pt-2">
              <BaseButton
                icon="plus"
                color="primary"
                class-name="gap-1"
                label="Create Soil Type"
                type="submit"
              />
            </div>
          </template>
        </Card>
      </form>
    </section>
  </div>
</template>
