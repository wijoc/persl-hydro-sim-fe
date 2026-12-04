<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { isAxiosError } from 'axios'
import { useRoute } from 'vue-router'

import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'

import type { SelectOption } from '@/core/types/api_common'
import { formatMethods } from '@/core/types/constant'

import CompareMethodView from '@/modules/comparison/views/CompareMethodView.vue'
import CompareProjectView from '@/modules/comparison/views/CompareProjectView.vue'
import CompareCalibrationView from '@/modules/comparison/views/CompareCalibrationView.vue'

import type {
  ComparedSimulation,
  ComparisonType,
  ProjectComparisonMode,
} from '@/modules/comparison/types/comparison'
import {
  COMPARISON_TYPE_OPTIONS,
  getAvailableComparisonModes,
} from '@/modules/comparison/types/constant'
import {
  fetchSimulationCompare,
  type SimulationCompareRequest,
} from '@/modules/comparison/types/api'
import { mapToComparedSimulations } from '@/modules/comparison/types/mapper'
import { useBasinStore } from '@/modules/basin/stores/BasinStore'
import { useProjectStore, type ProjectOptionItem } from '@/modules/project/stores/ProjectStore'
import { fetchCalibrations } from '@/modules/project/types/api'
import type { CalibrationOverview } from '@/modules/project/types/project'

const route = useRoute()
const basinStore = useBasinStore()
const projectStore = useProjectStore()

const comparisonTypeOptions = COMPARISON_TYPE_OPTIONS.filter((option) => option.enabled)

/** Form state */
const comparisonType = ref<ComparisonType>('method')
const selectedBasin = ref<string>('')

/** Used by method and calibration comparison */
const selectedProject = ref<string>('')

/** Used by project comparison */
const selectedProject1 = ref<string>('')
const selectedProject2 = ref<string>('')
const projectComparisonMode = ref<ProjectComparisonMode>('both')

/** Used by calibration comparison */
const selectedCalibration = ref<string>('')

/** Loading & result state */
const basinProjects = ref<ProjectOptionItem[]>([])
const isLoadingOptions = ref<boolean>(false)
/** Completed calibrations of the selected project, for calibration comparison */
const projectCalibrations = ref<CalibrationOverview[]>([])
const isLoadingCalibrations = ref<boolean>(false)
const isComputing = ref<boolean>(false)
const isShowingComparison = ref<boolean>(false)
const compareSimulations = ref<ComparedSimulation[]>([])
const compareError = ref<string>('')
const resultsSection = ref<HTMLElement | null>(null)

/** Options */
const basinOptions = computed<SelectOption<string>[]>(() => basinStore.options)

/** Method comparison needs a project that runs both FJ Mock and NRECA */
const dualMethodProjects = computed(() =>
  basinProjects.value.filter((project) => project.methods.length > 1),
)

const findProject = (uid: string) => basinProjects.value.find((project) => project.value === uid)
const selectedProjectItem = computed(() => findProject(selectedProject.value))
const project1 = computed(() => findProject(selectedProject1.value))
const project2 = computed(() => findProject(selectedProject2.value))

/** Methods may differ (cross-method modes cover it), but output resolution must match */
const project2Options = computed(() => {
  const baseline = project1.value
  if (!baseline) return []
  return basinProjects.value.filter(
    (project) => project.value !== baseline.value && project.resolution === baseline.resolution,
  )
})

/** Dataset names of both projects when they differ, null when they match or are unknown */
const datasetMismatch = computed(() => {
  const datasetA = project1.value?.dataset
  const datasetB = project2.value?.dataset
  if (!datasetA || !datasetB || datasetA.uid === datasetB.uid) return null
  return { project1: datasetA.name, project2: datasetB.name }
})

const calibrationOptions = computed<SelectOption<string>[]>(() =>
  projectCalibrations.value.map((calibration) => ({
    value: calibration.uid,
    label: calibration.name,
  })),
)
const calibrationItem = computed(() =>
  projectCalibrations.value.find((calibration) => calibration.uid === selectedCalibration.value),
)

const availableComparisonModes = computed(() =>
  getAvailableComparisonModes(project1.value?.methods ?? [], project2.value?.methods ?? []),
)

/** Shown under a project select when there is nothing to choose; the select is disabled then */
const isOptionsReady = computed(() => !!selectedBasin.value && !isLoadingOptions.value)

const methodProjectError = computed(() =>
  isOptionsReady.value && dualMethodProjects.value.length === 0
    ? 'No project with both FJ Mock and NRECA methods in this basin.'
    : '',
)

const calibrationError = computed(() =>
  selectedProject.value && !isLoadingCalibrations.value && projectCalibrations.value.length === 0
    ? 'No completed calibration for this project.'
    : '',
)

const project1Error = computed(() =>
  isOptionsReady.value && basinProjects.value.length === 0 ? 'No project in this basin.' : '',
)

const project2Error = computed(() =>
  isOptionsReady.value && project1.value && project2Options.value.length === 0
    ? 'No other project with the same output resolution as Project 1.'
    : '',
)

const isFormValid = computed<boolean>(() => {
  if (!selectedBasin.value) return false

  if (comparisonType.value === 'project') {
    return !!selectedProject1.value && !!selectedProject2.value
  }

  if (comparisonType.value === 'calibration') {
    return !!selectedProject.value && !!selectedCalibration.value
  }

  return !!selectedProject.value
})

/** Labels */
const basinLabel = computed(
  () => basinOptions.value.find((basin) => basin.value === selectedBasin.value)?.label ?? '',
)

const projectLabel = (uid: string) => findProject(uid)?.label ?? ''

const resultTypeLabel = computed(
  () =>
    COMPARISON_TYPE_OPTIONS.find((option) => option.value === comparisonType.value)?.title ?? '',
)

const projectModeLabel = computed(
  () =>
    availableComparisonModes.value.find((mode) => mode.value === projectComparisonMode.value)
      ?.label ?? projectComparisonMode.value,
)

const loadBasinOptions = async () => {
  isLoadingOptions.value = true
  try {
    await basinStore.getBasinOptions()
  } catch (error) {
    console.error('Failed to fetch basin options:', error)
  } finally {
    isLoadingOptions.value = false
  }
}

const loadProjectsForBasin = async (basinId: string) => {
  basinProjects.value = []
  if (!basinId) return

  isLoadingOptions.value = true
  try {
    basinProjects.value = await projectStore.getProjectsByBasin(basinId)
  } catch (error) {
    console.error(`Failed to fetch projects for basin ${basinId}:`, error)
  } finally {
    isLoadingOptions.value = false
  }
}

/** Only completed calibrations have a simulation to compare against */
const loadCalibrationsForProject = async (projectId: string) => {
  projectCalibrations.value = []
  if (!projectId) return

  isLoadingCalibrations.value = true
  try {
    // limit -1 -> show every calibration of the project
    const [calibrations] = await fetchCalibrations(projectId, {
      limit: -1,
      order: 'desc',
      orderBy: 'created_at',
    })

    projectCalibrations.value = calibrations.filter(
      (calibration) => calibration.status === 'completed',
    )
  } catch (error) {
    console.error(`Failed to fetch calibrations for project ${projectId}:`, error)
  } finally {
    isLoadingCalibrations.value = false
  }
}

const clearResults = () => {
  isShowingComparison.value = false
  compareSimulations.value = []
  compareError.value = ''
}

const selectComparisonType = (type: ComparisonType) => {
  if (comparisonType.value === type) return
  comparisonType.value = type
  clearResults()
}

const handleReset = () => {
  selectedBasin.value = ''
  selectedProject.value = ''
  selectedProject1.value = ''
  selectedProject2.value = ''
  projectComparisonMode.value = 'both'
  selectedCalibration.value = ''
  clearResults()
}

const buildCompareRequest = (): SimulationCompareRequest => {
  if (comparisonType.value === 'method') {
    return { comparisonMethod: 'betweenmethod', projectUid: selectedProject.value }
  }

  if (comparisonType.value === 'project') {
    return {
      comparisonMethod: 'betweenprojects',
      projectUids: [selectedProject1.value, selectedProject2.value],
    }
  }

  return {
    comparisonMethod: 'betweenprojectcalibration',
    projectUid: selectedProject.value,
    calibrationUid: selectedCalibration.value,
  }
}

const runComparison = async () => {
  if (!isFormValid.value) return

  const request = buildCompareRequest()
  clearResults()

  isComputing.value = true
  try {
    compareSimulations.value = mapToComparedSimulations(await fetchSimulationCompare(request))
  } catch (error) {
    console.error('Failed to fetch simulation comparison:', error)

    compareError.value =
      (isAxiosError(error) && error.response?.data?.message) ||
      'Failed to load comparison results. Please try again.'

    return
  } finally {
    isComputing.value = false
  }

  if (compareSimulations.value.length === 0) {
    compareError.value = 'No simulation results found for the selected project(s).'

    return
  }

  isShowingComparison.value = true
  nextTick(() => {
    resultsSection.value?.scrollIntoView({ behavior: 'smooth' })
  })
}

/** Project 1 from the URL query params.
 * Picked once the basin's project list has loaded. */
const pendingProject1 = ref<string>('')

/** Watchers */
watch(selectedBasin, async (basinId) => {
  selectedProject.value = ''
  selectedProject1.value = ''
  selectedProject2.value = ''
  clearResults()
  await loadProjectsForBasin(basinId)

  if (pendingProject1.value) {
    const isInList = basinProjects.value.some((project) => project.value === pendingProject1.value)
    if (isInList) selectedProject1.value = pendingProject1.value
    pendingProject1.value = ''
  }
})

watch([selectedProject, comparisonType], ([projectId, type]) => {
  selectedCalibration.value = ''

  if (type === 'calibration') {
    loadCalibrationsForProject(projectId)
  } else {
    projectCalibrations.value = []
  }
})

watch(selectedCalibration, clearResults)

/** Changing Project 1 can make the selected Project 2 invalid */
watch(project2Options, (options) => {
  if (
    selectedProject2.value &&
    !options.some((option) => option.value === selectedProject2.value)
  ) {
    selectedProject2.value = ''
  }
})

/** Keep the selected mode valid for the methods of Project 1 and Project 2 */
watch(
  availableComparisonModes,
  (modes) => {
    if (!modes.some((mode) => mode.value === projectComparisonMode.value)) {
      projectComparisonMode.value = modes[0]?.value ?? 'both'
    }
  },
  { immediate: true },
)

/** Prefill the form from query params
 * the URL will look like : /comparisons?type=project&basin=<uid>&project1=<uid> */
const applyQueryParams = () => {
  const type = route.query.type
  const basin = route.query.basin
  const project1 = route.query.project1

  if (type === 'project') {
    comparisonType.value = 'project'
  }

  if (typeof project1 === 'string') {
    pendingProject1.value = project1
  }

  /** Set the basin last: its watcher loads the projects and then picks pendingProject1 */
  if (typeof basin === 'string' && basin) {
    selectedBasin.value = basin
  }
}

onMounted(() => {
  loadBasinOptions()
  applyQueryParams()
})
</script>

<template>
  <div class="dashboard-content">
    <PageHeader
      title="Comparison Analysis"
      description="Evaluate simulation performance, metrics, and discrepancies across methods and project scenarios"
    />

    <!-- Configuration Card -->
    <section class="mb-8">
      <Card>
        <template #body>
          <div class="p-6 flex flex-col gap-6">
            <!-- Comparison Type -->
            <div>
              <div class="mb-3">
                <h3 class="text-base font-bold text-gray-900">1. Select Comparison Type</h3>
                <p class="text-xs text-gray-500">
                  Choose whether to evaluate algorithms within one model or cross-compare two
                  projects
                </p>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div
                  v-for="option in comparisonTypeOptions"
                  :key="option.value"
                  class="relative flex flex-col justify-between rounded-xl border-2 p-5 cursor-pointer transition-all duration-200"
                  :class="
                    comparisonType === option.value
                      ? 'border-primary bg-primary/5 shadow-sm ring-1 ring-primary/20'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/50'
                  "
                  @click="selectComparisonType(option.value)"
                >
                  <div>
                    <div class="flex items-center justify-between mb-3">
                      <div class="flex items-center gap-2.5">
                        <div
                          class="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                          :class="
                            comparisonType === option.value
                              ? 'bg-primary text-white'
                              : 'bg-gray-100 text-gray-500'
                          "
                        >
                          <BaseIcon :name="option.icon" :width="18" :height="18" />
                        </div>
                        <h4 class="font-bold text-base text-gray-900">{{ option.title }}</h4>
                      </div>
                      <BaseBadge
                        :variant="comparisonType === option.value ? 'primary' : 'secondary'"
                        :text="option.badge"
                      />
                    </div>
                    <p class="text-xs text-gray-600 leading-relaxed">{{ option.description }}</p>
                  </div>

                  <div
                    class="mt-4 pt-3 border-t border-gray-100 flex items-center gap-2 text-xs font-medium"
                    :class="comparisonType === option.value ? 'text-primary' : 'text-gray-400'"
                  >
                    <div
                      class="w-4 h-4 rounded-full border-2 flex items-center justify-center"
                      :class="
                        comparisonType === option.value ? 'border-primary' : 'border-gray-300'
                      "
                    >
                      <div
                        v-if="comparisonType === option.value"
                        class="w-2 h-2 rounded-full bg-primary"
                      />
                    </div>
                    <span>{{
                      comparisonType === option.value ? 'Active Mode' : 'Click to select'
                    }}</span>
                  </div>
                </div>
              </div>
            </div>

            <hr class="border-gray-100" />

            <!-- Parameters -->
            <div class="flex flex-col gap-4">
              <div>
                <h3 class="text-base font-bold text-gray-900">2. Configuration Parameters</h3>
                <p class="text-xs text-gray-500">
                  Specify the catchment basin and target simulation project(s) to analyze
                </p>
              </div>

              <!-- Basin, plus the single project select for method and calibration comparison -->
              <div
                class="grid grid-cols-1 md:grid-cols-2 gap-4"
                :class="{
                  'mb-4':
                    (comparisonType === 'method' && methodProjectError) ||
                    (comparisonType === 'calibration' && (project1Error || calibrationError)),
                }"
              >
                <LabeledSelect
                  v-model="selectedBasin"
                  label="Select Basin"
                  label-layout="stacked"
                  wrapper-class="w-full"
                  input-class="w-full"
                  option-default="-- Select Basin --"
                  :options="basinOptions"
                  :required="true"
                />

                <!-- Method comparison: one dual-method project -->
                <LabeledSelect
                  v-if="comparisonType === 'method'"
                  v-model="selectedProject"
                  label="Project (FJ Mock + NRECA)"
                  label-layout="stacked"
                  wrapper-class="w-full"
                  input-class="w-full"
                  :disabled="!isOptionsReady || !!methodProjectError"
                  :option-default="
                    selectedBasin ? '-- Select Simulation Project --' : '-- Select Basin First --'
                  "
                  :options="dualMethodProjects"
                  :error="methodProjectError"
                  :required="true"
                />

                <!-- Calibration comparison: one project with calibration runs -->
                <LabeledSelect
                  v-if="comparisonType === 'calibration'"
                  v-model="selectedProject"
                  label="Simulation Project"
                  label-layout="stacked"
                  wrapper-class="w-full"
                  input-class="w-full"
                  :disabled="!isOptionsReady || !!project1Error"
                  :option-default="
                    !selectedBasin
                      ? '-- Select Basin First --'
                      : '-- Select Project with Calibration Runs --'
                  "
                  :options="basinProjects"
                  :error="project1Error"
                  :required="true"
                />

                <!-- Calibration comparison: one completed calibration of that project -->
                <LabeledSelect
                  v-if="comparisonType === 'calibration'"
                  v-model="selectedCalibration"
                  label="Calibration"
                  label-layout="stacked"
                  wrapper-class="w-full"
                  input-class="w-full"
                  :disabled="!selectedProject || isLoadingCalibrations || !!calibrationError"
                  :option-default="
                    !selectedProject
                      ? '-- Select Project First --'
                      : isLoadingCalibrations
                        ? 'Loading calibrations...'
                        : '-- Select Calibration --'
                  "
                  :options="calibrationOptions"
                  :error="calibrationError"
                  :required="true"
                />
              </div>

              <!-- Project comparison: two projects with the same output resolution -->
              <template v-if="comparisonType === 'project'">
                <div
                  class="flex flex-col md:flex-row items-center gap-4"
                  :class="{ 'mb-4': project1Error || project2Error }"
                >
                  <div class="w-full md:flex-1">
                    <div class="flex items-center justify-between mb-1">
                      <label class="text-sm font-medium text-gray-700">
                        Project 1 (Baseline)
                        <span class="text-destructive ml-0.5">*</span>
                      </label>
                      <span v-if="project1" class="text-[11px] text-gray-500 font-medium">
                        Methods: {{ formatMethods(project1.methods) }}
                      </span>
                    </div>
                    <LabeledSelect
                      v-model="selectedProject1"
                      label=""
                      label-layout="stacked"
                      wrapper-class="w-full"
                      input-class="w-full"
                      :disabled="!isOptionsReady || !!project1Error"
                      :option-default="
                        selectedBasin ? '-- Select First Project --' : '-- Select Basin First --'
                      "
                      :options="basinProjects"
                      :error="project1Error"
                      :required="true"
                    />
                  </div>

                  <div
                    class="w-8 h-8 mt-5 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center font-bold text-xs text-gray-500 shadow-sm"
                  >
                    VS
                  </div>

                  <div class="w-full md:flex-1">
                    <div class="flex items-center justify-between mb-1">
                      <label class="text-sm font-medium text-gray-700">
                        Project 2 (Candidate)
                        <span class="text-destructive ml-0.5">*</span>
                      </label>
                      <span v-if="project2" class="text-[11px] text-gray-500 font-medium">
                        Methods: {{ formatMethods(project2.methods) }}
                      </span>
                    </div>
                    <LabeledSelect
                      v-model="selectedProject2"
                      label=""
                      label-layout="stacked"
                      wrapper-class="w-full"
                      input-class="w-full"
                      :disabled="!isOptionsReady || !selectedProject1 || !!project2Error"
                      :option-default="
                        !selectedBasin
                          ? '-- Select Basin First --'
                          : !selectedProject1
                            ? '-- Select Project 1 First --'
                            : '-- Select Second Project --'
                      "
                      :options="project2Options"
                      :error="project2Error"
                      :required="true"
                    />
                  </div>
                </div>

                <div
                  v-if="datasetMismatch"
                  class="flex items-start gap-2.5 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs"
                >
                  <BaseIcon
                    name="info-circle"
                    :width="16"
                    :height="16"
                    class="text-amber-600 flex-shrink-0"
                  />
                  <span>
                    <strong>Different datasets.</strong> Project 1 uses
                    <strong>{{ datasetMismatch.project1 }}</strong
                    >, Project 2 uses <strong>{{ datasetMismatch.project2 }}</strong
                    >. Their observed discharge differs, so compare the results with care.
                  </span>
                </div>

                <div
                  class="p-3.5 bg-gray-50 rounded-xl border border-gray-200 flex flex-col gap-2.5"
                >
                  <div>
                    <span class="text-xs font-bold text-gray-900 block"
                      >Comparison Algorithm Mode</span
                    >
                    <span class="text-[11px] text-gray-500">
                      Determined by the methods of Project 1 and Project 2. You can still switch
                      mode in the results.
                    </span>
                  </div>
                  <div
                    v-if="project1 && project2"
                    class="pt-2 border-t border-gray-200 flex flex-wrap gap-1.5"
                  >
                    <button
                      v-for="mode in availableComparisonModes"
                      :key="mode.value"
                      type="button"
                      class="px-2.5 py-1 rounded-md text-xs font-semibold transition-all duration-150"
                      :class="
                        projectComparisonMode === mode.value
                          ? 'bg-primary text-white shadow-xs'
                          : 'bg-white border border-gray-200 text-gray-600 hover:text-gray-900'
                      "
                      @click="projectComparisonMode = mode.value"
                    >
                      {{ mode.label }}
                    </button>
                  </div>
                </div>
              </template>
            </div>

            <!-- Actions -->
            <div
              class="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-gray-100 gap-3"
            >
              <div class="text-xs text-gray-500">
                <span v-if="compareError" class="text-sm text-destructive font-semibold">
                  {{ compareError }}
                </span>
                <span v-else-if="!isFormValid" class="text-amber-600 font-medium">
                  * Please select all required configuration fields above to run comparison
                </span>
                <span v-else class="text-green-600 font-medium flex items-center gap-1">
                  <BaseIcon name="check" :width="14" :height="14" /> Ready to compare
                </span>
              </div>

              <div class="flex items-center gap-2 w-full sm:w-auto justify-end">
                <BaseButton size="md" color="muted" label="Reset" @click="handleReset" />
                <BaseButton
                  size="md"
                  color="primary"
                  :label="isComputing ? 'Computing...' : 'Run Comparison'"
                  icon="compare"
                  icon-position="start"
                  :attributes="{ disabled: !isFormValid || isComputing }"
                  @click="runComparison"
                />
              </div>
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- Results -->
    <div ref="resultsSection">
      <section v-if="isShowingComparison" class="transition-all duration-300">
        <div
          class="bg-white border border-gray-200 rounded-xl p-4 mb-6 shadow-sm flex flex-wrap items-center gap-2 text-sm"
        >
          <span class="font-bold text-gray-800">Current Comparison:</span>
          <BaseBadge variant="primary" :text="resultTypeLabel" />
          <BaseBadge
            v-if="comparisonType === 'project'"
            variant="secondary"
            :text="`Mode: ${projectModeLabel}`"
          />
          <BaseBadge
            v-else-if="comparisonType === 'calibration'"
            variant="success"
            :text="`Calibration: ${calibrationItem?.name ?? ''}`"
          />
          <span class="text-gray-300">•</span>
          <span class="text-gray-600">Basin:</span>
          <span class="font-semibold text-gray-800">{{ basinLabel }}</span>
          <span class="text-gray-300">•</span>
          <template v-if="comparisonType === 'project'">
            <span class="text-gray-600">P1:</span>
            <span class="font-semibold text-gray-800">{{ projectLabel(selectedProject1) }}</span>
            <span class="text-gray-400 font-bold">vs</span>
            <span class="text-gray-600">P2:</span>
            <span class="font-semibold text-gray-800">{{ projectLabel(selectedProject2) }}</span>
          </template>
          <template v-else>
            <span class="text-gray-600">Project:</span>
            <span class="font-semibold text-gray-800">{{ projectLabel(selectedProject) }}</span>
          </template>
        </div>

        <div class="mb-4">
          <h3 class="text-xl font-bold text-gray-900">Comparison Results & Analytics</h3>
          <p class="text-sm text-gray-500">
            Side-by-side performance indicators, statistical deviation, and discharge per period
          </p>
        </div>

        <CompareMethodView
          v-if="comparisonType === 'method'"
          :project-name="projectLabel(selectedProject)"
          :basin-name="basinLabel"
          :simulations="compareSimulations"
        />

        <CompareProjectView
          v-else-if="comparisonType === 'project'"
          v-model:comparison-mode="projectComparisonMode"
          :project-a-id="selectedProject1"
          :project-a-name="projectLabel(selectedProject1)"
          :project-b-id="selectedProject2"
          :project-b-name="projectLabel(selectedProject2)"
          :project-a-methods="project1?.methods ?? []"
          :project-b-methods="project2?.methods ?? []"
          :dataset-mismatch="datasetMismatch"
          :basin-name="basinLabel"
          :simulations="compareSimulations"
        />

        <CompareCalibrationView
          v-else-if="comparisonType === 'calibration' && calibrationItem"
          :project-name="projectLabel(selectedProject)"
          :basin-name="basinLabel"
          :methods="selectedProjectItem?.methods ?? []"
          :calibration="calibrationItem"
          :simulations="compareSimulations"
        />
      </section>

      <!-- Empty State -->
      <section
        v-else
        class="rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/70 p-10 text-center"
      >
        <div class="max-w-md mx-auto flex flex-col items-center">
          <div
            class="w-14 h-14 rounded-2xl bg-white border border-gray-200 shadow-sm flex items-center justify-center text-primary mb-4"
          >
            <BaseIcon name="compare" :width="28" :height="28" />
          </div>
          <h4 class="text-base font-bold text-gray-900 mb-1">No Comparison Generated Yet</h4>
          <p class="text-xs text-gray-500 mb-6 leading-relaxed">
            Select your comparison type and catchment parameters in the configuration panel above,
            then click <strong>Run Comparison</strong> to generate analysis tables and evaluation
            metrics.
          </p>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full text-left">
            <div class="p-3 bg-white rounded-lg border border-gray-200 shadow-xs">
              <div class="flex items-center gap-1.5 text-xs font-bold text-gray-800 mb-1">
                <BaseIcon name="pulse" :width="14" :height="14" class="text-primary" />
                <span>Accuracy</span>
              </div>
              <p class="text-[11px] text-gray-500">NSE, RMSE, PBIAS and R² evaluation</p>
            </div>
            <div class="p-3 bg-white rounded-lg border border-gray-200 shadow-xs">
              <div class="flex items-center gap-1.5 text-xs font-bold text-gray-800 mb-1">
                <BaseIcon name="trending-up" :width="14" :height="14" class="text-primary" />
                <span>Discharge</span>
              </div>
              <p class="text-[11px] text-gray-500">Deviation & peak-flow variance per period</p>
            </div>
            <div class="p-3 bg-white rounded-lg border border-gray-200 shadow-xs">
              <div class="flex items-center gap-1.5 text-xs font-bold text-gray-800 mb-1">
                <BaseIcon name="file-report" :width="14" :height="14" class="text-primary" />
                <span>Summary</span>
              </div>
              <p class="text-[11px] text-gray-500">Comparison tables per period</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
