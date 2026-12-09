<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'

import { formatMethods } from '@/core/types/constant'

import ProjectNavigation from '@/modules/project/components/organism/ProjectNavigation.vue'
import { useProjectStore } from '@/modules/project/stores/ProjectStore'
import {
  fetchCalibrations,
  fetchCreateCalibration,
  type CalibrationCreateRequest,
  type ProjectDetailResponse,
} from '@/modules/project/types/api'
import { useToast } from '@/core/composables/useToast'
import { isAxiosError } from 'axios'
import type { MetaResponse } from '@/core/types/api_common'
import type { variant } from '@/core/types/type_common'
import type { CalibrationOverview } from '@/modules/project/types/project'
import { mapToProjectParameters } from '@/modules/project/types/mapper'
import {
  getFieldElementId,
  getInvalidFieldKeys,
  getInvalidFieldsMessage,
  scrollToFirstInvalidField,
  validateProjectParameters,
  type ProjectFormErrors,
} from '@/modules/project/utils/projectValidation'
import {
  CALIBRATION_HISTORY_TABLE_HEADERS,
  PROJECT_PARAMETER_FIELDS,
  PROJECT_PARAMETER_GROUPS,
  type CalibrationParameters,
  type ProjectParameterField,
  canCreateCalibration,
  CALIBRATION_NOT_ALLOWED_MESSAGE,
} from '@/modules/project/types/constants'

interface props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<props>(), {
  title: 'Calibration & Validation',
  description: 'Compare simulated vs observed discharge and optimize parameters',
})

const route = useRoute()
const router = useRouter()
const projectId = route.params.id as string
const projectStore = useProjectStore()

/** Project opened in Project Detail (fetched again only when the page is opened directly) */
const projectDetail = ref<ProjectDetailResponse | null>(null)
const isLoading = ref(true)

/** Display values for the Project Info card
 * `parameters` are the project's saved defaults, used as the original reference */
const project = computed(() => {
  const detail = projectDetail.value
  if (!detail) return null

  const resolution = detail.resolution || ''

  return {
    name: detail.name,
    basin: detail.basin?.name || '-',
    method: formatMethods(detail.methods, ' & ') || '-',
    resolution: resolution ? resolution.charAt(0).toUpperCase() + resolution.slice(1) : '-',
    dataset: detail.dataset?.name || '-',
    period: detail.dataset ? `${detail.dataset.startDate} – ${detail.dataset.endDate}` : '-',
    parameters: mapToProjectParameters(detail.parameters),
  }
})

const parameters = ref<CalibrationParameters | null>(null)

/** Form sections to show; method sections only when the project uses that method */
const parameterGroups = computed(() => {
  const methods = projectDetail.value?.methods || []

  return PROJECT_PARAMETER_GROUPS.filter(
    (group) => group.method === null || methods.includes(group.method),
  ).map((group) => ({
    ...group,
    fields: PROJECT_PARAMETER_FIELDS.filter((field) => field.group === group.key),
  }))
})

/** A field is changed when its value differs from the project's saved value */
const isChanged = (key: ProjectParameterField['key']) => {
  if (!parameters.value || !project.value) return false
  return parameters.value[key] !== project.value.parameters[key]
}

const countChanged = (fields: ProjectParameterField[]) => {
  let total = 0
  for (const field of fields) {
    if (isChanged(field.key)) total++
  }
  return total
}

const totalChanged = computed(() => countChanged(PROJECT_PARAMETER_FIELDS))

/** Put one field back to the project's saved value */
const resetField = (key: ProjectParameterField['key']) => {
  if (!parameters.value || !project.value) return
  parameters.value[key] = project.value.parameters[key]
}

const resetAll = () => {
  if (!project.value) return
  parameters.value = { ...project.value.parameters }
}

/** Errors returned by the API (422), keyed by parameter */
const serverErrors = ref<Record<string, string>>({})

/** Same rules as Create and Edit Project, so most mistakes are caught before submitting */
const parameterErrors = computed((): ProjectFormErrors => {
  if (!parameters.value) return {}
  return validateProjectParameters(parameters.value, projectDetail.value?.methods || [])
})

const getFieldError = (field: ProjectParameterField): string => {
  return parameterErrors.value[field.key] || serverErrors.value[field.key] || ''
}

/** Clear the API error of a field once the user edits it */
const clearServerError = (key: ProjectParameterField['key']) => {
  if (!serverErrors.value[key]) return
  const errors = { ...serverErrors.value }
  delete errors[key]
  serverErrors.value = errors
}

/** Every error the form shows, keyed by parameter */
const fieldErrors = computed((): ProjectFormErrors => {
  const result: ProjectFormErrors = {}
  for (const field of PROJECT_PARAMETER_FIELDS) {
    const error = getFieldError(field)
    if (error) {
      result[field.key] = error
    }
  }
  return result
})

const invalidFields = computed(() => getInvalidFieldKeys(fieldErrors.value))

/** This page can also be opened by URL, so check the project status here too */
const isProjectCompleted = computed(() => canCreateCalibration(projectDetail.value?.status))

const canRunCalibration = computed(
  () => isProjectCompleted.value && totalChanged.value > 0 && invalidFields.value.length === 0,
)

/** Stays clickable while there are errors, so a click can point to the invalid field */
const isRunDisabled = computed(
  () =>
    isSubmitting.value ||
    !isProjectCompleted.value ||
    (totalChanged.value === 0 && invalidFields.value.length === 0),
)

const runCalibrationTitle = computed(() => {
  if (!isProjectCompleted.value) return CALIBRATION_NOT_ALLOWED_MESSAGE
  if (invalidFields.value.length > 0) return getInvalidFieldsMessage(fieldErrors.value)
  if (totalChanged.value === 0) return 'Change at least one parameter to create a calibration'
  return 'Create a calibration with the changed parameters'
})

/** Run Calibration */
const { addToast } = useToast()
const isSubmitting = ref(false)

const runCalibration = async () => {
  if (!parameters.value || isSubmitting.value || !isProjectCompleted.value) return

  if (invalidFields.value.length > 0) {
    addToast(getInvalidFieldsMessage(fieldErrors.value), 'danger')
    scrollToFirstInvalidField(fieldErrors.value)
    return
  }

  if (!canRunCalibration.value) return

  isSubmitting.value = true
  serverErrors.value = {}

  try {
    /** The form holds every parameter the calibration endpoint accepts */
    const request: CalibrationCreateRequest = { ...parameters.value }
    const calibration = await fetchCreateCalibration(projectId, request)

    addToast(`${calibration?.name || 'Calibration'} created successfully`, 'success', 4000)

    /** Back to Project Detail, which reloads its structure and shows the new calibration */
    router.push(`/projects/${projectId}`)
  } catch (error) {
    console.error('Failed to create calibration:', error)

    /** 422: { message, errors: { infiltrationCoefficient: ['Input should be ...'] } } */
    const responseData = isAxiosError(error) ? error.response?.data : undefined
    const errors: Record<string, string[]> = responseData?.errors || {}

    const fieldErrors: Record<string, string> = {}
    for (const [key, messages] of Object.entries(errors)) {
      fieldErrors[key] = messages[0] || 'Invalid value'
    }
    serverErrors.value = fieldErrors

    addToast(responseData?.message || 'Failed to create calibration. Please try again.', 'danger')
  } finally {
    isSubmitting.value = false
  }
}

onMounted(async () => {
  loadCalibrations(1)

  try {
    projectDetail.value = await projectStore.getProjectDetail(projectId)
    parameters.value = mapToProjectParameters(projectDetail.value.parameters)
  } catch (error) {
    console.error('Failed to fetch project:', error)
  } finally {
    isLoading.value = false
  }
})

/** Calibration History */
const CALIBRATION_HISTORY_PER_PAGE = 10

const calibrations = ref<CalibrationOverview[]>([])
const calibrationMeta = ref<MetaResponse | undefined>(undefined)
const calibrationPage = ref(1)
const isCalibrationsLoading = ref(false)

const getStatusVariant = (status: string): variant => {
  const statusMap: Record<string, variant> = {
    completed: 'accent',
    running: 'category-1',
    pending: 'warning',
    failed: 'danger',
    draft: 'secondary',
  }
  return statusMap[status] || 'secondary'
}

const loadCalibrations = async (page: number) => {
  isCalibrationsLoading.value = true
  try {
    const [data, meta] = await fetchCalibrations(projectId, {
      page,
      limit: CALIBRATION_HISTORY_PER_PAGE,
    })
    calibrations.value = data
    calibrationMeta.value = meta
    calibrationPage.value = page
  } catch (error) {
    console.error('Failed to fetch calibrations:', error)
    calibrations.value = []
  } finally {
    isCalibrationsLoading.value = false
  }
}
</script>

<template>
  <div class="dashboard-content">
    <ProjectNavigation :target-url="`/projects/${projectId}`" />
    <PageHeader :title="props.title" :description="props.description" />

    <div v-if="isLoading" class="text-gray-400 text-sm py-6 text-center">Loading project...</div>
    <div v-else-if="!project || !parameters" class="text-gray-400 text-sm py-6 text-center">
      Failed to load project.
    </div>
    <template v-else>
      <!-- Project Info Section -->
      <section>
        <Card>
          <template #body>
            <div class="px-4 py-3">
              <!-- Header -->
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-2">
                  <div class="bg-primary/10 p-1.5 rounded">
                    <BaseIcon name="layer" :size="16" class="text-primary" />
                  </div>
                  <div>
                    <p class="font-semibold text-sm">{{ project.name }}</p>
                    <p class="text-xs text-gray-400 font-light">Project ID: {{ projectId }}</p>
                  </div>
                </div>
                <BaseButton
                  label="Edit Project"
                  icon="pencil"
                  color="outline-secondary"
                  size="sm"
                  icon-position="start"
                  class-name="gap-1"
                  as-link
                  :to="`/projects/${projectId}/edit`"
                />
              </div>

              <!-- Info Grid -->
              <div class="grid grid-cols-5 gap-3 pt-3 border-t border-gray-100">
                <div class="flex flex-col gap-0.5">
                  <p class="text-xs text-gray-400 font-light">Basin</p>
                  <div class="flex items-center gap-1">
                    <BaseIcon name="location" :size="13" class="text-gray-500" />
                    <p class="text-sm font-medium">{{ project.basin }}</p>
                  </div>
                </div>
                <div class="flex flex-col gap-0.5">
                  <p class="text-xs text-gray-400 font-light">Method</p>
                  <div class="flex items-center gap-1">
                    <BaseIcon name="pulse" :size="13" class="text-gray-500" />
                    <p class="text-sm font-medium">{{ project.method }}</p>
                  </div>
                </div>
                <div class="flex flex-col gap-0.5">
                  <p class="text-xs text-gray-400 font-light">Resolution</p>
                  <div class="flex items-center gap-1">
                    <BaseIcon name="clock-dashed" :size="13" class="text-gray-500" />
                    <p class="text-sm font-medium">{{ project.resolution }}</p>
                  </div>
                </div>
                <div class="flex flex-col gap-0.5">
                  <p class="text-xs text-gray-400 font-light">Dataset</p>
                  <div class="flex items-center gap-1">
                    <BaseIcon name="database" :size="13" class="text-gray-500" />
                    <p class="text-sm font-medium">{{ project.dataset }}</p>
                  </div>
                </div>
                <div class="flex flex-col gap-0.5">
                  <p class="text-xs text-gray-400 font-light">Period</p>
                  <div class="flex items-center gap-1">
                    <BaseIcon name="calendar" :size="13" class="text-gray-500" />
                    <p class="text-sm font-medium">{{ project.period }}</p>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </Card>
      </section>

      <!-- Parameter Adjustment Section -->
      <section>
        <Card class-name="p-4">
          <template #body>
            <!-- Section Header -->
            <div
              class="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-gray-100"
            >
              <div class="flex items-center gap-2">
                <div class="bg-category-7/10 p-1.5 rounded">
                  <BaseIcon name="scan" :size="16" class="text-category-7" />
                </div>
                <div>
                  <p class="font-semibold text-sm text-gray-800">Parameter Adjustment</p>
                  <p class="text-xs text-gray-400 font-light">
                    Override project defaults for this calibration run
                  </p>
                </div>
              </div>

              <div class="flex items-center gap-3">
                <span
                  v-if="totalChanged > 0"
                  class="text-xs font-medium text-warning bg-warning/10 px-2 py-1 rounded"
                >
                  {{ totalChanged }} parameter{{ totalChanged > 1 ? 's' : '' }} changed
                </span>
                <span v-else class="text-xs text-gray-400">No changes yet</span>
                <button
                  type="button"
                  class="text-xs font-medium text-gray-500 hover:text-primary disabled:text-gray-300 disabled:cursor-not-allowed"
                  :disabled="totalChanged === 0"
                  @click="resetAll"
                >
                  Reset all
                </button>
                <BaseButton
                  :label="isSubmitting ? 'Submitting...' : 'Create Calibration'"
                  icon="play"
                  color="primary"
                  size="sm"
                  icon-position="start"
                  :class-name="`gap-1.5 ${isRunDisabled ? 'opacity-50 cursor-not-allowed' : ''}`"
                  :disabled="isRunDisabled"
                  :title="runCalibrationTitle"
                  @click="runCalibration"
                />
              </div>
            </div>

            <!-- Parameter groups, same sections as Create Project step 4 -->
            <div class="flex flex-col gap-4">
              <div
                v-for="group in parameterGroups"
                :key="group.key"
                class="border border-gray-200 rounded-lg"
              >
                <!-- Group header -->
                <div
                  class="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-b border-gray-200 rounded-t-lg"
                >
                  <div class="flex items-center gap-2">
                    <h4 class="text-sm font-semibold text-gray-800">{{ group.title }}</h4>
                    <span class="text-xs text-gray-400">{{ group.fields.length }} parameters</span>
                  </div>
                  <span
                    v-if="countChanged(group.fields) > 0"
                    class="text-[11px] font-medium text-warning"
                  >
                    {{ countChanged(group.fields) }} changed
                  </span>
                </div>

                <!-- Fields -->
                <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-4 p-4">
                  <div v-for="field in group.fields" :key="field.key" class="flex flex-col gap-1">
                    <div class="flex items-center justify-between gap-2">
                      <label
                        :for="getFieldElementId(field.key)"
                        class="text-xs font-medium text-gray-600 truncate"
                        :title="field.label"
                      >
                        {{ field.label }}
                      </label>
                      <button
                        v-if="isChanged(field.key)"
                        type="button"
                        class="text-[11px] font-medium text-gray-400 hover:text-primary"
                        @click="resetField(field.key)"
                      >
                        Reset
                      </button>
                    </div>

                    <div class="relative">
                      <input
                        :id="getFieldElementId(field.key)"
                        v-model.number="parameters[field.key]"
                        type="number"
                        step="0.01"
                        :min="field.min"
                        :placeholder="field.placeholder"
                        class="form-control w-full text-sm py-1.5"
                        :class="[
                          field.unit ? 'pr-10' : '',
                          getFieldError(field)
                            ? 'invalid'
                            : isChanged(field.key)
                              ? 'border-warning bg-warning/5'
                              : '',
                        ]"
                        @input="clearServerError(field.key)"
                      />
                      <span
                        v-if="field.unit"
                        class="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none"
                      >
                        {{ field.unit }}
                      </span>
                    </div>

                    <p v-if="getFieldError(field)" class="text-[11px] text-destructive">
                      {{ getFieldError(field) }}
                    </p>
                    <p class="text-[11px] text-gray-400">
                      Project value:
                      <span
                        class="font-medium"
                        :class="
                          isChanged(field.key) ? 'text-gray-500 line-through' : 'text-gray-500'
                        "
                      >
                        {{ project.parameters[field.key] }}{{ field.unit ? ` ${field.unit}` : '' }}
                      </span>
                    </p>
                    <p v-if="field.hint" class="text-[11px] text-gray-400 italic">
                      {{ field.hint }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </Card>
      </section>
    </template>

    <!-- Calibration History -->
    <section>
      <Card :class-name="'p-2'">
        <template #body>
          <div class="flex items-center justify-between mb-3 pb-3 border-b border-gray-100">
            <div class="flex items-center gap-2">
              <div class="bg-category-3/10 p-1.5 rounded">
                <BaseIcon name="calendar" :size="16" class="text-category-3" />
              </div>
              <div>
                <p class="font-semibold text-sm text-gray-800">Calibration History</p>
                <p class="text-xs text-gray-400 font-light">Historical calibration records</p>
              </div>
            </div>
          </div>
          <DataTable
            :headers="CALIBRATION_HISTORY_TABLE_HEADERS"
            :data="calibrations"
            show-pagination
            :current-page="calibrationPage"
            :total-pages="calibrationMeta?.totalPages ?? 1"
            :items-per-page="CALIBRATION_HISTORY_PER_PAGE"
            :total-items="calibrationMeta?.totalResults ?? calibrations.length"
            :loading="isCalibrationsLoading"
            @page-change="loadCalibrations"
          >
            <template #cell-parameterChanges="{ row }">
              <ul v-if="row.parameterChanges.length" class="flex flex-col gap-0.5 text-xs">
                <li v-for="change in row.parameterChanges" :key="change.key">
                  <span class="text-gray-500">{{ change.label }}:</span>
                  {{ change.previous }}{{ change.unit }}
                  <span class="text-gray-400">→</span>
                  <span class="font-semibold text-warning">
                    {{ change.calibrated }}{{ change.unit }}
                  </span>
                </li>
              </ul>
              <span v-else class="text-xs text-gray-400">No parameter changed</span>
            </template>

            <template #cell-status="{ row }">
              <BaseBadge
                v-if="row.status"
                :variant="getStatusVariant(row.status)"
                :text="row.status"
              />
              <span v-else class="text-gray-400">—</span>
            </template>
          </DataTable>
        </template>
      </Card>
    </section>
  </div>
</template>
