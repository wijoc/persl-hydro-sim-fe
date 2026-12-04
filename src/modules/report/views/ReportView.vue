<script setup lang="ts">
import {
  ref,
  computed,
  onMounted,
  onBeforeUnmount,
  watch,
  nextTick,
  type ComponentPublicInstance,
} from 'vue'
import { isAxiosError } from 'axios'

import type { ReportConfiguration, ReportSectionKey } from '@/modules/report/types/report'
import type { SelectOption } from '@/core/types/api_common'
import { formatDate } from '@/core/utils/date'
import { downloadBlob, formatFileSize, toSafeFileName } from '@/core/utils/file'

import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseSearchSelect from '@/core/components/atoms/BaseSearchSelect.vue'

import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import LabeledCheckbox from '@/core/components/molecules/form/LabeledCheckbox.vue'
import LabeledRadio from '@/core/components/molecules/form/LabeledRadio.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'

import { useToast } from '@/core/composables/useToast'
import { useAuthStore } from '@/modules/auth/stores/AuthStore'
import { PERMISSIONS } from '@/modules/auth/types/permissions'

import { useBasinStore } from '@/modules/basin/stores/BasinStore'
import { renderBasinMapImage } from '@/modules/basin/utils/basinMapImage'

import { useProjectStore, type ProjectOptionItem } from '@/modules/project/stores/ProjectStore'

import { REPORT_FORMATS, REPORT_SECTIONS } from '@/modules/report/types/constants'
import {
  fetchDownloadReport,
  fetchGenerateReport,
  fetchReportOverview,
  type ReportOverview,
} from '@/modules/report/types/api'
import { mapToReportGenerateRequest } from '@/modules/report/types/mapper'
import {
  validateReportForm,
  type ReportForm,
  type ReportFormErrors,
} from '@/modules/report/utils/reportValidation'

interface props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<props>(), {
  title: 'Report Generation',
  description: 'Configure and export simulation reports',
})

/** Basin options come from the basin store (cached, fetched when missing or expired) */
const basinStore = useBasinStore()
const basinOptions = computed<SelectOption<string>[]>(() => basinStore.options)

const loadBasinOptions = async () => {
  try {
    await basinStore.getBasinOptions()
  } catch (error) {
    console.error('Failed to fetch basin options:', error)
  }
}

/** Project options depend on the selected basin, cached per basin in the project store */
const projectStore = useProjectStore()
const projectOptions = ref<ProjectOptionItem[]>([])
const isLoadingProjects = ref(false)

const loadProjectsForBasin = async (basinId: string) => {
  projectOptions.value = []
  if (!basinId) return

  isLoadingProjects.value = true
  try {
    projectOptions.value = await projectStore.getProjectsByBasin(basinId)
  } catch (error) {
    console.error(`Failed to fetch projects for basin ${basinId}:`, error)
  } finally {
    isLoadingProjects.value = false
  }
}

const selectedBasin = ref('')
const selectedProject = ref('')

/** Map image of the selected basin, sent with the report (required for PDF) */
const mapImage = ref<Blob | null>(null)

/** Object URL so the preview <img> can show the image file;
 * released when replaced or on leave */
const mapImageUrl = ref('')

watch(mapImage, (image) => {
  if (mapImageUrl.value) URL.revokeObjectURL(mapImageUrl.value)
  mapImageUrl.value = image ? URL.createObjectURL(image) : ''
})

onBeforeUnmount(() => {
  if (mapImageUrl.value) URL.revokeObjectURL(mapImageUrl.value)
})
const isRenderingMap = ref(false)
const mapImageError = ref('')

/** Basin being rendered,
 * a slow render for an old basin cannot overwrite the new one */
let renderingBasinId = ''

const renderMapForBasin = async (basinId: string) => {
  mapImage.value = null
  mapImageError.value = ''
  renderingBasinId = basinId
  if (!basinId) return

  isRenderingMap.value = true
  try {
    const basin = await basinStore.getBasinDetail(basinId)
    const image = await renderBasinMapImage(basin)
    if (renderingBasinId !== basinId) return

    mapImage.value = image
    if (!image) {
      mapImageError.value = 'This basin has no boundary or center coordinate to draw.'
    }
  } catch (error) {
    console.error(`Failed to render map for basin ${basinId}:`, error)
    if (renderingBasinId === basinId) {
      mapImageError.value = 'Could not create the map image.'
    }
  } finally {
    if (renderingBasinId === basinId) {
      isRenderingMap.value = false
    }
  }
}

watch(selectedBasin, (basinId) => {
  selectedProject.value = ''
  loadProjectsForBasin(basinId)
  renderMapForBasin(basinId)
})

onMounted(() => {
  loadBasinOptions()
})

/** Every section starts checked */
const createDefaultSections = (): Record<ReportSectionKey, boolean> => {
  const sections = {} as Record<ReportSectionKey, boolean>
  for (const section of REPORT_SECTIONS) {
    sections[section.key] = true
  }
  return sections
}

const reportConfiguration = ref<ReportConfiguration>({
  reportName: '',
  sections: createDefaultSections(),
  format: 'pdf',
})

/** Checked sections, kept in report order */
const selectedSections = computed(() =>
  REPORT_SECTIONS.filter((section) => reportConfiguration.value.sections[section.key]),
)

/** Preview section elements, used to scroll to a section when it is turned on */
const sectionElements: Partial<Record<ReportSectionKey, HTMLElement>> = {}

const setSectionElement = (
  key: ReportSectionKey,
  element: Element | ComponentPublicInstance | null,
) => {
  if (element instanceof HTMLElement) {
    sectionElements[key] = element
  } else {
    delete sectionElements[key]
  }
}

const setSection = async (key: ReportSectionKey, checked: boolean) => {
  reportConfiguration.value.sections[key] = checked
  if (!checked) return

  await nextTick()
  sectionElements[key]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

const setAllSections = (checked: boolean) => {
  for (const section of REPORT_SECTIONS) {
    reportConfiguration.value.sections[section.key] = checked
  }
}

/** Preview header values */
const selectedProjectLabel = computed(() => {
  const project = projectOptions.value.find((option) => option.value === selectedProject.value)
  return project ? project.label : ''
})

/** Report name used when the user leaves the name empty */
const defaultReportName = computed(() => {
  if (selectedProjectLabel.value) {
    return `${selectedProjectLabel.value} Report`
  }
  return 'Untitled Report'
})

const previewReportName = computed(
  () => reportConfiguration.value.reportName || defaultReportName.value,
)

const previewBasinName = computed(() => {
  const basin = basinOptions.value.find((option) => option.value === selectedBasin.value)
  return basin ? basin.label : 'No basin selected'
})

const previewProjectName = computed(() => selectedProjectLabel.value || 'No project selected')

/** Hint under the project field, explaining why it is empty or disabled */
const projectHint = computed(() => {
  if (!selectedBasin.value) return 'Select a basin first to see its projects.'
  if (isLoadingProjects.value) return 'Loading projects...'
  if (projectOptions.value.length === 0) return 'No projects found in this basin.'
  return ''
})

/** Everything the generate request is built from */
const reportForm = computed<ReportForm>(() => ({
  projectId: selectedProject.value,
  ...reportConfiguration.value,
  mapImage: mapImage.value,
}))

/** Errors returned by the API (422),
 * cleared as soon as the user changes the form */
const serverErrors = ref<ReportFormErrors>({})

watch(reportForm, () => {
  serverErrors.value = {}
})

/** What each field shows :
 * the client-side error first,
 * otherwise the API error */
const errors = computed(
  (): ReportFormErrors => ({
    ...serverErrors.value,
    ...validateReportForm(reportForm.value),
  }),
)

const authStore = useAuthStore()
const hasCreatePermission = computed(() => authStore.hasPermission(PERMISSIONS.reportCreate))

const canGenerate = computed(() => {
  if (isRenderingMap.value) return false
  return Object.keys(validateReportForm(reportForm.value)).length === 0
})

/** Why the report cannot be generated yet, shown in the export bar */
const blockingMessage = computed(() => {
  if (isRenderingMap.value) return 'Preparing the map image...'
  const messages = Object.values(errors.value)
  if (errors.value.mapImage && mapImageError.value) {
    messages.push(mapImageError.value)
  }
  return messages.join(' • ')
})

/** Generate the report (fetch POST Method)
 * then download its file (fetrch GET Method) */
const { addToast } = useToast()
const isGenerating = ref(false)

/** Fetches the report file (GET) and saves it in the browser */
const saveReportFile = async (report: Pick<ReportOverview, 'uid' | 'name' | 'format'>) => {
  const file = await fetchDownloadReport({ reportId: report.uid })
  downloadBlob(file, `${toSafeFileName(report.name, 'report')}.${report.format}`)
}

const downloadGeneratedReport = async (report: Pick<ReportOverview, 'uid' | 'name' | 'format'>) => {
  try {
    await saveReportFile(report)
    addToast('Report generated and downloaded.', 'success')
  } catch (error) {
    console.error('Failed to download report:', error)
    addToast(
      'Report was generated, but the download failed. You can download it from Report History.',
      'warning',
      5000,
    )
  }
}

const generateReport = async () => {
  if (isGenerating.value || !canGenerate.value) return

  isGenerating.value = true
  serverErrors.value = {}
  try {
    const request = mapToReportGenerateRequest(reportForm.value)
    const response = await fetchGenerateReport(request)

    /** New report shows up in the history right away */
    loadReportHistory(request.projectId)
    await downloadGeneratedReport(response.data)
  } catch (error) {
    console.error('Failed to generate report:', error)

    const responseData = isAxiosError(error) ? error.response?.data : undefined
    const apiErrors: Record<string, string[]> = responseData?.errors || {}

    const fieldErrors: ReportFormErrors = {}
    for (const [key, messages] of Object.entries(apiErrors)) {
      fieldErrors[key as keyof ReportForm] = messages[0] || 'Invalid value'
    }
    serverErrors.value = fieldErrors

    /** Axios cancels the request itself when tomeout */
    if (isAxiosError(error) && error.code === 'ECONNABORTED') {
      addToast('Generating the report took too long. Please try again.', 'danger', 5000)
      return
    }

    addToast(
      responseData?.message || 'Failed to generate report. Please try again.',
      'danger',
      5000,
    )
  } finally {
    isGenerating.value = false
  }
}

const previewFormatLabel = computed(() => {
  const format = REPORT_FORMATS.find((option) => option.value === reportConfiguration.value.format)
  return format ? format.label : ''
})

const generatedDate = formatDate(new Date().toISOString())

/** Placeholder rows for the preview tables */
const previewMetrics = ['NSE', 'R²', 'RMSE', 'PBIAS']
const previewPeriods = ['January', 'February', 'March', '...', 'December']

/** Reports already generated for the selected project */
const reportHistory = ref<ReportOverview[]>([])
const isLoadingHistory = ref(false)
const historyError = ref('')

/** Project being loaded,
 * a slow response for an old project cannot overwrite the new one */
let historyProjectId = ''

const loadReportHistory = async (projectId: string) => {
  historyProjectId = projectId
  historyError.value = ''
  if (!projectId) {
    reportHistory.value = []
    return
  }

  isLoadingHistory.value = true
  try {
    const reports = await fetchReportOverview({ projectId })
    if (historyProjectId !== projectId) return
    reportHistory.value = reports
  } catch (error) {
    console.error(`Failed to fetch report history for project ${projectId}:`, error)
    if (historyProjectId === projectId) {
      reportHistory.value = []
      historyError.value = 'Could not load the report history.'
    }
  } finally {
    if (historyProjectId === projectId) {
      isLoadingHistory.value = false
    }
  }
}

watch(selectedProject, (projectId) => {
  loadReportHistory(projectId)
})

/** Report whose file is being downloaded, so its button shows progress */
const downloadingReportId = ref('')

const downloadHistoryReport = async (report: ReportOverview) => {
  if (downloadingReportId.value) return

  downloadingReportId.value = report.uid
  try {
    await saveReportFile(report)
  } catch (error) {
    console.error(`Failed to download report ${report.uid}:`, error)
    addToast('Failed to download the report. Please try again.', 'danger', 5000)
  } finally {
    downloadingReportId.value = ''
  }
}
</script>

<template>
  <div class="dashboard-content">
    <PageHeader :title="props.title" :description="props.description" />

    <!-- Filter Section -->
    <section>
      <Card>
        <template #body>
          <div class="mb-3">
            <h3>Report Details</h3>
            <span class="text-xs text-gray-500">
              Choose the project to report on and give the report a name.
            </span>
          </div>

          <div class="flex flex-col md:flex-row md:items-start gap-3 w-full">
            <LabeledSelect
              v-model="selectedBasin"
              label="Basin"
              required
              :options="basinOptions"
              :option-default="'Select Basin'"
              :label-layout="'stacked'"
              :wrapper-class="'w-full md:w-4/12'"
              :input-class="'w-full h-10'"
            />
            <div class="flex flex-col gap-2 w-full md:w-8/12">
              <label class="text-sm font-medium text-gray-700">
                Project
                <span class="text-destructive ml-0.5">*</span>
              </label>
              <BaseSearchSelect
                v-model="selectedProject"
                :options="projectOptions"
                :disabled="!selectedBasin || isLoadingProjects"
                placeholder="Search project..."
                :class-name="'w-full h-10'"
              />

              <span
                v-if="serverErrors.projectId"
                class="text-xs leading-4 min-h-4 text-destructive"
              >
                {{ serverErrors.projectId }}
              </span>
              <span v-else class="text-xs leading-4 min-h-4 text-gray-500">{{ projectHint }}</span>
            </div>
          </div>
          <LabeledInput
            v-model="reportConfiguration.reportName"
            label="Report Name"
            type="text"
            wrapper-class="w-full mt-3"
            input-class="w-full"
            :invalid="!!errors.reportName"
            :input-attributes="{
              id: 'report-name',
              placeholder: defaultReportName,
            }"
          />
          <span v-if="errors.reportName" class="text-xs text-destructive">
            {{ errors.reportName }}
          </span>
          <span v-else class="text-xs text-gray-500">
            Leave empty to use "{{ defaultReportName }}".
          </span>
        </template>
      </Card>
    </section>

    <!-- Report Section -->
    <section class="flex flex-col lg:flex-row gap-2 lg:items-start">
      <Card
        class-name="w-full lg:w-4/12 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto"
      >
        <template #body>
          <div class="flex items-center justify-between mb-3">
            <div class="flex flex-col">
              <h3>Report Sections</h3>
              <span v-if="errors.sections" class="text-xs text-destructive">
                {{ errors.sections }}
              </span>
              <span v-else class="text-xs text-gray-500">
                {{ selectedSections.length }} of {{ REPORT_SECTIONS.length }} selected
              </span>
            </div>
            <div class="flex gap-2 text-xs">
              <button
                type="button"
                class="text-primary hover:underline"
                @click="setAllSections(true)"
              >
                Select all
              </button>
              <span class="text-gray-300">|</span>
              <button
                type="button"
                class="text-gray-500 hover:underline"
                @click="setAllSections(false)"
              >
                Clear
              </button>
            </div>
          </div>

          <div
            class="flex flex-col gap-1 divide-y-1 divide-gray-100 px-2 pb-3 mb-3 border-b-1 border-gray-300"
          >
            <LabeledCheckbox
              v-for="section in REPORT_SECTIONS"
              :key="section.key"
              :id="`input-checkbox-${section.key}`"
              :label="section.label"
              :description="section.description"
              :model-value="reportConfiguration.sections[section.key]"
              @update:model-value="setSection(section.key, $event)"
              :wrapper-class="'gap-3 pb-2'"
              :checkbox-class="'w-4'"
            />
          </div>

          <h3 class="mb-3">Report Format</h3>

          <div class="grid grid-cols-2 gap-2">
            <LabeledRadio
              v-for="format in REPORT_FORMATS"
              :key="format.value"
              :id="`input-radio-${format.value}`"
              name="reportFormat"
              :value="format.value"
              :label="format.label"
              :description="format.description"
              v-model="reportConfiguration.format"
              :wrapper-class="
                reportConfiguration.format === format.value
                  ? 'gap-3 p-2 rounded-lg border-1 border-primary bg-accent'
                  : 'gap-3 p-2 rounded-lg border-1 border-gray-200 hover:border-gray-300'
              "
              :radio-class="'w-4'"
            />
          </div>
          <span v-if="errors.format" class="block mt-2 text-xs text-destructive">
            {{ errors.format }}
          </span>
        </template>
      </Card>

      <Card class-name="w-full lg:w-8/12">
        <template #body>
          <div class="flex items-center justify-between mb-3">
            <h3>Report Preview</h3>
            <span class="text-xs text-gray-500">
              {{ selectedSections.length }} sections • {{ previewFormatLabel }}
            </span>
          </div>

          <!-- Preview note -->
          <div
            class="flex items-start gap-2 mb-3 px-3 py-2 text-xs text-gray-600 bg-gray-50 border-1 border-gray-200 rounded-lg"
          >
            <BaseIcon
              name="info-circle"
              width="16"
              height="16"
              class-name="shrink-0 text-primary"
            />
            <span>
              This is only a preview. In the generated report, sections may be paginated
              automatically, so page breaks can differ from what is shown here.
            </span>
          </div>

          <div class="p-5 bg-gray-100 border-1 border-gray-300 rounded-xl">
            <div class="bg-white px-10 pt-8 pb-6 w-full rounded-lg shadow-sm">
              <!-- Header -->
              <div
                class="flex flex-col gap-1 justify-center items-center border-b-1 border-gray-200 pb-3 mb-3 text-center"
              >
                <h1 class="text-xl font-bold">{{ previewReportName }}</h1>
                <h3 class="font-medium">{{ previewProjectName }}</h3>
                <span class="text-xs font-light">
                  {{ previewBasinName }} • Generated on {{ generatedDate }}
                </span>
              </div>

              <!-- Empty state -->
              <div
                v-if="selectedSections.length === 0"
                class="py-16 flex flex-col items-center gap-2 text-gray-400"
              >
                <BaseIcon name="file-report" width="32" height="32" />
                <span class="text-sm">Select a report section to see it here.</span>
              </div>

              <!-- Sections, in report order -->
              <div
                v-for="section in selectedSections"
                :key="section.key"
                :ref="(element) => setSectionElement(section.key, element)"
                class="group pb-3 mb-3 border-b-1 border-gray-200 last:border-b-0 last:mb-0"
              >
                <div class="flex items-center justify-between mb-2">
                  <h2 class="font-medium text-md">{{ section.label }}</h2>
                  <button
                    type="button"
                    class="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 text-xs text-gray-500 hover:text-red-600 transition-opacity"
                    :title="`Remove ${section.label}`"
                    @click="setSection(section.key, false)"
                  >
                    Remove
                  </button>
                </div>

                <!-- Summary -->
                <p v-if="section.key === 'summary'" class="text-sm font-light">
                  Executive summary of the simulation results and key metrics for
                  {{ previewProjectName }}.
                </p>

                <!-- Parameter -->
                <ol v-else-if="section.key === 'parameter'" class="text-sm font-light">
                  <li>Method : -</li>
                  <li>Area : -</li>
                  <li>Runoff Coefficient : -</li>
                  <li>Resolution : -</li>
                  <li>Period : -</li>
                </ol>

                <!-- Project Structure -->
                <ul
                  v-else-if="section.key === 'projectStructure'"
                  class="text-sm font-light flex flex-col gap-1"
                >
                  <li>Basin : {{ previewBasinName }}</li>
                  <li class="pl-4">Project : {{ previewProjectName }}</li>
                  <li class="pl-8">Dataset : -</li>
                  <li class="pl-8">Methods : -</li>
                </ul>

                <!-- Tables -->
                <table
                  v-else-if="section.key === 'regressionMetric'"
                  class="w-full text-sm font-light border-1 border-gray-200"
                >
                  <thead class="bg-gray-50">
                    <tr>
                      <th class="text-left px-2 py-1 font-medium">Metric</th>
                      <th class="text-left px-2 py-1 font-medium">Calibration</th>
                      <th class="text-left px-2 py-1 font-medium">Validation</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="metric in previewMetrics"
                      :key="metric"
                      class="border-t-1 border-gray-200"
                    >
                      <td class="px-2 py-1">{{ metric }}</td>
                      <td class="px-2 py-1">-</td>
                      <td class="px-2 py-1">-</td>
                    </tr>
                  </tbody>
                </table>

                <table
                  v-else-if="section.key === 'periodicFlowBreakdownTable'"
                  class="w-full text-sm font-light border-1 border-gray-200"
                >
                  <thead class="bg-gray-50">
                    <tr>
                      <th class="text-left px-2 py-1 font-medium">Period</th>
                      <th class="text-left px-2 py-1 font-medium">Mean (m³/s)</th>
                      <th class="text-left px-2 py-1 font-medium">Min (m³/s)</th>
                      <th class="text-left px-2 py-1 font-medium">Max (m³/s)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="period in previewPeriods"
                      :key="period"
                      class="border-t-1 border-gray-200"
                    >
                      <td class="px-2 py-1">{{ period }}</td>
                      <td class="px-2 py-1">-</td>
                      <td class="px-2 py-1">-</td>
                      <td class="px-2 py-1">-</td>
                    </tr>
                  </tbody>
                </table>

                <table
                  v-else-if="section.key === 'rawTimeseriesData'"
                  class="w-full text-sm font-light border-1 border-gray-200"
                >
                  <thead class="bg-gray-50">
                    <tr>
                      <th class="text-left px-2 py-1 font-medium">Date</th>
                      <th class="text-left px-2 py-1 font-medium">Rainfall (mm)</th>
                      <th class="text-left px-2 py-1 font-medium">Observed (m³/s)</th>
                      <th class="text-left px-2 py-1 font-medium">Simulated (m³/s)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="row in 3" :key="row" class="border-t-1 border-gray-200">
                      <td class="px-2 py-1">-</td>
                      <td class="px-2 py-1">-</td>
                      <td class="px-2 py-1">-</td>
                      <td class="px-2 py-1">-</td>
                    </tr>
                  </tbody>
                </table>

                <!-- GIS Map: the same image that is sent with the report -->
                <template v-else-if="section.key === 'gisMap'">
                  <img
                    v-if="mapImageUrl && !isRenderingMap"
                    :src="mapImageUrl"
                    :alt="`Map of ${previewBasinName}`"
                    class="w-full rounded border-1 border-gray-200"
                  />
                  <div
                    v-else
                    class="h-48 w-full bg-gray-100 rounded flex items-center justify-center text-sm"
                    :class="mapImageError ? 'text-destructive' : 'text-gray-500'"
                  >
                    <template v-if="isRenderingMap">Preparing the map image...</template>
                    <template v-else-if="mapImageError">{{ mapImageError }}</template>
                    <template v-else>Select a basin to see its map.</template>
                  </div>
                </template>

                <!-- Charts -->
                <div
                  v-else
                  class="h-48 w-full bg-gray-100 rounded flex items-center justify-center text-sm text-gray-500"
                >
                  {{ section.label }} Placeholder
                </div>
              </div>
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- Action Section -->
    <section class="flex">
      <Card class-name="flex-1">
        <template #body>
          <div
            class="w-full flex flex-col sm:flex-row gap-3 sm:items-center justify-between px-3 py-2"
          >
            <div class="flex flex-col gap-1">
              <template v-if="canGenerate">
                <h2 class="font-medium">Ready to Export</h2>
                <span class="text-sm font-light">
                  {{ previewReportName }} • {{ selectedSections.length }} sections •
                  {{ previewFormatLabel }}
                </span>
              </template>
              <template v-else>
                <h2 class="font-medium">Almost there</h2>
                <span class="text-sm font-light">
                  {{ blockingMessage }}
                </span>
              </template>
            </div>
            <div class="flex gap-2 justify-end">
              <BaseButton
                v-if="hasCreatePermission"
                :label="isGenerating ? 'Generating...' : 'Generate Report'"
                :icon="'download'"
                :attributes="{ disabled: !canGenerate || isGenerating }"
                @click="generateReport"
              />
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- History Section -->
    <section class="flex">
      <Card class-name="flex-1">
        <template #body>
          <div class="w-full flex flex-col px-3">
            <h2 class="font-medium mb-3 pb-3 border-b-1 border-gray-200">Report History</h2>
            <div
              v-if="!selectedProject"
              class="py-8 flex flex-col items-center gap-2 text-gray-400"
            >
              <BaseIcon name="file-report" width="32" height="32" />
              <span class="text-sm">Select a project to see its reports.</span>
            </div>
            <div
              v-else-if="isLoadingHistory && reportHistory.length === 0"
              class="py-8 text-center text-sm text-gray-400"
            >
              Loading reports...
            </div>
            <div
              v-else-if="historyError"
              class="py-8 flex flex-col items-center gap-3 text-sm text-gray-500"
            >
              <span>{{ historyError }}</span>
              <BaseButton
                label="Retry"
                color="outline-primary"
                size="sm"
                @click="loadReportHistory(selectedProject)"
              />
            </div>
            <div
              v-else-if="reportHistory.length === 0"
              class="py-8 flex flex-col items-center gap-2 text-gray-400"
            >
              <BaseIcon name="file-report" width="32" height="32" />
              <span class="text-sm">No reports generated for this project yet.</span>
            </div>
            <template v-else>
              <div
                class="w-full flex flex-col border-b-1 border-gray-200 pb-3 mb-3 items-center last:border-b-0 last:mb-0"
                v-for="report in reportHistory"
                :key="report.uid"
              >
                <div class="w-full flex justify-between items-center gap-3">
                  <div class="flex gap-2 items-center min-w-0">
                    <div class="p-1.5 bg-accent border-1 border-primary rounded-lg shrink-0">
                      <BaseIcon
                        name="file-report"
                        width="24"
                        height="24"
                        class-name="text-primary"
                      />
                    </div>
                    <div class="flex flex-col gap-1 min-w-0">
                      <h5 class="font-medium text-sm truncate">{{ report.name }}</h5>
                      <span class="text-xs text-gray-500"
                        >{{ report.format.toUpperCase() }} • {{ formatFileSize(report.fileSize) }}
                      </span>
                    </div>
                  </div>
                  <BaseButton
                    :label="downloadingReportId === report.uid ? 'Downloading...' : 'Download'"
                    :icon="'download'"
                    :color="'outline-primary'"
                    size="sm"
                    class-name="gap-2 shrink-0"
                    :attributes="{ disabled: !!downloadingReportId }"
                    @click="downloadHistoryReport(report)"
                  />
                </div>
              </div>
            </template>
          </div>
        </template>
      </Card>
    </section>
  </div>
</template>
