<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useBasinStore } from '@/modules/basin/stores/BasinStore'
import { useProjectStore } from '@/modules/project/stores/ProjectStore'
import type { SelectOption } from '@/core/types/api_common'
import { fetchCreateProject, fetchProject, type ProjectCreateRequest } from '@/modules/project/types/api'
import ProjectNavigation from '@/modules/project/components/organism/ProjectNavigation.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import StepperIcon from '@/modules/basin/components/molecules/StepperIcon.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledCheckbox from '@/core/components/molecules/form/LabeledCheckbox.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseSearchSelect from '@/core/components/atoms/BaseSearchSelect.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'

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

const updateStepperState = () => {
  stepperList.value.forEach((step) => {
    step.active = step.id === currentStep.value
    step.completed = (step.id as number) < currentStep.value
  })
}

const nextStep = () => {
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

const submitForm = async () => {
  try {
    await fetchCreateProject(formData.value)
    if (formData.value.isScenario && formData.value.parentProject) {
      router.push(`/projects/${formData.value.parentProject}`)
    } else {
      router.push('/projects')
    }
  } catch (error) {
    console.error('Failed to create project:', error)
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
              v-model="formData.name"
              required
            />

            <LabeledCheckbox
              label-wrapper-class="ml-3"
              label="Is Scenario Project"
              description="Check this if the project is a scenario based on an existing master project."
              v-model="formData.isScenario"
              :disabled="isParentLocked"
            />

            <div v-if="formData.isScenario" class="flex flex-col gap-2">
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
            </div>

            <div v-else class="flex flex-col gap-2">
              <label class="text-sm font-medium text-gray-700">Basin</label>
              <BaseSearchSelect
                v-model="formData.basin"
                :options="basinOptions"
                placeholder="Select Basin"
                class-name="w-full"
              />
            </div>
          </div>

          <!-- Step 2: Simulation Resolution -->
          <div v-if="currentStep === 2" class="flex flex-col gap-5">
            <!-- Info Alert -->
            <div class="bg-blue-50 border border-blue-200 rounded-md p-4 flex gap-3">
              <BaseIcon name="report" class="text-blue-500 mt-0.5" :size="20" />
              <div>
                <h4 class="font-semibold text-blue-800 text-sm mb-1">Resolution Rules</h4>
                <ul class="list-disc list-inside text-xs text-blue-700 space-y-1">
                  <li>Simulation resolution controls output resolution</li>
                  <li>Biweekly projects accept daily or biweekly data</li>
                  <li>Monthly projects can aggregate daily or biweekly data automatically</li>
                  <li>Monthly → Biweekly conversion is NOT allowed due to data loss</li>
                </ul>
              </div>
            </div>

            <!-- Resolution Radio Cards -->
            <div class="flex flex-col gap-3">
              <div
                class="border rounded-md p-4 cursor-pointer transition-colors"
                :class="
                  formData.resolution === 'biweekly'
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-primary/50'
                "
                @click="formData.resolution = 'biweekly'"
              >
                <div class="font-semibold text-base mb-1">Biweekly Resolution</div>
                <div class="text-sm text-gray-600 mb-2">
                  Semi-monthly simulation for half-month timestep analysis
                </div>
                <div class="text-xs text-gray-400">
                  Accepts: Daily or biweekly data • Output: Biweekly discharge series
                </div>
              </div>

              <div
                class="border rounded-md p-4 cursor-pointer transition-colors"
                :class="
                  formData.resolution === 'monthly'
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-primary/50'
                "
                @click="formData.resolution = 'monthly'"
              >
                <div class="font-semibold text-base mb-1">Monthly Resolution</div>
                <div class="text-sm text-gray-600 mb-2">
                  Aggregated monthly simulation for long-term patterns
                </div>
                <div class="text-xs text-gray-400">
                  Accepts: Daily or monthly data • Output: Monthly discharge series
                </div>
              </div>
            </div>
          </div>

          <!-- Step 3: Simulation Method -->
          <div v-if="currentStep === 3" class="flex flex-col gap-5">
            <div class="flex flex-col gap-3">
              <div
                class="border rounded-md p-4 cursor-pointer transition-colors"
                :class="
                  formData.methods.length === 1 && formData.methods.includes('fj-mock')
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-primary/50'
                "
                @click="formData.methods = ['fj-mock']"
              >
                <div class="font-semibold text-base mb-1">FJ Mock</div>
                <div class="text-sm text-gray-600">
                  Standard FJ Mock rainfall-runoff simulation method.
                </div>
                <div class="flex gap-1 text-xs items-center">
                  Parameters :
                  <div class="flex justify-start items-center gap-2">
                    <BaseBadge :text="'Soil Moisture'" variant="secondary" />
                    <BaseBadge :text="'Infiltration'" variant="secondary" />
                    <BaseBadge :text="'Baseflow'" variant="secondary" />
                  </div>
                </div>
              </div>

              <div
                class="border rounded-md p-4 cursor-pointer transition-colors"
                :class="
                  formData.methods.length === 1 && formData.methods.includes('nreca')
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-primary/50'
                "
                @click="formData.methods = ['nreca']"
              >
                <div class="font-semibold text-base mb-1">NRECA</div>
                <div class="text-sm text-gray-600">NRECA non-point source water balance model.</div>
                <div class="flex justify-start items-center gap-2">
                  <BaseBadge :text="'NOMINAL'" variant="secondary" />
                  <BaseBadge :text="'PSUB'" variant="secondary" />
                  <BaseBadge :text="'Groundwater'" variant="secondary" />
                </div>
              </div>

              <div
                class="border rounded-md p-4 cursor-pointer transition-colors"
                :class="
                  formData.methods.length === 2
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-primary/50'
                "
                @click="formData.methods = ['fj-mock', 'nreca']"
              >
                <div class="font-semibold text-base mb-1">Both Methods (Comparison)</div>
                <div class="text-sm text-gray-600">
                  Run both FJ Mock and NRECA methods simultaneously and compare the results.
                </div>
              </div>
            </div>
          </div>

          <!-- Step 4: Set Parameters -->
          <div v-if="currentStep === 4" class="flex flex-col gap-5 pt-2">
            <h4 class="font-semibold">Catchment Parameters :</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <LabeledInput
                type="number"
                label="Infiltration Coefficient"
                v-model.number="formData.infiltrationCoefficient"
                input-class="w-full"
                :input-attributes="{
                  placeholder: 'e.g. 0.1',
                  step: '0.01',
                  min: '0',
                }"
              />
              <LabeledInput
                type="number"
                label="Runoff Coefficient"
                v-model.number="formData.runoffCoefficient"
                input-class="w-full"
                :input-attributes="{
                  placeholder: 'e.g. 0.1',
                  step: '0.01',
                  min: '0',
                }"
              />
              <LabeledInput
                type="number"
                label="Soil Moisture Capacity (mm)"
                v-model.number="formData.soilMoistureCapacity"
                input-class="w-full"
                :input-attributes="{
                  placeholder: 'e.g. 0.1',
                  step: '0.01',
                  min: '0',
                }"
              />
              <LabeledInput
                type="number"
                label="Baseflow Factor"
                v-model.number="formData.baseflowFactor"
                input-class="w-full"
                :input-attributes="{
                  placeholder: 'e.g. 0.1',
                  step: '0.01',
                  min: '0',
                }"
              />
              <LabeledInput
                type="number"
                label="Exposed Surface Factor"
                v-model.number="formData.exposedSurfaceFactor"
                input-class="w-full"
                :input-attributes="{
                  placeholder: 'e.g. 0.1',
                  step: '0.01',
                  min: '0',
                }"
              />
              <LabeledInput
                type="number"
                label="Soil Heat Flux Density"
                v-model.number="formData.soilHeatFluxDensity"
                input-class="w-full"
                :input-attributes="{
                  placeholder: 'e.g. 0.1',
                  step: '0.01',
                }"
              />
              <LabeledInput
                type="number"
                label="Shortcut Constant"
                v-model.number="formData.shortcutConstant"
                input-class="w-full"
                :input-attributes="{
                  placeholder: 'e.g. 1.0',
                  step: '0.01',
                }"
              />
              <LabeledInput
                type="number"
                label="Correction Factor"
                v-model.number="formData.correctionFactor"
                input-class="w-full"
                :input-attributes="{
                  placeholder: 'e.g. 1.0',
                  step: '0.01',
                }"
              />
              <LabeledInput
                type="number"
                label="Aerodynamic Roughness Multiplier"
                v-model.number="formData.aerodynamicRoughnessMultiplier"
                input-class="w-full"
                :input-attributes="{
                  placeholder: 'e.g. 1.0',
                  step: '0.01',
                }"
              />
              <LabeledInput
                type="number"
                label="Static Buoyancy Constant"
                v-model.number="formData.staticBuoyancyConstant"
                input-class="w-full"
                :input-attributes="{
                  placeholder: 'e.g. 1.0',
                  step: '0.01',
                }"
              />
              <LabeledInput
                type="number"
                label="Wind Sensitivity Scaling Factor"
                v-model.number="formData.windSensitivityScalingFactor"
                input-class="w-full"
                :input-attributes="{
                  placeholder: 'e.g. 1.0',
                  step: '0.01',
                }"
              />
              <LabeledInput
                type="number"
                label="Angstrom Regression Constant"
                v-model.number="formData.angstromRegressionConstant"
                input-class="w-full"
                :input-attributes="{
                  placeholder: 'e.g. 0.25',
                  step: '0.01',
                }"
              />
              <LabeledInput
                type="number"
                label="Albedo"
                v-model.number="formData.albedo"
                input-class="w-full"
                :input-attributes="{
                  placeholder: 'e.g. 0.23',
                  step: '0.01',
                }"
              />
            </div>

            <!-- Parameter for FJ Mock 1st month calculation -->
            <div v-if="formData.methods.includes('fj-mock')">
              <h4 class="font-semibold mb-3">FJ Mock Extra Parameters :</h4>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <LabeledInput
                  type="number"
                  label="Initial Soil Moisture"
                  v-model.number="formData.initialSoilMoisture"
                  input-class="w-full"
                  :input-attributes="{
                    placeholder: 'e.g. 0.1',
                    step: '0.01',
                    min: '0',
                  }"
                />
                <LabeledInput
                  type="number"
                  label="Initial Groundwater Storage"
                  v-model.number="formData.initialGroundwaterStorage"
                  input-class="w-full"
                  :input-attributes="{
                    placeholder: 'e.g. 0.1',
                    step: '0.01',
                    min: '0',
                  }"
                />
              </div>
            </div>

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
                  :input-attributes="{
                    placeholder: 'e.g. 1.0',
                    step: '0.01',
                  }"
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
              <BaseButton v-else type="submit" color="primary" label="Submit" class-name="w-full" />
            </div>
          </div>
        </template>
      </Card>
    </form>
  </div>
</template>
