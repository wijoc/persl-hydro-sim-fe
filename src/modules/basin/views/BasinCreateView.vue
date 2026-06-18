<script setup lang="ts">
import { reactive } from 'vue'
import type { BasinForm } from '@/modules/basin/types/basin'
import BasinNavigation from '@/modules/basin/components/organism/BasinNavigation.vue'
import BasinFormGeneral from '@/modules/basin/components/organism/BasinFormGeneral.vue'
import BasinFormParameters from '@/modules/basin/components/organism/BasinFormParameters.vue'
import BasinFormPolygons from '@/modules/basin/components/organism/BasinFormPolygons.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import BasinFormSoilTypes from '../components/organism/BasinFormSoilTypes.vue'
import BasinFormLandUsages from '../components/organism/BasinFormLandUsages.vue'

const form = reactive<BasinForm>({
  name: '',
  description: '',
  country: '',
  region: '',
  river: '',
  centerLatitude: '',
  centerLongitude: '',
  areaM2: '',
  avgElevation: '',
  slopePercent: '',
  polygons: [],
  soilTypes: [],
  landUsages: [],
  baseParameters: {
    infiltrationCoefficient: 0,
    runoffCoefficient: 0,
    soilMoistureCapacity: 0,
    baseflowFactor: 0,
    exposedSurfaceFactor: 0,
  },
  status: 'active',
})

const updateForm = (updated: BasinForm) => {
  Object.assign(form, updated)
}

const handleSubmit = () => {
  // TODO: implement form submission
  console.log('Basin form submitted:', JSON.parse(JSON.stringify(form)))
}
</script>

<template>
  <div class="dashboard-content">
    <BasinNavigation />

    <PageHeader
      title="Create Basin"
      description="Add a new hydrological basin to the system"
      page-title-class="gap-1"
    >
      <!-- Optional: icon accent box -->
      <template #icon>
        <div class="bg-accent text-primary rounded p-2 flex items-center justify-center">
          <BaseIcon name="location" :size="60" />
        </div>
      </template>
    </PageHeader>

    <!-- Basin Form -->
    <form @submit.prevent="handleSubmit" class="basin-create-form">
      <!-- General Information Section -->
      <section>
        <Card>
          <template #header>
            <h3>General Information</h3>
          </template>
          <template #body>
            <BasinFormGeneral :form="form" @update:form="updateForm" />
          </template>
        </Card>
      </section>

      <!-- Area Polygons Section -->
      <section>
        <Card>
          <template #header>
            <div class="flex items-center justify-between">
              <h3>Area Polygons <span class="text-destructive ml-0.5">*</span></h3>
              <span class="text-xs text-gray-400">Define the basin boundary coordinates</span>
            </div>
          </template>
          <template #body>
            <BasinFormPolygons :form="form" @update:form="updateForm" />
          </template>
        </Card>
      </section>

      <!-- Area Soil Types Section -->
      <section>
        <Card>
          <template #header>
            <div class="flex items-center justify-between">
              <h3>Area Soil Types <span class="text-destructive ml-0.5">*</span></h3>
              <span class="text-xs text-gray-400">Define the basin soil types</span>
            </div>
          </template>
          <template #body>
            <BasinFormSoilTypes :form="form" @update:form="updateForm" />
          </template>
        </Card>
      </section>

      <!-- Area Land Use Section -->
      <section>
        <Card>
          <template #header>
            <div class="flex items-center justify-between">
              <h3>Area Land Use <span class="text-destructive ml-0.5">*</span></h3>
              <span class="text-xs text-gray-400">Define the basin land usages</span>
            </div>
          </template>
          <template #body>
            <BasinFormLandUsages :form="form" @update:form="updateForm" />
          </template>
        </Card>
      </section>

      <!-- Base Parameters Section -->
      <section>
        <Card>
          <template #header>
            <div class="flex items-center justify-between">
              <h3>Basin Base Parameters <span class="text-destructive ml-0.5">*</span></h3>
              <span class="text-xs text-gray-400">Hydrological model coefficients</span>
            </div>
          </template>
          <template #body>
            <BasinFormParameters :form="form" @update:form="updateForm" />
          </template>
        </Card>
      </section>

      <!-- Form Actions -->
      <section class="form-actions">
        <BaseButton
          label="Cancel"
          color="muted"
          :as-link="true"
          :to="'/basin'"
          :attributes="{ id: 'btn-cancel-basin' }"
        />
        <BaseButton
          label="Create Basin"
          type="submit"
          icon="plus"
          color="primary"
          :attributes="{ id: 'btn-submit-basin' }"
        />
      </section>
    </form>
  </div>
</template>

<style scoped></style>
