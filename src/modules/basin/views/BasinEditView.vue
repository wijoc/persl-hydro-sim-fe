<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import {
  fetchBasin,
  fetchUpdateBasin,
  type BasinCreateRequest,
  type BasinLandUsageRequest,
  type BasinSoilTypeRequest,
} from '@/modules/basin/types/api'
import type { LandUsage, SoilType } from '@/modules/basin/types/basin'
import { useBasinStore } from '@/modules/basin/stores/BasinStore'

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

import { useToast } from '@/core/composables/useToast'
import { validateBasinForm } from '@/modules/basin/utils/basinValidation'

const route = useRoute()
const router = useRouter()
const basinStore = useBasinStore()
const { addToast } = useToast()

const basinId = String(route.params.id || '')
const isFetching = ref(true)
/** If loading fails, hide the form so an empty form can't overwrite the basin on save */
const loadError = ref(false)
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

/** The form selects soil types and land uses by uid, which the detail response includes */
const toSoilTypeRequests = (soilTypes: SoilType[]): BasinSoilTypeRequest[] => {
  const requests: BasinSoilTypeRequest[] = []
  for (const soilType of soilTypes) {
    requests.push({
      uid: soilType.uid || '',
      percentage: soilType.percentage,
    })
  }
  return requests
}

const toLandUsageRequests = (landUsages: LandUsage[]): BasinLandUsageRequest[] => {
  const requests: BasinLandUsageRequest[] = []
  for (const landUsage of landUsages) {
    requests.push({
      uid: landUsage.uid || '',
      percentage: landUsage.percentage,
    })
  }
  return requests
}

const loadBasin = async () => {
  if (!basinId) return
  try {
    isFetching.value = true
    loadError.value = false
    const data = await fetchBasin(basinId)

    if (data) {
      form.name = data.name || ''
      form.description = data.description || ''
      form.country = data.country || ''
      form.region = data.region || ''
      form.riverName = data.riverName || ''
      form.riverLength = String(data.riverLength ?? '')
      form.centerLatitude = String(data.centerCoordinate?.centerLatitude ?? '')
      form.centerLongitude = String(data.centerCoordinate?.centerLongitude ?? '')
      form.area = data.area || 0
      form.avgElevation = data.avgElevation || 0
      form.slopePercentage = data.slopePercentage || 0
      form.polygons = data.polygons || []
      form.soilTypes = toSoilTypeRequests(data.soilTypes || [])
      form.landUsages = toLandUsageRequests(data.landUsages || [])
      if (data.parameters) {
        Object.assign(form.baseParameters, data.parameters)
      }
      form.status = data.status || 'active'
    }
  } catch (error) {
    console.error('Failed to load basin data:', error)
    loadError.value = true
    addToast('Failed to load basin details. Please try again.', 'danger', 5000)
  } finally {
    isFetching.value = false
  }
}

onMounted(() => {
  loadBasin()
})

const updateForm = (updated: BasinCreateRequest) => {
  Object.assign(form, updated)
}

/** Errors after the first submit flag,
 * then update while the user fixes them */
const hasTriedSubmit = ref(false)

const validate = (): boolean => {
  Object.keys(formErrors).forEach((key) => delete formErrors[key])
  Object.assign(formErrors, validateBasinForm(form))
  return Object.keys(formErrors).length === 0
}

watch(
  form,
  () => {
    if (hasTriedSubmit.value) {
      validate()
    }
  },
  { deep: true },
)

const handleSubmit = async () => {
  hasTriedSubmit.value = true
  if (!validate()) {
    /** Each field shows its own error; the toast points to the first one */
    const firstError = Object.values(formErrors)[0]
    addToast(firstError || 'Please check the form.', 'danger', 5000)
    return
  }

  try {
    isLoading.value = true
    await fetchUpdateBasin(basinId, form)
    basinStore.invalidateCache(basinId)
    addToast(`Basin "${form.name}" updated successfully.`, 'success')
    router.push(`/basins/${basinId}`)
  } catch (error) {
    console.error('Failed to update basin:', error)
    addToast('Failed to update basin. Please try again.', 'danger', 5000)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="dashboard-content">
    <BasinNavigation />

    <PageHeader
      title="Edit Basin"
      description="Update hydrological basin configuration"
      page-title-class="gap-1"
    >
      <!-- Optional: icon accent box -->
      <template #icon>
        <div class="bg-accent text-primary rounded p-2 flex items-center justify-center">
          <BaseIcon name="location" :size="60" />
        </div>
      </template>
    </PageHeader>

    <div v-if="isFetching" class="p-8 text-center text-gray-500">Loading basin details...</div>

    <div v-else-if="loadError" class="flex flex-col items-center gap-3 p-8 text-center">
      <p class="text-destructive">Could not load this basin, so it can't be edited right now.</p>
      <div class="flex gap-2">
        <BaseButton label="Back to Basins" color="muted" :as-link="true" :to="'/basins'" />
        <BaseButton label="Try Again" color="primary" @click="loadBasin" />
      </div>
    </div>

    <!-- Basin Edit Form -->
    <form v-else @submit.prevent="handleSubmit" class="basin-form">
      <!-- General Information Section -->
      <section>
        <Card>
          <template #header>
            <h3>General Information</h3>
          </template>
          <template #body>
            <BasinFormGeneral :form="form" :errors="formErrors" @update:form="updateForm" />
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
            <BasinFormPolygons :form="form" :errors="formErrors" @update:form="updateForm" />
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
            <BasinFormSoilTypes :form="form" :errors="formErrors" @update:form="updateForm" />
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
            <BasinFormLandUsages :form="form" :errors="formErrors" @update:form="updateForm" />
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
            <BasinFormParameters :form="form" :errors="formErrors" @update:form="updateForm" />
          </template>
        </Card>
      </section>

      <!-- Form Actions -->
      <section class="form-actions">
        <BaseButton
          label="Cancel"
          color="muted"
          :as-link="true"
          :to="`/basins/${basinId}`"
          :attributes="{ id: 'btn-cancel-basin' }"
        />
        <BaseButton
          label="Save Changes"
          type="submit"
          icon="edit"
          color="primary"
          :disabled="isLoading"
          :attributes="{ id: 'btn-submit-basin' }"
        />
      </section>
    </form>
  </div>
</template>

<style scoped></style>
