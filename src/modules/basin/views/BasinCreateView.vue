<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

import { fetchCreateBasin, type BasinCreateRequest } from '@/modules/basin/types/api'
import type { BasinParameters } from '@/modules/basin/types/basin'

import BasinNavigation from '@/modules/basin/components/organisms/BasinNavigation.vue'
import BasinFormGeneral from '@/modules/basin/components/organisms/BasinFormGeneral.vue'
import BasinFormParameters from '@/modules/basin/components/organisms/BasinFormParameters.vue'
import BasinFormPolygons from '@/modules/basin/components/organisms/BasinFormPolygons.vue'
import BasinFormSoilTypes from '@/modules/basin/components/organisms/BasinFormSoilTypes.vue'
import BasinFormLandUsages from '@/modules/basin/components/organisms/BasinFormLandUsages.vue'

import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import Card from '@/core/components/molecules/display/Card.vue'

import { validateForm } from '@/core/utils/validators'
import { basinGeneralSchema, basinParametersSchema } from '@/modules/basin/utils/basinValidation'

const router = useRouter()
const isLoading = ref(false)
const formErrors = reactive<Record<string, string>>({})

const form = reactive<BasinCreateRequest>({
  name: '',
  description: '',
  country: '',
  region: '',
  riverName: '',
  riverLength: '',
  centerLatitude: '',
  centerLongitude: '',
  area: 0,
  avgElevation: 0,
  slopePercentage: 0,
  polygons: [],
  soilTypes: [],
  landUsages: [],
  baseParameters: {
    infiltrationCoefficient: 0,
    runoffCoefficient: 0,
    soilMoistureCapacity: 0,
    baseflowFactor: 0,
    exposedSurfaceFactor: 0,
    soilHeatFluxDensity: 0,
    shortcutConstant: 0,
    correctionFactor: 0,
    aerodynamicRoughnessMultiplier: 0,
    staticBuoyancyConstant: 0,
    windSensitivityScalingFactor: 0,
    angstromRegressionConstant: 0,
    albedo: 0,
  },
  status: 'active',
})

const updateForm = (updated: BasinCreateRequest) => {
  Object.assign(form, updated)
}

const validate = (): boolean => {
  Object.keys(formErrors).forEach((key) => delete formErrors[key])

  const generalValidation = validateForm(form, basinGeneralSchema)
  const paramsValidation = validateForm(form.baseParameters, basinParametersSchema)

  if (!generalValidation.isValid) {
    Object.assign(formErrors, generalValidation.errors)
  }
  if (!paramsValidation.isValid) {
    for (const [key, msg] of Object.entries(paramsValidation.errors)) {
      if (msg) {
        formErrors[`baseParameters.${key}`] = msg
      }
    }
  }

  return generalValidation.isValid && paramsValidation.isValid
}

const handleSubmit = async () => {
  if (!validate()) {
    console.warn('Form validation failed:', formErrors)
    return
  }

  try {
    isLoading.value = true
    const response = await fetchCreateBasin(form)
    // console.log('Basin created successfully:', response)
    router.push('/basin')
  } catch (error) {
    console.error('Failed to create basin:', error)
  } finally {
    isLoading.value = false
  }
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
    <form @submit.prevent="handleSubmit" class="basin-form">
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
          :disabled="isLoading"
          :attributes="{ id: 'btn-submit-basin' }"
        />
      </section>
    </form>
  </div>
</template>

<style scoped></style>
