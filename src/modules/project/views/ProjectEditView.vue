<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { isAxiosError } from 'axios'

import { useToast } from '@/core/composables/useToast'
import type { SelectOption } from '@/core/types/api_common'
import type { Methods, OutputResolution } from '@/core/types/constant'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import BaseSearchSelect from '@/core/components/atoms/BaseSearchSelect.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'

import { fetchDatasets } from '@/modules/dataset/types/api'
import { useProjectStore } from '@/modules/project/stores/ProjectStore'
import {
  fetchProject,
  fetchUpdateProject,
  type ProjectUpdateRequest,
} from '@/modules/project/types/api'
import { mapToProjectParameters } from '@/modules/project/types/mapper'
import type { ProjectParameters } from '@/modules/project/types/project'
import { PROJECT_STATUS_OPTIONS, isProjectEditable } from '@/modules/project/types/constants'
import { validateValue } from '@/core/utils/validators'
import {
  getFieldElementId,
  getInvalidFieldsMessage,
  scrollToFirstInvalidField,
  projectNameRules,
  validateProjectParameters,
  type ProjectFormErrors,
} from '@/modules/project/utils/projectValidation'
import ProjectNavigation from '@/modules/project/components/organism/ProjectNavigation.vue'
import ProjectFormResolution from '@/modules/project/components/organism/ProjectFormResolution.vue'
import ProjectFormMethod from '@/modules/project/components/organism/ProjectFormMethod.vue'
import ProjectFormParameters from '@/modules/project/components/organism/ProjectFormParameters.vue'

const route = useRoute()
const router = useRouter()
const { addToast } = useToast()
const projectStore = useProjectStore()

const projectId = String(route.params.id || '')
const isFetching = ref(true)
/** If loading fails, hide the form so an empty form can't overwrite the project on save */
const loadError = ref(false)
const isSubmitting = ref(false)

/** Ready, running, completed and archived projects are locked: the form is shown read-only,
 * also when the page is opened straight from the URL */
const projectStatus = ref<string>('')
const isLocked = computed(() => !isProjectEditable(projectStatus.value))
const statusLabel = computed(() => {
  const option = PROJECT_STATUS_OPTIONS.find((item) => item.value === projectStatus.value)
  return option?.label || projectStatus.value
})

/** Shown read-only: the basin and parent of a project can't be changed here */
const isScenario = ref(false)
const basinName = ref('')
const parentProjectName = ref('')

const name = ref('')
const resolution = ref<OutputResolution>('biweekly')
const methods = ref<Methods[]>(['fj-mock'])
const parameters = ref<ProjectParameters>(mapToProjectParameters(null))
const datasetId = ref<string | null>(null)
const datasetOptions = ref<SelectOption<string>[]>([])

/** Errors returned by the API (422), keyed by field */
const serverErrors = ref<Record<string, string>>({})
/** Only show errors after the first submit, so the form doesn't start red */
const showErrors = ref(false)

/** Option label with the year period, e.g. "Historical (2010 - 2019)".
 * Dates come as YYYY-MM-DD, or "-" when missing */
const getDatasetLabel = (name: string, start: string, end: string): string => {
  const startYear = start.slice(0, 4)
  const endYear = end.slice(0, 4)
  if (startYear === '-' || endYear === '-') return name
  if (startYear === endYear) return `${name} (${startYear})`
  return `${name} (${startYear} - ${endYear})`
}

/** Only normalized datasets of the project's basin can be used for a simulation */
const loadDatasetOptions = async (basinUid: string) => {
  try {
    const [datasets] = await fetchDatasets({
      page: 1,
      limit: 100,
      basin: basinUid,
      status: 'normalized',
    })
    datasetOptions.value = datasets.map((dataset) => ({
      value: dataset.uid,
      label: getDatasetLabel(dataset.name, dataset.dateRange.start, dataset.dateRange.end),
    }))
  } catch (error) {
    console.error('Failed to load datasets:', error)
    datasetOptions.value = []
  }
}

const loadProject = async () => {
  try {
    isFetching.value = true
    loadError.value = false
    const project = await fetchProject(projectId)

    projectStatus.value = project.status
    isScenario.value = project.isScenario
    basinName.value = project.basin?.name || '-'
    parentProjectName.value = project.parentProject?.name || '-'

    name.value = project.name || ''
    resolution.value = project.resolution
    methods.value = project.methods?.length ? [...project.methods] : ['fj-mock']
    parameters.value = mapToProjectParameters(project.parameters)
    datasetId.value = project.dataset?.uid || null

    if (project.basin?.uid) {
      await loadDatasetOptions(project.basin.uid)
    }
  } catch (error) {
    console.error('Failed to load project:', error)
    loadError.value = true
    addToast('Failed to load project details. Please try again.', 'danger', 5000)
  } finally {
    isFetching.value = false
  }
}

onMounted(() => {
  loadProject()
})

/** Client-side errors, only after the first submit so the form doesn't start red */
const clientErrors = computed((): ProjectFormErrors => {
  if (!showErrors.value) return {}

  const errors = validateProjectParameters(parameters.value, methods.value)
  const nameError = validateValue(name.value, projectNameRules)
  if (nameError) {
    errors.name = nameError
  }
  return errors
})

/** What each input shows: the client-side error first, otherwise the API error */
const errors = computed((): ProjectFormErrors => ({ ...serverErrors.value, ...clientErrors.value }))

/** Clear the API error of a field once the user edits it */
const clearServerError = (key: string) => {
  if (!serverErrors.value[key]) return
  const remaining = { ...serverErrors.value }
  delete remaining[key]
  serverErrors.value = remaining
}

const buildRequest = (): ProjectUpdateRequest => {
  const request: ProjectUpdateRequest = {
    name: name.value.trim(),
    isScenario: isScenario.value,
    resolution: resolution.value,
    methods: methods.value,
    infiltrationCoefficient: parameters.value.infiltrationCoefficient,
    runoffCoefficient: parameters.value.runoffCoefficient,
    baseflowFactor: parameters.value.baseflowFactor,
    exposedSurfaceFactor: parameters.value.exposedSurfaceFactor,
    soilMoistureCapacity: parameters.value.soilMoistureCapacity,
    initialSoilMoisture: parameters.value.initialSoilMoisture,
    initialGroundwaterStorage: parameters.value.initialGroundwaterStorage,
    soilHeatFluxDensity: parameters.value.soilHeatFluxDensity,
    shortcutConstant: parameters.value.shortcutConstant,
    correctionFactor: parameters.value.correctionFactor,
    aerodynamicRoughnessMultiplier: parameters.value.aerodynamicRoughnessMultiplier,
    staticBuoyancyConstant: parameters.value.staticBuoyancyConstant,
    windSensitivityScalingFactor: parameters.value.windSensitivityScalingFactor,
    angstromRegressionConstant: parameters.value.angstromRegressionConstant,
    albedo: parameters.value.albedo,
  }

  /** Dataset is optional, only sent when one is picked */
  if (datasetId.value) {
    request.datasetId = datasetId.value
  }

  return request
}

const submitForm = async () => {
  if (isSubmitting.value || isLocked.value) return

  showErrors.value = true
  if (Object.keys(clientErrors.value).length > 0) {
    addToast(getInvalidFieldsMessage(clientErrors.value), 'danger')
    scrollToFirstInvalidField(clientErrors.value)
    return
  }

  try {
    isSubmitting.value = true
    serverErrors.value = {}
    const updatedProject = await fetchUpdateProject(projectId, buildRequest())

    /** The cached detail and options still hold the old values */
    projectStore.setCurrentProject(null)
    projectStore.invalidateCache()

    addToast(`Project "${updatedProject?.name || name.value}" updated successfully.`, 'success')
    router.push(`/projects/${projectId}`)
  } catch (error) {
    console.error('Failed to update project:', error)

    /** 422: { message, errors: { runoffCoefficient: ['Input should be ...'] } } */
    const responseData = isAxiosError(error) ? error.response?.data : undefined
    const errors: Record<string, string[]> = responseData?.errors || {}

    const fieldErrors: Record<string, string> = {}
    for (const [key, messages] of Object.entries(errors)) {
      fieldErrors[key] = messages[0] || 'Invalid value'
    }
    serverErrors.value = fieldErrors

    addToast(responseData?.message || 'Failed to update project. Please try again.', 'danger', 5000)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="dashboard-content">
    <ProjectNavigation :target-url="`/projects/${projectId}`" text="Back to Project" />
    <PageHeader
      title="Edit Project"
      description="Update the project settings, parameters and dataset"
      page-title-class="gap-1"
    />

    <div v-if="isFetching" class="p-8 text-center text-gray-500">Loading project details...</div>

    <div v-else-if="loadError" class="flex flex-col items-center gap-3 p-8 text-center">
      <p class="text-destructive">Could not load this project, so it can't be edited right now.</p>
      <div class="flex gap-2">
        <BaseButton label="Back to Projects" color="muted" :as-link="true" :to="'/projects'" />
        <BaseButton label="Try Again" color="primary" @click="loadProject" />
      </div>
    </div>

    <form v-else class="flex flex-col gap-4" @submit.prevent="submitForm">
      <div
        v-if="isLocked"
        class="bg-warning/10 border border-warning/40 rounded-md p-4 text-sm text-gray-700"
      >
        This project is <span class="font-semibold">{{ statusLabel }}</span
        >, so it can't be edited. Only draft, waiting dataset and failed projects can be changed.
      </div>

      <!-- A disabled fieldset disables every native input inside it -->
      <fieldset :disabled="isLocked" class="flex flex-col gap-4 min-w-0">
        <Card class-name="p-2 rounded">
          <template #header>
            <h3 class="text-lg font-semibold text-gray-900">General Information</h3>
            <p class="text-sm text-gray-500">Basic details of the project.</p>
          </template>
          <template #body>
            <div class="flex flex-col gap-5">
              <LabeledInput
                label="Project Name"
                wrapper-class="w-full"
                input-class="w-full"
                :input-attributes="{ id: getFieldElementId('name') }"
                v-model="name"
                :error="errors.name"
                required
                @update:model-value="clearServerError('name')"
              />

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div class="flex flex-col gap-1">
                  <span class="font-medium text-gray-700">Type</span>
                  <span class="text-gray-600">{{
                    isScenario ? 'Scenario Project' : 'Master Project'
                  }}</span>
                </div>
                <div class="flex flex-col gap-1">
                  <span class="font-medium text-gray-700">
                    {{ isScenario ? 'Parent Project' : 'Basin' }}
                  </span>
                  <span class="text-gray-600">{{
                    isScenario ? parentProjectName : basinName
                  }}</span>
                </div>
              </div>
            </div>
          </template>
        </Card>

        <Card class-name="p-2 rounded">
          <template #header>
            <h3 class="text-lg font-semibold text-gray-900">Simulation Resolution</h3>
            <p class="text-sm text-gray-500">Choose the temporal resolution for simulation</p>
          </template>
          <template #body>
            <ProjectFormResolution v-model="resolution" :disabled="isLocked" />
          </template>
        </Card>

        <Card class-name="p-2 rounded">
          <template #header>
            <h3 class="text-lg font-semibold text-gray-900">Method Selection</h3>
            <p class="text-sm text-gray-500">Select the hydrological model to use</p>
          </template>
          <template #body>
            <ProjectFormMethod v-model="methods" :disabled="isLocked" />
          </template>
        </Card>

        <Card class-name="p-2 rounded">
          <template #header>
            <h3 class="text-lg font-semibold text-gray-900">Parameters</h3>
            <p class="text-sm text-gray-500">Configure the hydrological parameters</p>
          </template>
          <template #body>
            <ProjectFormParameters
              v-model="parameters"
              :methods="methods"
              :errors="errors"
              @field-input="clearServerError"
            />
          </template>
        </Card>

        <Card class-name="p-2 rounded">
          <template #header>
            <h3 class="text-lg font-semibold text-gray-900">Dataset</h3>
            <p class="text-sm text-gray-500">Optional input meteorological data of the basin</p>
          </template>
          <template #body>
            <div class="flex flex-col gap-2">
              <label class="text-sm font-medium text-gray-700">Dataset</label>
              <BaseSearchSelect
                v-model="datasetId"
                :options="datasetOptions"
                placeholder="Search dataset..."
                class-name="w-full"
                :disabled="isLocked"
              />
              <span v-if="errors.datasetId" class="text-[11px] text-destructive">
                {{ errors.datasetId }}
              </span>
            </div>
          </template>
        </Card>
      </fieldset>

      <div class="flex justify-end gap-2">
        <BaseButton
          :label="isLocked ? 'Back' : 'Cancel'"
          color="muted"
          :as-link="true"
          :to="`/projects/${projectId}`"
          :attributes="{ id: 'btn-cancel-project' }"
        />
        <BaseButton
          v-if="!isLocked"
          type="submit"
          color="primary"
          icon="edit"
          icon-position="start"
          :label="isSubmitting ? 'Saving...' : 'Save Changes'"
          :disabled="isSubmitting"
          :attributes="{ id: 'btn-submit-project' }"
        />
      </div>
    </form>
  </div>
</template>
