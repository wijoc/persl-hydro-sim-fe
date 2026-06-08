<script setup lang="ts">
import { ref } from 'vue'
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

const formData = ref({
  name: '',
  isScenario: false,
  parentProject: null as number | null,
  basin: null as number | null,
  resolution: 'daily',
  method: 'fj_mock',
  infiltrationCoefficient: 0,
  runoffCoefficient: 0,
  soilMoistureCapacity: 0,
  baseflowFactor: 0,
  exposedSurfaceFactor: 0,
  initialSoilMoisture: 0,
  initialGroundwaterStorage: 0,
  dataset: null as number | null,
})

// Mock Options
const basinOptions = [
  { value: 1, label: 'Citarum' },
  { value: 2, label: 'Brantas' },
  { value: 3, label: 'Bengawan Solo' },
]

const projectOptions = [
  { value: 1, label: 'Master Project A' },
  { value: 2, label: 'Master Project B' },
]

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

const submitForm = () => {
  console.log('Submitting Form Data:', formData.value)
  // TODO: Add actual API call here
}
</script>

<template>
  <div class="dashboard-content">
    <ProjectNavigation />

    <PageHeader
      title="Create New Simulation Project"
      description="Follow the form steps to add a new simulation project"
      page-title-class="gap-1"
    >
    </PageHeader>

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
            />

            <LabeledSelect
              v-if="formData.isScenario"
              label="Parent Project"
              v-model="formData.parentProject"
              :options="projectOptions"
              option-default="Select Parent Project"
            />

            <LabeledSelect
              v-else
              label="Basin"
              v-model="formData.basin"
              :options="basinOptions"
              option-default="Select Basin"
            />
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
                  <li>Daily projects only accept daily data</li>
                  <li>Monthly projects can aggregate daily data automatically</li>
                  <li>Monthly → Daily conversion is NOT allowed due to data loss</li>
                </ul>
              </div>
            </div>

            <!-- Resolution Radio Cards -->
            <div class="flex flex-col gap-3">
              <div
                class="border rounded-md p-4 cursor-pointer transition-colors"
                :class="
                  formData.resolution === 'daily'
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-primary/50'
                "
                @click="formData.resolution = 'daily'"
              >
                <div class="font-semibold text-base mb-1">Daily Resolution</div>
                <div class="text-sm text-gray-600 mb-2">
                  Detailed day-by-day simulation for precise analysis
                </div>
                <div class="text-xs text-gray-400">
                  Requires: Daily input data • Output: Daily discharge series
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
                  formData.method === 'fj_mock'
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-primary/50'
                "
                @click="formData.method = 'fj_mock'"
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
                  formData.method === 'nreca'
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-primary/50'
                "
                @click="formData.method = 'nreca'"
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
                  formData.method === 'both'
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-primary/50'
                "
                @click="formData.method = 'both'"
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
            </div>

            <!-- Parameter for FJ Mock 1st month calculation -->
            <h4 class="font-semibold">FJ Mock Extra Parameters :</h4>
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
              />
              <BaseButton v-else type="submit" color="primary" label="Submit" class-name="w-full" />
            </div>
          </div>
        </template>
      </Card>
    </form>
  </div>
</template>
