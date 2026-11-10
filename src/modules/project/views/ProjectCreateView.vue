<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { isAxiosError } from 'axios'

import { useToast } from '@/core/composables/useToast'
import { validateValue, validators } from '@/core/utils/validators'
import type { SelectOption } from '@/core/types/api_common'

import BaseSearchSelect from '@/core/components/atoms/BaseSearchSelect.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledCheckbox from '@/core/components/molecules/form/LabeledCheckbox.vue'

import { useBasinStore } from '@/modules/basin/stores/BasinStore'
import StepperIcon from '@/core/components/molecules/navigation/StepperIcon.vue'

import { useProjectStore } from '@/modules/project/stores/ProjectStore'
import {
  fetchCreateProject,
  fetchProject,
  type ProjectCreateRequest,
} from '@/modules/project/types/api'
import ProjectNavigation from '@/modules/project/components/organism/ProjectNavigation.vue'
import ProjectFormResolution from '@/modules/project/components/organism/ProjectFormResolution.vue'
import ProjectFormMethod from '@/modules/project/components/organism/ProjectFormMethod.vue'
import ProjectFormParameters from '@/modules/project/components/organism/ProjectFormParameters.vue'
import {
  getFieldElementId,
  getInvalidFieldsMessage,
  scrollToFirstInvalidField,
  validateProjectGeneral,
  validateProjectParameters,
  type ProjectFormErrors,
} from '@/modules/project/utils/projectValidation'

interface ProjectStep {
  id: string | number
  icon: string
  text: string
  size?: number
  active?: boolean
  completed?: boolean
}

const stepperList = ref<ProjectStep[]>([
  {
    id: 1,
    icon: 'location',
    text: 'Select Basin',
    size: 32,
    active: true,
  },
  {
    id: 2,
    icon: 'calendar',
    text: 'Resolution',
    size: 32,
    active: false,
  },
  {
    id: 3,
    icon: 'pulse',
    text: 'Method to Use',
    size: 32,
    active: false,
  },
  {
    id: 4,
    icon: 'gear',
    text: 'Set Parameters',
    size: 32,
    active: false,
  },
  {
    id: 5,
    icon: 'database',
    text: 'Select Dataset',
    size: 32,
    active: false,
  },
])

const currentStep = ref(1)
const router = useRouter()
const route = useRoute()
const basinStore = useBasinStore()
const projectStore = useProjectStore()

const routeParentId = computed(() => (route.params.id ? String(route.params.id) : undefined))
const isParentLocked = computed(() => Boolean(routeParentId.value))

const formData = ref<ProjectCreateRequest>({
  name: '',
  isScenario: Boolean(routeParentId.value),
  parentProject: routeParentId.value,
  basin: '',
  resolution: 'biweekly',
  methods: ['fj-mock'],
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
  initialSoilMoisture: 0,
  initialGroundwaterStorage: 0,
  cParameter: 0,
  dataset: undefined,
})

const basinOptions = ref<SelectOption<string>[]>([])
const projectOptions = ref<SelectOption<string | number>[]>([])

onMounted(async () => {
  basinOptions.value = await basinStore.getBasinOptions()
  projectOptions.value = await projectStore.getProjectOptions()

  if (routeParentId.value) {
    const parentId = routeParentId.value
    formData.value.isScenario = true
    formData.value.parentProject = parentId

    const parentExists = projectOptions.value.some((p) => String(p.value) === parentId)
    if (!parentExists) {
      try {
        const parentData = await fetchProject(parentId)
        if (parentData) {
          projectOptions.value.push({
            value: parentData.uid,
            label: parentData.name,
          })
          if (parentData.basin?.uid && !formData.value.basin) {
            formData.value.basin = parentData.basin.uid
          }
        }
      } catch (error) {
        console.error('Failed to fetch parent project details:', error)
      }
    } else {
      try {
        const parentData = await fetchProject(parentId)
        if (parentData?.basin?.uid && !formData.value.basin) {
          formData.value.basin = parentData.basin.uid
        }
      } catch {
        // ignore
      }
    }
  }
})

watch(
  () => route.params.id,
  (newId) => {
    if (newId) {
      formData.value.isScenario = true
      formData.value.parentProject = String(newId)
    }
  },
)

const datasetOptions = [
  { value: 1, label: 'Historical Data 1990-2020' },
  { value: 2, label: 'Climate Projection RCP4.5' },
]

const { addToast } = useToast()

/** Errors returned by the API (422), keyed by field */
const serverErrors = ref<ProjectFormErrors>({})
/** Steps the user tried to leave or submit; their errors are shown from then on */
const checkedSteps = ref<number[]>([])

const getStepErrors = (step: number): ProjectFormErrors => {
  if (step === 1) {
    return validateProjectGeneral(formData.value)
  }

  if (step === 4) {
    const errors = validateProjectParameters(formData.value, formData.value.methods)
    if (formData.value.methods.includes('nreca')) {
      const cParameterError = validateValue(formData.value.cParameter, [
        validators.required('cParameter is required'),
        validators.numeric(),
        validators.maxDecimals(4),
      ])
      if (cParameterError) {
        errors.cParameter = cParameterError
      }
    }
    return errors
  }

  /** Resolution and method always hold a value, dataset is optional */
  return {}
}

/** What each input shows: the client-side error first, otherwise the API error */
const errors = computed((): ProjectFormErrors => {
  let result: ProjectFormErrors = { ...serverErrors.value }
  for (const step of checkedSteps.value) {
    result = { ...result, ...getStepErrors(step) }
  }
  return result
})

/** Start showing the errors of a step. Returns true when the step is valid */
const checkStep = (step: number): boolean => {
  if (!checkedSteps.value.includes(step)) {
    checkedSteps.value.push(step)
  }
  return Object.keys(getStepErrors(step)).length === 0
}

/** Clear the API error of a field once the user edits it */
const clearServerError = (key: string) => {
  if (!serverErrors.value[key]) return
  const remaining = { ...serverErrors.value }
  delete remaining[key]
  serverErrors.value = remaining
}

const updateStepperState = () => {
  stepperList.value.forEach((step) => {
    step.active = step.id === currentStep.value
    step.completed = (step.id as number) < currentStep.value
  })
}

/** Name the invalid fields of a step and scroll to the first one */
const showStepErrors = async (step: number) => {
  const stepErrors = getStepErrors(step)
  addToast(getInvalidFieldsMessage(stepErrors), 'danger')
  /** Wait for the step to render before looking for its inputs */
  await nextTick()
  scrollToFirstInvalidField(stepErrors)
}

const nextStep = () => {
  if (!checkStep(currentStep.value)) {
    showStepErrors(currentStep.value)
    return
  }

  if (currentStep.value < 5) {
    currentStep.value++
    updateStepperState()
  }
}

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
    updateStepperState()
  }
}

const isNextDisabled = computed(() => {
  if (currentStep.value === 1 && formData.value.isScenario && projectOptions.value.length === 0) {
    return true
  }
  return false
})

const isSubmitting = ref(false)

const submitForm = async () => {
  if (isSubmitting.value) return

  /** Go back to the first step that still has errors */
  for (const step of [1, 2, 3, 4, 5]) {
    if (!checkStep(step)) {
      currentStep.value = step
      updateStepperState()
      showStepErrors(step)
      return
    }
  }

  try {
    isSubmitting.value = true
    serverErrors.value = {}
    await fetchCreateProject(formData.value)
    if (formData.value.isScenario && formData.value.parentProject) {
      router.push(`/projects/${formData.value.parentProject}`)
    } else {
      router.push('/projects')
    }
  } catch (error) {
    console.error('Failed to create project:', error)

    /** 422: { message, errors: { runoffCoefficient: ['Input should be ...'] } } */
    const responseData = isAxiosError(error) ? error.response?.data : undefined
    const apiErrors: Record<string, string[]> = responseData?.errors || {}

    const fieldErrors: ProjectFormErrors = {}
    for (const [key, messages] of Object.entries(apiErrors)) {
      fieldErrors[key] = messages[0] || 'Invalid value'
    }
    serverErrors.value = fieldErrors

    addToast(responseData?.message || 'Failed to create project. Please try again.', 'danger', 5000)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="dashboard-content">
    <ProjectNavigation />

    <PageHeader
      title="Create New Simulation Project"
      description="Follow the form steps to add a new simulation project"
      page-title-class="gap-1"
    />

    <!-- Section : Stepper Navigation -->
    <section id="">
      <Card class-name="">
        <template #body>
          <div class="flex justify-between items-start pl-2 pr-4">
            <template v-for="(stepper, index) in stepperList" :key="stepper.id">
              <StepperIcon v-bind="stepper" :divider="false" />
              <StepperIcon v-if="index !== stepperList.length - 1" :divider="true" />
            </template>
          </div>
        </template>
      </Card>
    </section>

    <!-- Section : Form -->
    <form class="project-create-form" @submit.prevent="submitForm">
      <Card class-name="p-2 rounded">
        <template #header>
          <div v-if="currentStep === 1">
            <h3 class="text-lg font-semibold text-gray-900">Step 1: General Information</h3>
            <p class="text-sm text-gray-500">Provide basic details for the project.</p>
          </div>
          <div v-if="currentStep === 2">
            <h3 class="text-lg font-semibold text-gray-900">Step 2: Simulation Resolution</h3>
            <p class="text-sm text-gray-500">Choose the temporal resolution for simulation</p>
          </div>
          <div v-if="currentStep === 3">
            <h3 class="text-lg font-semibold text-gray-900">Step 3: Method Selection</h3>
            <p class="text-sm text-gray-500">Select the hydrological model to use</p>
          </div>
          <div v-if="currentStep === 4">
            <h3 class="text-lg font-semibold text-gray-900">Step 4: Set Parameters</h3>
            <p class="text-sm text-gray-500">Configure the hydrological parameters</p>
          </div>
          <div v-if="currentStep === 5">
            <h3 class="text-lg font-semibold text-gray-900">Step 5: Select Dataset</h3>
            <p class="text-sm text-gray-500">Select the input meteorological data</p>
          </div>
        </template>
        <template #body>
          <!-- Step 1: General Info -->
          <div v-if="currentStep === 1" class="flex flex-col gap-5">
            <LabeledInput
              label="Project Name"
              wrapper-class="w-full"
              input-class="w-full"
              :input-attributes="{ id: getFieldElementId('name') }"
              v-model="formData.name"
              :error="errors.name"
              required
              @update:model-value="clearServerError('name')"
            />

            <LabeledCheckbox
              label-wrapper-class="ml-3"
              label="Is Scenario Project"
              description="Check this if the project is a scenario based on an existing master project."
              v-model="formData.isScenario"
              :disabled="isParentLocked"
            />

            <div
              v-if="formData.isScenario"
              :id="getFieldElementId('parentProject')"
              class="flex flex-col gap-2"
            >
              <label class="text-sm font-medium text-gray-700">Parent Project</label>
              <BaseSearchSelect
                v-model="formData.parentProject"
                :options="projectOptions"
                placeholder="Select Parent Project"
                :disabled="isParentLocked"
                :class-name="`w-full ${projectOptions.length === 0 ? 'invalid' : ''}`"
              />
              <span v-if="projectOptions.length === 0" class="text-xs text-destructive"
                >No Project Data available! Please create project first!</span
              >
              <span v-else-if="errors.parentProject" class="text-[11px] text-destructive">
                {{ errors.parentProject }}
              </span>
            </div>

            <div v-else :id="getFieldElementId('basin')" class="flex flex-col gap-2">
              <label class="text-sm font-medium text-gray-700">Basin</label>
              <BaseSearchSelect
                v-model="formData.basin"
                :options="basinOptions"
                placeholder="Select Basin"
                :class-name="`w-full ${errors.basin ? 'invalid' : ''}`"
              />
              <span v-if="errors.basin" class="text-[11px] text-destructive">
                {{ errors.basin }}
              </span>
            </div>
          </div>

          <!-- Step 2: Simulation Resolution -->
          <div v-if="currentStep === 2">
            <ProjectFormResolution v-model="formData.resolution" />
          </div>

          <!-- Step 3: Simulation Method -->
          <div v-if="currentStep === 3">
            <ProjectFormMethod v-model="formData.methods" />
          </div>

          <!-- Step 4: Set Parameters -->
          <div v-if="currentStep === 4" class="flex flex-col gap-6 pt-2">
            <ProjectFormParameters
              v-model="formData"
              :methods="formData.methods"
              :errors="errors"
              @field-input="clearServerError"
            />

            <!-- Parameter for NRECA method -->
            <div v-if="formData.methods.includes('nreca')">
              <h4 class="font-semibold mb-3">NRECA Extra Parameters :</h4>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <LabeledInput
                  type="number"
                  label="cParameter"
                  v-model.number="formData.cParameter"
                  hint="c constant value to calculate NOMINAL"
                  input-class="w-full"
                  :error="errors.cParameter"
                  :input-attributes="{
                    id: getFieldElementId('cParameter'),
                    placeholder: 'e.g. 1.0',
                    step: '0.0001',
                  }"
                  @update:model-value="clearServerError('cParameter')"
                />
              </div>
            </div>
          </div>

          <!-- Step 5: Select Dataset -->
          <div v-if="currentStep === 5" class="flex flex-col gap-5">
            <div class="flex flex-col gap-2">
              <label class="text-sm font-medium text-gray-700"
                >Dataset <span class="text-destructive ml-0.5">*</span></label
              >
              <BaseSearchSelect
                v-model="formData.dataset"
                :options="datasetOptions"
                placeholder="Search dataset..."
                :class-name="'w-full'"
              />
            </div>
          </div>

          <!-- Navigation Footer -->
          <div class="flex justify-between items-center mt-8 pt-4 border-t border-gray-100">
            <div class="w-24">
              <BaseButton
                v-if="currentStep > 1"
                type="button"
                color="secondary"
                @click="prevStep"
                label="Back"
                class-name="w-full bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
              />
            </div>

            <div class="w-24">
              <BaseButton
                v-if="currentStep < 5"
                type="button"
                color="primary"
                @click="nextStep"
                label="Next"
                class-name="w-full"
                :disabled="isNextDisabled"
              />
              <BaseButton
                v-else
                type="submit"
                color="primary"
                :label="isSubmitting ? 'Saving...' : 'Submit'"
                :disabled="isSubmitting"
                class-name="w-full"
              />
            </div>
          </div>
        </template>
      </Card>
    </form>
  </div>
</template>
