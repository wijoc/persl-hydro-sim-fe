<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { isAxiosError } from 'axios'

import Chart from 'chart.js/auto'

import type { ButtonGroupItem, variant } from '@/core/types/type_common'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'

import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import SummaryWidgetCard from '@/core/components/molecules/display/SummaryWidgetCard.vue'
import Tabs from '@/core/components/molecules/navigation/Tabs.vue'
import TabsPill from '@/core/components/molecules/navigation/TabsPill.vue'
import Card from '@/core/components/molecules/display/Card.vue'

import DataTable from '@/core/components/organisms/DataTable.vue'

import {
  fetchProject,
  fetchProjectDetailMetric,
  fetchRunProjectSimulation,
  fetchProjectDetailStructured,
  fetchProjectDetailSimulation,
  fetchSimulationDetail,
  fetchCalibrationSimulation,
} from '@/modules/project/types/api'
import type {
  ProjectDetailResponse,
  ProjectDetailMetricsResponse,
  MetricResponse,
  RegressionMetricKey,
} from '@/modules/project/types/api'
import {
  mapToProjectDetailStructuredList,
  mapToProjectParameters,
} from '@/modules/project/types/mapper'
import { toNumber, formatNumber } from '@/core/utils/number'
import { useProjectStore } from '@/modules/project/stores/ProjectStore'
import { useToast } from '@/core/composables/useToast'

import { METHOD_LABELS, type Methods } from '@/core/types/constant'

import type {
  ProjectDetailStructured,
  ProjectDetailSimulation,
  StructuredMethodMetrics,
  ProjectParameters,
} from '@/modules/project/types/project'
import {
  SIMULATION_TABLE_HEADERS,
  STRUCTURE_TABLE_HEADERS,
  STRUCTURE_METRIC_KEYS,
  REGRESSION_METRIC_DECIMALS,
  isProjectEditable,
  canRunProjectSimulation,
  canCreateCalibration,
  CALIBRATION_NOT_ALLOWED_MESSAGE,
} from '@/modules/project/types/constants'

import ProjectNavigation from '@/modules/project/components/organism/ProjectNavigation.vue'
import SimulationResultSection from '@/modules/project/components/organism/SimulationResultSection.vue'
import SimulationParameters from '@/modules/project/components/organism/SimulationParameters.vue'

import { useAuthStore } from '@/modules/auth/stores/AuthStore'
import { PERMISSIONS } from '@/modules/auth/types/permissions'

interface props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<props>(), {
  title: 'Project Detail',
})

const route = useRoute()
const projectStore = useProjectStore()
const project = ref<ProjectDetailResponse | null>(null)
const projectMetrics = ref<ProjectDetailMetricsResponse | null>(null)
const isLoading = ref(true)

type MetricKey = 'nse' | 'rmse' | 'pbias' | 'coefficientOfDetermination'

const activeMetricTab = ref<string>('nse')
const fjMockCanvas = ref<HTMLCanvasElement | null>(null)
const nrecaCanvas = ref<HTMLCanvasElement | null>(null)
let fjMockChartInstance: Chart | null = null
let nrecaChartInstance: Chart | null = null

const metricTabs = [
  { id: 'nse', label: 'NSE' },
  { id: 'rmse', label: 'RMSE' },
  { id: 'pbias', label: 'PBIAS' },
  { id: 'coefficientOfDetermination', label: 'Coefficient of Determination' },
]

interface MetricMeta {
  title: string
  shortLabel: string
  borderColor: string
  backgroundGradientStart: string
  backgroundGradientEnd: string
  description: string
  yAxisLabel: string
}

const metricConfigs: Record<MetricKey, MetricMeta> = {
  nse: {
    title: 'Nash-Sutcliffe Efficiency (NSE)',
    shortLabel: 'NSE',
    borderColor: '#009689',
    backgroundGradientStart: 'rgba(0, 150, 137, 0.20)',
    backgroundGradientEnd: 'rgba(0, 150, 137, 0.01)',
    description: 'Measures predictive accuracy against observed mean (ideal is 1.0).',
    yAxisLabel: 'NSE Score',
  },
  rmse: {
    title: 'Root Mean Square Error (RMSE)',
    shortLabel: 'RMSE',
    borderColor: '#6366f1',
    backgroundGradientStart: 'rgba(99, 102, 241, 0.20)',
    backgroundGradientEnd: 'rgba(99, 102, 241, 0.01)',
    description: 'Root mean squared differences between simulated and observed (lower is better).',
    yAxisLabel: 'RMSE Value',
  },
  pbias: {
    title: 'Percent Bias (PBIAS)',
    shortLabel: 'PBIAS',
    borderColor: '#f59e0b',
    backgroundGradientStart: 'rgba(245, 158, 11, 0.20)',
    backgroundGradientEnd: 'rgba(245, 158, 11, 0.01)',
    description:
      'Measures average tendency of simulated values to be larger or smaller than observed (ideal is 0.0%).',
    yAxisLabel: 'PBIAS (%)',
  },
  coefficientOfDetermination: {
    title: 'Coefficient of Determination (R²)',
    shortLabel: 'R²',
    borderColor: '#0ea5e9',
    backgroundGradientStart: 'rgba(14, 165, 233, 0.20)',
    backgroundGradientEnd: 'rgba(14, 165, 233, 0.01)',
    description: 'Proportion of variance explained by model simulation (ranges from 0.0 to 1.0).',
    yAxisLabel: 'R² Score',
  },
}

const activeMetricConfig = computed(() => {
  return metricConfigs[activeMetricTab.value as MetricKey] || metricConfigs.nse
})

const hasFjMock = computed(() => !!projectMetrics.value?.metrics?.['fj-mock'])
const hasNreca = computed(() => !!projectMetrics.value?.metrics?.nreca)
const hasAnyMethodMetrics = computed(() => hasFjMock.value || hasNreca.value)

const extractMetricData = (metricList?: MetricResponse[]): MetricResponse[] => {
  if (!metricList || !Array.isArray(metricList)) return []
  const valid = metricList.filter(
    (item) => item && item.value !== null && item.value !== undefined && item.value !== '',
  )

  /** Sort chronologically ascending for line charts */
  return [...valid].sort((a, b) => {
    if (a.date && b.date) {
      return new Date(a.date).getTime() - new Date(b.date).getTime()
    }
    return 0
  })
}

interface MethodMetricSummary {
  latest: number
  min: number
  max: number
  avg: number
  totalRuns: number
}

const calculateMetricStats = (items: MetricResponse[]): MethodMetricSummary | null => {
  if (!items.length) return null

  const numbers = items.map((i) => Number(i.value)).filter((n) => !isNaN(n))
  if (!numbers.length) return null

  const latest = numbers[numbers.length - 1]
  if (latest === undefined) return null

  const min = Math.min(...numbers)
  const max = Math.max(...numbers)
  const avg = numbers.reduce((acc, curr) => acc + curr, 0) / numbers.length

  return {
    latest: Number(latest.toFixed(4)),
    min: Number(min.toFixed(4)),
    max: Number(max.toFixed(4)),
    avg: Number(avg.toFixed(4)),
    totalRuns: numbers.length,
  }
}

const fjMockMetricDataList = computed(() => {
  if (!projectMetrics.value?.metrics?.['fj-mock']) return []
  return extractMetricData(
    projectMetrics.value.metrics['fj-mock'][activeMetricTab.value as MetricKey],
  )
})
const hasFjMockData = computed(() => fjMockMetricDataList.value.length > 0)
const fjMockStats = computed(() => calculateMetricStats(fjMockMetricDataList.value))

const nrecaMetricDataList = computed(() => {
  if (!projectMetrics.value?.metrics?.nreca) return []
  return extractMetricData(projectMetrics.value.metrics.nreca[activeMetricTab.value as MetricKey])
})
const hasNrecaData = computed(() => nrecaMetricDataList.value.length > 0)
const nrecaStats = computed(() => calculateMetricStats(nrecaMetricDataList.value))

const renderMethodChart = (
  canvas: HTMLCanvasElement | null,
  currentInstance: Chart | null,
  items: MetricResponse[],
  methodLabel: string,
): Chart | null => {
  if (!canvas) return null

  if (currentInstance) {
    currentInstance.destroy()
  }

  if (!items.length) return null

  const config = activeMetricConfig.value
  const labels = items.map((item, idx) => item.date || item.simulationName || `Run #${idx + 1}`)
  const values = items.map((item) => Number(item.value))

  const ctx = canvas.getContext('2d')
  let bgFill: string | CanvasGradient = config.backgroundGradientStart
  if (ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 220)
    gradient.addColorStop(0, config.backgroundGradientStart)
    gradient.addColorStop(1, config.backgroundGradientEnd)
    bgFill = gradient
  }

  return new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: `${methodLabel} - ${config.shortLabel}`,
          data: values,
          borderColor: config.borderColor,
          backgroundColor: bgFill,
          borderWidth: 2.5,
          tension: 0.35,
          fill: true,
          pointBackgroundColor: '#ffffff',
          pointBorderColor: config.borderColor,
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          padding: 10,
          cornerRadius: 6,
          titleFont: {
            family: 'Inter, sans-serif',
            size: 12,
            weight: 'bold',
          },
          bodyFont: {
            family: 'Inter, sans-serif',
            size: 12,
          },
          callbacks: {
            label: (context) => {
              const val = context.parsed.y
              return ` ${methodLabel} (${config.shortLabel}): ${val !== null ? val : 'N/A'}`
            },
            afterLabel: (context) => {
              const item = items[context.dataIndex]
              const simulationName = item?.simulationName || (item as any)?.simulation_name
              if (simulationName) {
                return `Simulation: ${simulationName}`
              }
              if (item?.simulationUid) {
                return `Simulation ID: ${item.simulationUid}`
              }
              return ''
            },
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          ticks: {
            font: {
              family: 'Inter, sans-serif',
              size: 11,
            },
            color: '#64748b',
          },
        },
        y: {
          grid: {
            color: '#f1f5f9',
          },
          ticks: {
            font: {
              family: 'Inter, sans-serif',
              size: 11,
            },
            color: '#64748b',
          },
          title: {
            display: true,
            text: config.yAxisLabel,
            color: '#94a3b8',
            font: {
              family: 'Inter, sans-serif',
              size: 11,
            },
          },
        },
      },
    },
  })
}

const renderAllCharts = () => {
  if (hasFjMock.value) {
    fjMockChartInstance = renderMethodChart(
      fjMockCanvas.value,
      fjMockChartInstance,
      fjMockMetricDataList.value,
      'FJ Mock',
    )
  }
  if (hasNreca.value) {
    nrecaChartInstance = renderMethodChart(
      nrecaCanvas.value,
      nrecaChartInstance,
      nrecaMetricDataList.value,
      'NRECA',
    )
  }
}

watch(activeMetricTab, () => {
  nextTick(() => {
    renderAllCharts()
  })
})

watch(
  () => projectMetrics.value,
  () => {
    nextTick(() => {
      renderAllCharts()
    })
  },
  { deep: true },
)

onBeforeUnmount(() => {
  if (fjMockChartInstance) {
    fjMockChartInstance.destroy()
    fjMockChartInstance = null
  }
  if (nrecaChartInstance) {
    nrecaChartInstance.destroy()
    nrecaChartInstance = null
  }
})

/** Run Simulation, same flow as the dataset Validate / Normalize actions:
 * shown only when allowed, disabled while running, API message on error, reload after */
const { addToast } = useToast()
const isRunningSimulation = ref(false)

/** Prefer the backend's own message, e.g. "Simulation is already running for this project" */
const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (isAxiosError(error) && error.response?.data?.message) {
    return error.response.data.message
  }
  return `${fallback} Please try again.`
}

const runSimulation = async () => {
  if (!project.value || isRunningSimulation.value) return
  const projectId = project.value.uid
  const projectName = project.value.name

  try {
    isRunningSimulation.value = true
    await fetchRunProjectSimulation(projectId)
    addToast(`Simulation of "${projectName}" started. It runs in the background.`, 'success', 5000)
  } catch (error) {
    console.error('Failed to run simulation:', error)
    addToast(getApiErrorMessage(error, 'Failed to start the simulation.'), 'danger', 5000)
  } finally {
    /** Show the new status, also after an error (it may have changed elsewhere) */
    await loadProjectDetail(projectId)
    isRunningSimulation.value = false
  }
}

const loadProjectDetail = async (projectId: string) => {
  isLoading.value = true
  scenarioMetrics.value = {}
  simulationHistoryPage.value = 1
  loadSimulationResult({ id: projectId, type: 'project', projectId })

  try {
    const [projectData, structuredData, metricData] = await Promise.all([
      fetchProject(projectId),
      fetchProjectDetailStructured(projectId),
      fetchProjectDetailMetric(projectId).catch((error) => {
        console.error('Failed to fetch project metrics:', error)
        return null
      }),
    ])
    project.value = projectData
    projectStore.setCurrentProject(projectData)
    projectStructureData.value = mapToProjectDetailStructuredList(structuredData)
    projectMetrics.value = metricData

    // Not awaited: scenario cards fill in their metrics when they arrive
    const scenarioIds = scenarioCards.value.map((scenario) => scenario.id)
    loadScenarioMetrics(scenarioIds)
  } catch (error) {
    console.error('Failed to fetch project:', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  loadProjectDetail(route.params.id as string)
})

/** Opening a scenario goes from /projects/A to /projects/B.
 * Vue reuses this page for that, so onMounted won't run again. Reload here instead. */
watch(
  () => route.params.id,
  (newId) => {
    if (newId) loadProjectDetail(newId as string)
  },
)

interface StructureContent {
  totalSimulation: number
  totalCalibration: number
  scenarios: ProjectDetailStructured[]
}

/** Loop each structured data
 * Count simulation & calibration by type, collect child scenarios
 * Child scenario content belongs to the scenario, so don't look inside it
 */
const getStructureContent = (nodes: ProjectDetailStructured[]): StructureContent => {
  const projectId = route.params.id as string
  const content: StructureContent = {
    totalSimulation: 0,
    totalCalibration: 0,
    scenarios: [],
  }

  const walk = (list: ProjectDetailStructured[]) => {
    for (const node of list) {
      /** Skip base project */
      const isCurrentProject = node.id === projectId

      if (!isCurrentProject) {
        if (node.type === 'simulation') content.totalSimulation++
        if (node.type === 'calibration') content.totalCalibration++

        /** Child scenario: collect it, skip its children */
        if (node.type === 'scenario') {
          content.scenarios.push(node)
          continue
        }
      }

      if (node.children) walk(node.children)
    }
  }
  walk(nodes)

  return content
}

/** Summary widget values, computed from data that is already loaded (no extra API call) */
const projectSummary = computed(() => {
  const content = getStructureContent(projectStructureData.value)

  /** Set best NSE from all method */
  let bestNse: number | null = null
  const metricsByMethod = projectMetrics.value?.metrics || {}

  for (const methodMetrics of Object.values(metricsByMethod)) {
    const nseList = methodMetrics?.nse || []

    for (const item of nseList) {
      const nse = toNumber(item.value)
      if (nse === null) continue

      if (bestNse === null || nse > bestNse) {
        bestNse = nse
      }
    }
  }

  return {
    totalSimulation: content.totalSimulation,
    totalCalibration: content.totalCalibration,
    totalScenario: content.scenarios.length,
    bestNSEScore: formatNumber(bestNse),
    latestSimulationAt: project.value?.lastSimulationRun || '-',
  }
})

/** Scenario Projects tab */

/** Metrics of each scenario project, keyed by scenario uid */
const scenarioMetrics = ref<Record<string, ProjectDetailMetricsResponse | null>>({})
const isScenarioMetricsLoading = ref(false)

/** Fetch /metrics for every scenario at the same time.
 * A failed request only empties that one card, the others still show. */
const loadScenarioMetrics = async (scenarioIds: string[]) => {
  if (scenarioIds.length === 0) return

  isScenarioMetricsLoading.value = true

  const requests = scenarioIds.map((id) =>
    fetchProjectDetailMetric(id).catch((error) => {
      console.error(`Failed to fetch metrics for scenario ${id}:`, error)
      return null
    }),
  )
  const results = await Promise.all(requests)

  const metricsById: Record<string, ProjectDetailMetricsResponse | null> = {}
  scenarioIds.forEach((id, index) => {
    metricsById[id] = results[index] ?? null
  })
  scenarioMetrics.value = metricsById

  isScenarioMetricsLoading.value = false
}

/** Value of the most recent simulation run, as a display string */
const getLatestMetricValue = (list?: MetricResponse[]): string => {
  const sorted = extractMetricData(list)
  const latest = sorted[sorted.length - 1]
  if (!latest) return formatNumber(null)
  return formatNumber(toNumber(latest.value))
}

interface ScenarioMethodMetrics {
  method: Methods
  label: string
  nse: string
  rmse: string
  pbias: string
  r2: string
}

/** One row per method (FJ Mock, NRECA) that has metrics for this scenario */
const getScenarioMethodMetrics = (scenarioId: string): ScenarioMethodMetrics[] => {
  const metricsByMethod = scenarioMetrics.value[scenarioId]?.metrics
  if (!metricsByMethod) return []

  const rows: ScenarioMethodMetrics[] = []
  const methods = Object.keys(METHOD_LABELS) as Methods[]

  for (const method of methods) {
    const methodMetrics = metricsByMethod[method]
    if (!methodMetrics) continue

    rows.push({
      method,
      label: METHOD_LABELS[method],
      nse: getLatestMetricValue(methodMetrics.nse),
      rmse: getLatestMetricValue(methodMetrics.rmse),
      pbias: getLatestMetricValue(methodMetrics.pbias),
      r2: getLatestMetricValue(methodMetrics.coefficientOfDetermination),
    })
  }

  return rows
}

/** Everything one scenario card needs */
const scenarioCards = computed(() => {
  const scenarios = getStructureContent(projectStructureData.value).scenarios

  return scenarios.map((scenario) => {
    const content = getStructureContent(scenario.children)

    return {
      id: scenario.id,
      name: scenario.name,
      status: scenario.status,
      totalSimulation: content.totalSimulation,
      totalCalibration: content.totalCalibration,
      methodMetrics: getScenarioMethodMetrics(scenario.id),
      openUrl: `/projects/${scenario.id}`,
      // Opens Project Comparison with this scenario already picked as Project 1
      compareUrl: `/comparisons?type=project&basin=${project.value?.basin.uid ?? ''}&project1=${scenario.id}`,
    }
  })
})

const authStore = useAuthStore()
const canRunSimulation = computed(() => authStore.hasPermission(PERMISSIONS.simulationRun))
const canCreateProject = computed(() => authStore.hasPermission(PERMISSIONS.projectCreate))
const canEditProject = computed(() => authStore.hasPermission(PERMISSIONS.projectEdit))
const canReadDataset = computed(() => authStore.hasPermission(PERMISSIONS.datasetRead))

/** Each button is only shown with its permission */
const buttonGroup = computed<ButtonGroupItem[]>(() => {
  const buttons: ButtonGroupItem[] = []

  const dataset = project.value?.dataset

  if (canReadDataset.value && dataset) {
    buttons.push({
      label: 'View Dataset',
      color: 'outline-secondary',
      size: 'sm',
      icon: 'database',
      iconPosition: 'start',
      className: 'gap-2',
      type: 'button',
      asLink: true,
      to: `/datasets/${dataset.uid}`,
    })
  }

  /** Disabled (not hidden) until the project is completed, so the user can see why */
  if (canRunSimulation.value) {
    const isCalibrationAllowed = canCreateCalibration(project.value?.status)

    buttons.push({
      label: 'Create Calibration',
      color: 'outline-secondary',
      size: 'sm',
      icon: 'scan',
      iconPosition: 'start',
      className: isCalibrationAllowed ? 'gap-2' : 'gap-2 opacity-50 cursor-not-allowed',
      type: 'button',
      /** A disabled link can still be clicked, so render a plain button instead */
      asLink: isCalibrationAllowed,
      to: `/projects/${project.value?.uid}/calibrate`,
      disabled: !isCalibrationAllowed,
      title: isCalibrationAllowed ? undefined : CALIBRATION_NOT_ALLOWED_MESSAGE,
    })
  }

  if (canCreateProject.value) {
    buttons.push({
      label: 'Create Scenarios',
      color: 'outline-secondary',
      size: 'sm',
      icon: 'folder',
      iconPosition: 'start',
      className: 'gap-2',
      type: 'button',
      asLink: true,
      to: `/projects/${project.value?.uid}/scenarios/create`,
    })
  }

  /** Ready, running, completed and archived projects are locked, so no Edit button */
  if (canEditProject.value && isProjectEditable(project.value?.status)) {
    buttons.push({
      label: 'Edit',
      color: 'accent',
      size: 'sm',
      icon: 'pencil',
      iconPosition: 'start',
      className: 'gap-2',
      type: 'button',
      asLink: true,
      to: `/projects/${project.value?.uid}/edit`,
    })
  }

  return buttons
})

const activeTab = ref('project-structure')
const tabs = [
  { id: 'project-structure', label: 'Project Structure' },
  { id: 'simulation-history', label: 'Simulation History' },
  { id: 'scenario-projects', label: 'Scenario Projects' },
  { id: 'recent-activity', label: 'Recent activity' },
]

const simulationHistoryTableHeaders = SIMULATION_TABLE_HEADERS

interface SimulationHistoryRow {
  id: string
  name: string
  /** baseline | calibration | scenario */
  type: string
  calibration: string | null
  method: string | null
  status: string | null
  dataset: string | null
  metrics: StructuredMethodMetrics[]
  createdAt: string | null
  /** Project (or scenario) the simulation belongs to */
  _projectId: string
}

/** Every simulation in the structure tree, newest first.
 * Type comes from the closest parent: calibration, scenario, or the project itself (baseline) */
const simulationHistoryRows = computed(() => {
  const rows: SimulationHistoryRow[] = []

  const walk = (
    nodes: ProjectDetailStructured[],
    parent: { type: string; calibrationName: string | null; projectId: string },
  ) => {
    for (const node of nodes) {
      if (node.type === 'simulation') {
        rows.push({
          id: node.id,
          name: node.name,
          type: parent.type,
          calibration: parent.calibrationName,
          method: node.method,
          status: node.status,
          /** Structured data has no dataset, only the base project one is known */
          dataset:
            parent.projectId === route.params.id ? (project.value?.dataset?.name ?? null) : null,
          metrics: node.metrics,
          createdAt: node.date,
          _projectId: parent.projectId,
        })
        continue
      }

      /** Pass down what the children need to know about their parent */
      let childParent = parent
      if (node.type === 'calibration') {
        childParent = { ...parent, type: 'calibration', calibrationName: node.name }
      }
      if (node.type === 'scenario') {
        childParent = { type: 'scenario', calibrationName: null, projectId: node.id }
      }

      if (node.children) walk(node.children, childParent)
    }
  }
  walk(projectStructureData.value, {
    type: 'baseline',
    calibrationName: null,
    projectId: route.params.id as string,
  })

  /** Newest first, rows without a date at the bottom */
  return rows.sort((a, b) => {
    if (!a.createdAt && !b.createdAt) return 0
    if (!a.createdAt) return 1
    if (!b.createdAt) return -1
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })
})

/** Client side pagination */
const SIMULATION_HISTORY_PER_PAGE = 10
const simulationHistoryPage = ref(1)

const simulationHistoryTotalPages = computed(() =>
  Math.max(1, Math.ceil(simulationHistoryRows.value.length / SIMULATION_HISTORY_PER_PAGE)),
)

const simulationHistoryTableData = computed(() => {
  const start = (simulationHistoryPage.value - 1) * SIMULATION_HISTORY_PER_PAGE
  return simulationHistoryRows.value.slice(start, start + SIMULATION_HISTORY_PER_PAGE)
})

const getStatusVariant = (status: string) => {
  const statusMap: Record<string, variant> = {
    completed: 'accent',
    running: 'category-1',
    pending: 'warning',
    draft: 'secondary',
  }
  return statusMap[status] || 'secondary'
}

const getTypeVariant = (status: string) => {
  const statusMap: Record<
    string,
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'primary'
    | 'secondary'
    | 'accent'
    | 'category-1'
    | 'category-2'
    | 'category-3'
    | 'category-4'
    | 'category-5'
    | 'category-6'
    | 'category-7'
  > = {
    baseline: 'primary',
    calibration: 'category-7',
    scenario: 'category-4',
  }
  return statusMap[status] || 'secondary'
}

const structureTableHeaders = STRUCTURE_TABLE_HEADERS

const projectStructureData = ref<ProjectDetailStructured[]>([])

/** _projectId: uid of the project (or scenario) the row belongs to.
 * A calibration needs it to fetch its simulation result. */
const flattenedStructure = computed(() => {
  const result: (ProjectDetailStructured & { _level: number; _projectId: string })[] = []
  const flatten = (nodes: ProjectDetailStructured[], level: number, parentProjectId: string) => {
    for (const node of nodes) {
      /** A project or scenario node is itself the project of its children */
      const isProjectNode = node.type === 'project' || node.type === 'scenario'
      const projectId = isProjectNode ? node.id : parentProjectId

      result.push({ ...node, _level: level, _projectId: projectId })
      if (node._expanded && node.children) {
        flatten(node.children, level + 1, projectId)
      }
    }
  }
  flatten(projectStructureData.value, 0, route.params.id as string)
  return result
})

const toggleNode = (nodeId: string) => {
  const toggle = (nodes: ProjectDetailStructured[]): boolean => {
    for (const node of nodes) {
      if (node.id === nodeId) {
        node._expanded = !node._expanded
        return true
      }
      if (node.children && toggle(node.children)) {
        return true
      }
    }
    return false
  }
  toggle(projectStructureData.value)
}

const getStructureTypeBadge = (type: string) => {
  const map: Record<string, variant> = {
    project: 'category-2',
    simulation: 'category-1',
    calibration: 'category-7',
    scenario: 'category-4',
  }
  return map[type] || 'secondary'
}

const getStructureTypeIcon = (type: string) => {
  const map: Record<string, { name: any; class: string }> = {
    project: { name: 'layer', class: 'text-category-2' },
    simulation: { name: 'pulse', class: 'text-category-1' },
    calibration: { name: 'scan', class: 'text-category-7' },
    scenario: { name: 'workflow', class: 'text-category-4' },
  }
  return map[type] || { name: 'folder', class: 'text-gray-500' }
}

/** Formatted value of one metric for each method of a row */
const getMetricLines = (metrics: StructuredMethodMetrics[], key: RegressionMetricKey) => {
  return metrics.map((item) => ({
    method: item.method,
    label: item.label,
    value: formatNumber(item[key], REGRESSION_METRIC_DECIMALS[key]),
  }))
}

/** Highest NSE across the methods of a node, null when none */
const getBestNse = (metrics: StructuredMethodMetrics[]): number | null => {
  let best: number | null = null
  for (const item of metrics) {
    if (item.nse === null) continue
    if (best === null || item.nse > best) best = item.nse
  }
  return best
}

/** Derive recent activity from project structure data — no extra API call needed.
 * Flat all nodes (simulations, calibrations, scenarios)
 * sort by date descending. */
const recentActivity = computed(() => {
  const events: {
    id: string
    type: string
    name: string
    status: string | null
    nse: number | null
    date: string | null
  }[] = []

  const collect = (nodes: ProjectDetailStructured[]) => {
    for (const node of nodes) {
      events.push({
        id: node.id,
        type: node.type,
        name: node.name,
        status: node.status ?? null,
        /** Best NSE when a node has several methods */
        nse: getBestNse(node.metrics),
        date: node.date ?? null,
      })
      if (node.children) collect(node.children)
    }
  }
  collect(projectStructureData.value)

  // Sort: items with a date last-edited go first; null-date items fall to the bottom
  return events.sort((a, b) => {
    if (!a.date && !b.date) return 0
    if (!a.date) return 1
    if (!b.date) return -1
    return new Date(b.date).getTime() - new Date(a.date).getTime()
  })
})

const getActivityLabel = (item: {
  type: string
  name: string
  status: string | null
  nse: number | null
}) => {
  if (item.status === 'completed') {
    const nse =
      item.nse !== null ? ` (NSE ${formatNumber(item.nse, REGRESSION_METRIC_DECIMALS.nse)})` : ''
    return `${item.name} completed${nse}`
  }
  if (item.status === 'running') return `${item.name} started`
  if (item.status === 'pending') return `${item.name} queued`
  // No status means it was just created (calibration, scenario, project node)
  const typeLabel = item.type.charAt(0).toUpperCase() + item.type.slice(1)
  return `${typeLabel} '${item.name}' created`
}

const getActivityIconDef = (item: { type: string; status: string | null }) => {
  if (item.status === 'completed')
    return { name: 'check' as any, bg: 'bg-success/10 border-success/30', icon: 'text-success' }
  if (item.status === 'running')
    return { name: 'play' as any, bg: 'bg-primary/10 border-primary/30', icon: 'text-primary' }
  if (item.status === 'pending')
    return { name: 'workflow' as any, bg: 'bg-warning/10 border-warning/30', icon: 'text-warning' }
  return getStructureTypeIcon(item.type)
    ? {
        name: getStructureTypeIcon(item.type).name,
        bg: 'bg-gray-100 border-gray-200',
        icon: getStructureTypeIcon(item.type).class,
      }
    : { name: 'folder' as any, bg: 'bg-gray-100 border-gray-200', icon: 'text-gray-500' }
}

/** Simulation Result State & Handlers */
const simulationResult = ref<ProjectDetailSimulation | null>(null)
const isSimulationResultLoading = ref<boolean>(false)
const simulationResultSectionRef = ref<HTMLElement | null>(null)

/** Simulation Parameters
 * Calibration & simulation results carry their own parameters. The baseline endpoint
 * doesn't, so it uses the parameters of the project it belongs to (Project Detail data). */

/** Parameters of other projects (scenarios), keyed by project uid, so each is fetched once */
const otherProjectParameters = ref<Record<string, ProjectParameters>>({})
const isProjectParametersLoading = ref(false)

/** Project the shown result belongs to: this project or one of its scenarios */
const resultProjectUid = computed(() => {
  return simulationResult.value?.projectUid || (route.params.id as string)
})

/** Parameters of that project, compared against to highlight calibrated values */
const resultProjectParameters = computed<ProjectParameters | null>(() => {
  if (project.value && resultProjectUid.value === project.value.uid) {
    return mapToProjectParameters(project.value.parameters)
  }
  return otherProjectParameters.value[resultProjectUid.value] ?? null
})

/** Parameters to show: the simulation's own, or the project's for a baseline run */
const shownParameters = computed<ProjectParameters | null>(() => {
  if (!simulationResult.value) return null
  return simulationResult.value.parameters ?? resultProjectParameters.value
})

const loadOtherProjectParameters = async (projectUid: string) => {
  const isCurrentProject = projectUid === route.params.id
  const isLoaded = Boolean(otherProjectParameters.value[projectUid])
  if (!projectUid || isCurrentProject || isLoaded) return

  isProjectParametersLoading.value = true
  try {
    const detail = await fetchProject(projectUid)
    otherProjectParameters.value = {
      ...otherProjectParameters.value,
      [projectUid]: mapToProjectParameters(detail.parameters),
    }
  } catch (error) {
    console.error(`Failed to fetch parameters of project ${projectUid}:`, error)
  } finally {
    isProjectParametersLoading.value = false
  }
}

/** A scenario result needs its scenario's parameters */
watch(resultProjectUid, (projectUid) => {
  loadOtherProjectParameters(projectUid)
})

/** Row whose result is shown in the chart (project, scenario, calibration or simulation) */
const selectedResultRowId = ref<string>('')

interface ResultSource {
  id: string
  type: string
  /** Project the row belongs to, needed for calibration */
  projectId: string
}

/** Each row type has its own endpoint */
const fetchResultFor = (source: ResultSource) => {
  if (source.type === 'simulation') {
    return fetchSimulationDetail(source.id)
  }
  if (source.type === 'calibration') {
    return fetchCalibrationSimulation(source.projectId, source.id)
  }
  /** project & scenario */
  return fetchProjectDetailSimulation(source.id)
}

const loadSimulationResult = async (source: ResultSource) => {
  selectedResultRowId.value = source.id
  isSimulationResultLoading.value = true

  try {
    const result = await fetchResultFor(source)

    /** Skip if another row was clicked while this one was loading */
    if (selectedResultRowId.value !== source.id) return
    simulationResult.value = result
  } catch (error) {
    if (selectedResultRowId.value !== source.id) return
    console.error(`Failed to fetch ${source.type} simulation result:`, error)
    simulationResult.value = null
  } finally {
    if (selectedResultRowId.value === source.id) {
      isSimulationResultLoading.value = false
    }
  }
}

const scrollToSimulationResult = () => {
  simulationResultSectionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/** Eye button on Project Structure rows */
const showRowResult = (row: { id: string; type: string; _projectId: string }) => {
  scrollToSimulationResult()
  loadSimulationResult({ id: row.id, type: row.type, projectId: row._projectId })
}

/** Simulations must be completed to have a result, other row types always can be opened */
const canShowRowResult = (row: { type: string; status: string | null }) => {
  if (row.type === 'simulation') return row.status === 'completed'
  return true
}
</script>

<template>
  <div class="dashboard-content">
    <ProjectNavigation />

    <template v-if="project">
      <PageHeader :title="project.name" page-title-class="gap-1">
        <!-- Optional: extra metadata below the description -->
        <template #meta>
          <div class="flex flex-col gap-1 pl-[0.5]">
            <div class="flex gap-3 items-center">
              <div class="flex gap-1 items-center text-gray-500 font-light">
                <BaseIcon name="location" :size="16" />
                <p>{{ project.basin.name }}</p>
              </div>
              <div class="flex gap-1 items-center text-gray-500 font-light">
                <BaseIcon name="layer" :size="16" />
                <p>{{ project.resolution }}</p>
              </div>
              <div class="flex gap-1 items-center text-gray-500 font-light">
                <BaseIcon name="pulse" :size="16" />
                <p>{{ project.methods.join(', ') }}</p>
              </div>
            </div>
            <div v-if="project.dataset" class="flex gap-3 items-center">
              <div class="flex gap-1 items-center text-gray-500 font-light">
                <BaseIcon name="database" :size="16" />
                <p>{{ project.dataset.name }}</p>
              </div>
              <div class="flex gap-1 items-center text-gray-500 font-light">
                <BaseIcon name="calendar" :size="16" />
                <p>{{ project.dataset.startDate }} - {{ project.dataset.endDate }}</p>
              </div>
            </div>
            <div class="flex gap-3 items-center">
              <BaseBadge
                v-if="project.status === 'ready'"
                :text="project.status"
                :variant="project.status === 'ready' ? 'success' : 'warning'"
              />
              <BaseBadge v-if="project.isScenario" :text="'Scenarios\' Project'" variant="info" />
              <p class="font-light text-gray-500">
                Last Simulation :
                <span class="font-normal">{{ project.lastSimulationRun || '-' }}</span>
              </p>
            </div>
          </div>
        </template>

        <!-- Actions slot -->
        <template #actions>
          <!-- First baseline run only; later runs go through Create Calibration / New Scenario -->
          <BaseButton
            v-if="
              canRunSimulation && canRunProjectSimulation(project, projectSummary.totalSimulation)
            "
            :label="isRunningSimulation ? 'Starting...' : 'Run Simulation'"
            icon="play"
            color="primary"
            size="sm"
            icon-position="start"
            class-name="gap-1"
            :disabled="isRunningSimulation"
            @click="runSimulation"
          />

          <BaseButton
            v-for="(button, index) in buttonGroup"
            :key="index"
            v-bind="button"
            :as-link="button.asLink"
            :to="button.to"
          />
        </template>
      </PageHeader>

      <!-- Section : Summary Widget  -->
      <section class="grid grid-cols-5 gap-2">
        <SummaryWidgetCard title="Total Simulation" variant="accent">
          <template #value>
            <div>{{ projectSummary.totalSimulation }}</div>
          </template>
        </SummaryWidgetCard>
        <SummaryWidgetCard title="Total Calibration" variant="accent">
          <template #value>
            <div>{{ projectSummary.totalCalibration }}</div>
          </template>
        </SummaryWidgetCard>
        <SummaryWidgetCard title="Total Scenario" variant="accent">
          <template #value>
            <div>{{ projectSummary.totalScenario }}</div>
          </template>
        </SummaryWidgetCard>
        <SummaryWidgetCard title="Best Nse Score" variant="accent" icon="chart-bar-big-col">
          <template #value>
            <div>{{ projectSummary.bestNSEScore }}</div>
          </template>
        </SummaryWidgetCard>
        <SummaryWidgetCard title="Latest Simulation At" variant="accent" icon="calendar">
          <template #value>
            <div>{{ projectSummary.latestSimulationAt }}</div>
          </template>
        </SummaryWidgetCard>
      </section>

      <!-- Section : Metrics Trend Chart -->
      <section v-if="hasAnyMethodMetrics" class="card p-5">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div class="flex items-center gap-2.5">
            <div class="p-2 rounded-lg bg-teal-50 text-primary">
              <BaseIcon name="trending-up" :size="20" />
            </div>
            <div>
              <div class="flex items-center gap-2">
                <p class="text-sm font-semibold text-gray-800">{{ activeMetricConfig.title }}</p>
                <BaseBadge variant="primary">Trend</BaseBadge>
              </div>
              <p class="text-xs text-gray-500 mt-0.5">{{ activeMetricConfig.description }}</p>
            </div>
          </div>
          <TabsPill :tabs="metricTabs" v-model="activeMetricTab" />
        </div>

        <!-- 1 or 2 Chart Grid Panels -->
        <div
          class="grid gap-6"
          :class="hasFjMock && hasNreca ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'"
        >
          <!-- FJ Mock Chart Panel -->
          <div
            v-if="hasFjMock"
            class="flex flex-col bg-gray-50/60 rounded-xl p-4 border border-gray-100"
          >
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-2">
                <div class="w-2.5 h-2.5 rounded-full bg-teal-500"></div>
                <h4 class="text-sm font-bold text-gray-800">FJ Mock</h4>
              </div>
              <BaseBadge variant="primary">Simulation Model</BaseBadge>
            </div>

            <!-- Metric Stat Cards -->
            <div v-if="fjMockStats" class="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              <div class="bg-white rounded-lg p-2.5 border border-gray-100 shadow-xs">
                <span class="text-[11px] text-gray-500 font-medium">Latest Score</span>
                <p class="text-base font-bold text-gray-800 mt-0.5">{{ fjMockStats.latest }}</p>
              </div>
              <div class="bg-white rounded-lg p-2.5 border border-gray-100 shadow-xs">
                <span class="text-[11px] text-gray-500 font-medium">Max Value</span>
                <p class="text-base font-bold text-gray-800 mt-0.5">{{ fjMockStats.max }}</p>
              </div>
              <div class="bg-white rounded-lg p-2.5 border border-gray-100 shadow-xs">
                <span class="text-[11px] text-gray-500 font-medium">Min Value</span>
                <p class="text-base font-bold text-gray-800 mt-0.5">{{ fjMockStats.min }}</p>
              </div>
              <div class="bg-white rounded-lg p-2.5 border border-gray-100 shadow-xs">
                <span class="text-[11px] text-gray-500 font-medium"
                  >Average ({{ fjMockStats.totalRuns }} runs)</span
                >
                <p class="text-base font-bold text-gray-800 mt-0.5">{{ fjMockStats.avg }}</p>
              </div>
            </div>

            <!-- Chart Canvas -->
            <div v-show="hasFjMockData" class="relative h-60 sm:h-64 w-full mt-1">
              <canvas ref="fjMockCanvas"></canvas>
            </div>

            <!-- Empty State -->
            <div
              v-if="!hasFjMockData"
              class="flex flex-col items-center justify-center py-10 text-center text-gray-400 bg-white/70 rounded-lg border border-dashed border-gray-200 mt-1"
            >
              <BaseIcon name="pulse" :size="28" class="mb-1.5 text-gray-300" />
              <p class="text-xs font-medium text-gray-600">
                No {{ activeMetricConfig.shortLabel }} data available for FJ Mock
              </p>
              <p class="text-[11px] text-gray-400 mt-0.5">
                Simulation runs will record metric data to visualize trends here.
              </p>
            </div>
          </div>

          <!-- NRECA Chart Panel -->
          <div
            v-if="hasNreca"
            class="flex flex-col bg-gray-50/60 rounded-xl p-4 border border-gray-100"
          >
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-2">
                <div class="w-2.5 h-2.5 rounded-full bg-indigo-500"></div>
                <h4 class="text-sm font-bold text-gray-800">NRECA</h4>
              </div>
              <BaseBadge variant="secondary">Simulation Model</BaseBadge>
            </div>

            <!-- Metric Stat Cards -->
            <div v-if="nrecaStats" class="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              <div class="bg-white rounded-lg p-2.5 border border-gray-100 shadow-xs">
                <span class="text-[11px] text-gray-500 font-medium">Latest Score</span>
                <p class="text-base font-bold text-gray-800 mt-0.5">{{ nrecaStats.latest }}</p>
              </div>
              <div class="bg-white rounded-lg p-2.5 border border-gray-100 shadow-xs">
                <span class="text-[11px] text-gray-500 font-medium">Max Value</span>
                <p class="text-base font-bold text-gray-800 mt-0.5">{{ nrecaStats.max }}</p>
              </div>
              <div class="bg-white rounded-lg p-2.5 border border-gray-100 shadow-xs">
                <span class="text-[11px] text-gray-500 font-medium">Min Value</span>
                <p class="text-base font-bold text-gray-800 mt-0.5">{{ nrecaStats.min }}</p>
              </div>
              <div class="bg-white rounded-lg p-2.5 border border-gray-100 shadow-xs">
                <span class="text-[11px] text-gray-500 font-medium"
                  >Average ({{ nrecaStats.totalRuns }} runs)</span
                >
                <p class="text-base font-bold text-gray-800 mt-0.5">{{ nrecaStats.avg }}</p>
              </div>
            </div>

            <!-- Chart Canvas -->
            <div v-show="hasNrecaData" class="relative h-60 sm:h-64 w-full mt-1">
              <canvas ref="nrecaCanvas"></canvas>
            </div>

            <!-- Empty State -->
            <div
              v-if="!hasNrecaData"
              class="flex flex-col items-center justify-center py-10 text-center text-gray-400 bg-white/70 rounded-lg border border-dashed border-gray-200 mt-1"
            >
              <BaseIcon name="pulse" :size="28" class="mb-1.5 text-gray-300" />
              <p class="text-xs font-medium text-gray-600">
                No {{ activeMetricConfig.shortLabel }} data available for NRECA
              </p>
              <p class="text-[11px] text-gray-400 mt-0.5">
                Simulation runs will record metric data to visualize trends here.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- Section : History -->
      <section>
        <Card>
          <template #body>
            <div class="px-5 pt-3 pb-5">
              <Tabs :tabs="tabs" v-model="activeTab" />
              <div class="mt-6">
                <div v-if="activeTab === 'project-structure'">
                  <!-- Content for Project Structure -->
                  <DataTable :headers="structureTableHeaders" :data="flattenedStructure">
                    <template #cell-name="{ row }">
                      <div
                        class="flex items-center gap-2"
                        :style="{ paddingLeft: `${row._level * 1.5}rem` }"
                      >
                        <!-- Expand/Collapse Toggle -->
                        <button
                          v-if="row.children && row.children.length"
                          @click="toggleNode(row.id)"
                          class="text-gray-400 hover:text-gray-600 focus:outline-none w-4 flex justify-center"
                        >
                          <BaseIcon
                            :name="row._expanded ? 'chevron-right' : 'chevron-right'"
                            :size="14"
                            :class="row._expanded ? 'transform rotate-90' : ''"
                            class="transition-transform duration-200"
                          />
                        </button>
                        <div v-else class="w-4"></div>

                        <!-- Icon -->
                        <BaseIcon
                          :name="getStructureTypeIcon(row.type).name"
                          :size="16"
                          :class="getStructureTypeIcon(row.type).class"
                        />

                        <!-- Name -->
                        <span class="font-medium text-gray-700 text-sm">{{ row.name }}</span>
                      </div>
                    </template>

                    <template #cell-type="{ row }">
                      <BaseBadge
                        :variant="getStructureTypeBadge(row.type)"
                        :text="row.type.charAt(0).toUpperCase() + row.type.slice(1)"
                        class="font-normal"
                      />
                    </template>

                    <template #cell-status="{ row }">
                      <div v-if="row.status" class="flex items-center gap-1.5">
                        <BaseIcon
                          v-if="row.status === 'completed'"
                          name="check"
                          :size="14"
                          class="text-success"
                        />
                        <BaseIcon
                          v-else-if="row.status === 'running'"
                          name="pulse"
                          :size="14"
                          class="text-primary"
                        />
                        <BaseIcon
                          v-else-if="row.status === 'pending'"
                          name="clock-dashed"
                          :size="14"
                          class="text-warning"
                        />
                        <BaseBadge
                          :variant="getStatusVariant(row.status)"
                          :text="row.status"
                          class="bg-opacity-20"
                        />
                      </div>
                      <span v-else class="text-gray-400">-</span>
                    </template>

                    <template #cell-method="{ row }">
                      <span class="text-sm text-gray-600">{{ row.method || '-' }}</span>
                    </template>

                    <!-- NSE, RMSE, PBIAS, R²: one line per method, label only when there are several -->
                    <template
                      v-for="metricKey in STRUCTURE_METRIC_KEYS"
                      :key="metricKey"
                      #[`cell-${metricKey}`]="{ row }"
                    >
                      <span v-if="row.metrics.length === 0" class="text-gray-400">-</span>
                      <div v-else class="flex flex-col text-sm">
                        <span
                          v-for="line in getMetricLines(row.metrics, metricKey)"
                          :key="line.method"
                          :class="
                            metricKey === 'nse' ? 'text-category-2 font-medium' : 'text-gray-600'
                          "
                        >
                          <span v-if="row.metrics.length > 1" class="text-xs text-gray-400">
                            {{ line.label }}
                          </span>
                          {{ line.value }}
                        </span>
                      </div>
                    </template>

                    <template #cell-date="{ row }">
                      <span class="text-sm text-gray-500">{{ row.date || '-' }}</span>
                    </template>

                    <template #cell-action="{ row }">
                      <div class="flex gap-1 items-center justify-center">
                        <button
                          type="button"
                          @click="showRowResult(row)"
                          :disabled="!canShowRowResult(row)"
                          class="p-1 rounded transition-colors"
                          :class="[
                            canShowRowResult(row)
                              ? selectedResultRowId === row.id
                                ? 'text-primary bg-teal-50 ring-1 ring-primary/40'
                                : 'text-gray-400 hover:text-primary hover:bg-gray-100 cursor-pointer'
                              : 'text-gray-300 cursor-not-allowed opacity-50',
                          ]"
                          :title="
                            canShowRowResult(row)
                              ? 'View Dependable Flow Result'
                              : 'Simulation not completed'
                          "
                        >
                          <BaseIcon name="eye" :size="16" />
                        </button>
                      </div>
                    </template>
                  </DataTable>
                </div>
                <div v-else-if="activeTab === 'simulation-history'">
                  <!-- Content for Simulation History -->
                  <DataTable
                    :headers="simulationHistoryTableHeaders"
                    :data="simulationHistoryTableData"
                    show-pagination
                    :current-page="simulationHistoryPage"
                    :total-pages="simulationHistoryTotalPages"
                    :items-per-page="SIMULATION_HISTORY_PER_PAGE"
                    :total-items="simulationHistoryRows.length"
                    @page-change="(page: number) => (simulationHistoryPage = page)"
                  >
                    <template #cell-type="{ row }">
                      <BaseBadge :variant="getTypeVariant(row.type)" :text="row.type" />
                    </template>

                    <template #cell-calibration="{ row }">
                      <p>{{ row.calibration || '—' }}</p>
                    </template>

                    <template #cell-status="{ row }">
                      <BaseBadge
                        v-if="row.status"
                        :variant="getStatusVariant(row.status)"
                        :text="row.status"
                      />
                      <span v-else class="text-gray-400">—</span>
                    </template>

                    <template #cell-method="{ row }">
                      <p>{{ row.method || '—' }}</p>
                    </template>

                    <template #cell-dataset="{ row }">
                      <p class="text-xs">{{ row.dataset || '—' }}</p>
                    </template>

                    <template
                      v-for="metricKey in ['nse', 'rmse'] as const"
                      :key="metricKey"
                      #[`cell-${metricKey}`]="{ row }"
                    >
                      <p v-if="row.metrics.length === 0">—</p>
                      <p
                        v-for="line in getMetricLines(row.metrics, metricKey)"
                        v-else
                        :key="line.method"
                      >
                        <span v-if="row.metrics.length > 1" class="text-xs text-gray-400">
                          {{ line.label }}
                        </span>
                        {{ line.value }}
                      </p>
                    </template>

                    <template #cell-createdAt="{ row }">
                      <p class="text-xs">{{ row.createdAt || '—' }}</p>
                    </template>

                    <template #cell-action="{ row }">
                      <div class="flex gap-1 items-center justify-center">
                        <BaseButton
                          :color="selectedResultRowId === row.id ? 'primary' : 'accent'"
                          icon="eye"
                          :icon-size="{ width: 17, height: 20 }"
                          class-name="rounded-full px-1.5 py-1 h-fit"
                          :disabled="row.status !== 'completed'"
                          :title="
                            row.status === 'completed'
                              ? 'View Dependable Flow Result'
                              : 'Simulation not completed'
                          "
                          @click="showRowResult({ ...row, type: 'simulation' })"
                        />
                      </div>
                    </template>
                  </DataTable>
                </div>
                <div v-else-if="activeTab === 'scenario-projects'">
                  <!-- Content for Scenario Projects -->
                  <div class="flex justify-between items-center mb-3">
                    <p class="text-sm font-light text-secondary">
                      Scenario projects derived from this baseline
                    </p>
                    <BaseButton
                      v-if="canCreateProject"
                      label="New Scenario"
                      icon="plus"
                      color="accent"
                      size="sm"
                      icon-position="start"
                      class-name="gap-1"
                      :asLink="true"
                      :to="`/projects/${project.uid}/scenarios/create`"
                    />
                  </div>
                  <div
                    v-if="scenarioCards.length === 0"
                    class="text-gray-400 text-sm py-6 text-center"
                  >
                    No scenarios yet.
                  </div>
                  <div v-else class="grid grid-cols-4 gap-2">
                    <div
                      v-for="scenario in scenarioCards"
                      :key="scenario.id"
                      class="flex flex-col border-1 border-gray-300 rounded-xl p-4 hover:border-primary"
                    >
                      <!-- Card body: click anywhere here to open the scenario project -->
                      <RouterLink :to="scenario.openUrl" class="flex-1 block">
                        <div class="flex justify-between mb-2">
                          <div class="flex flex-col gap-1">
                            <p>{{ scenario.name }}</p>
                            <p class="font-light text-xs">From: {{ project.name }}</p>
                          </div>
                          <BaseBadge
                            v-if="scenario.status"
                            :variant="getStatusVariant(scenario.status)"
                            :text="scenario.status"
                            class-name="h-fit"
                          />
                        </div>
                        <div class="grid grid-cols-4 gap-2 mb-3">
                          <div class="colspan-1">
                            <p class="text-xs font-light text-secondary mb-1">Calibration</p>
                            <p class="text-sm font-semibold">{{ scenario.totalCalibration }}</p>
                          </div>
                          <div class="colspan-1">
                            <p class="text-xs font-light text-secondary mb-1">Simulations</p>
                            <p class="text-sm font-semibold">{{ scenario.totalSimulation }}</p>
                          </div>
                        </div>

                        <!-- Metrics of the latest simulation, one row per method -->
                        <div class="mb-5">
                          <p
                            v-if="isScenarioMetricsLoading"
                            class="text-xs font-light text-secondary"
                          >
                            Loading metrics...
                          </p>
                          <p
                            v-else-if="scenario.methodMetrics.length === 0"
                            class="text-xs font-light text-secondary"
                          >
                            No metrics yet.
                          </p>
                          <template v-else>
                            <div
                              v-for="row in scenario.methodMetrics"
                              :key="row.method"
                              class="border-t border-gray-100 pt-2 mt-2"
                            >
                              <p class="text-xs font-semibold mb-1">{{ row.label }}</p>
                              <div class="grid grid-cols-4 gap-2">
                                <div>
                                  <p class="text-xs font-light text-secondary">NSE</p>
                                  <p class="text-sm font-semibold text-primary">{{ row.nse }}</p>
                                </div>
                                <div>
                                  <p class="text-xs font-light text-secondary">RMSE</p>
                                  <p class="text-sm font-semibold">{{ row.rmse }}</p>
                                </div>
                                <div>
                                  <p class="text-xs font-light text-secondary">PBIAS</p>
                                  <p class="text-sm font-semibold">{{ row.pbias }}</p>
                                </div>
                                <div>
                                  <p class="text-xs font-light text-secondary">R²</p>
                                  <p class="text-sm font-semibold">{{ row.r2 }}</p>
                                </div>
                              </div>
                            </div>
                          </template>
                        </div>
                      </RouterLink>

                      <div class="flex justify-center items-center gap-2">
                        <BaseButton
                          label="Open"
                          icon="eye"
                          color="outline-secondary"
                          size="sm"
                          class-name="gap-1 w-full h-fit py-1 text-gray-400 border-gray-400 hover:text-white"
                          :icon-size="{ width: 20, height: 20 }"
                          :as-link="true"
                          :to="scenario.openUrl"
                        />
                        <BaseButton
                          label="Compare"
                          icon="compare"
                          color="outline-secondary"
                          size="sm"
                          class-name="gap-1 w-full h-fit py-1 text-gray-400 border-gray-400 hover:text-white"
                          :icon-size="{ width: 20, height: 20 }"
                          :as-link="true"
                          :to="scenario.compareUrl"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div v-else-if="activeTab === 'recent-activity'">
                  <!-- Content for Recent Activity -->
                  <div
                    v-if="recentActivity.length === 0"
                    class="text-gray-400 text-sm py-6 text-center"
                  >
                    No activity yet.
                  </div>
                  <ul v-else class="relative">
                    <li
                      v-for="(item, idx) in recentActivity"
                      :key="`${item.id}-${idx}`"
                      class="flex items-start gap-4 py-3.5"
                      :class="idx < recentActivity.length - 1 ? 'border-b border-gray-100' : ''"
                    >
                      <!-- Icon bubble -->
                      <div
                        :class="[
                          'flex-shrink-0 w-8 h-8 rounded-full border flex items-center justify-center mt-0.5',
                          getActivityIconDef(item).bg,
                        ]"
                      >
                        <BaseIcon
                          :name="getActivityIconDef(item).name"
                          :size="15"
                          :class="getActivityIconDef(item).icon"
                        />
                      </div>

                      <!-- Text -->
                      <div class="flex-1 min-w-0">
                        <p class="text-sm text-gray-800">
                          {{ getActivityLabel(item) }}
                        </p>
                      </div>

                      <!-- Date -->
                      <span class="flex-shrink-0 text-xs text-gray-400 mt-0.5">
                        {{ item.date || '—' }}
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </template>
        </Card>
      </section>

      <!-- Section : Simulation Result -->
      <section ref="simulationResultSectionRef" id="simulation-result" class="flex flex-col gap-4">
        <SimulationParameters
          v-if="simulationResult || isSimulationResultLoading"
          :parameters="shownParameters"
          :reference-parameters="resultProjectParameters"
          :methods="simulationResult?.methods ?? []"
          :is-calibration="Boolean(simulationResult?.calibrationUid)"
          :is-loading="
            isSimulationResultLoading || (!shownParameters && isProjectParametersLoading)
          "
        />
        <SimulationResultSection
          :simulation-result="simulationResult"
          :is-loading="isSimulationResultLoading"
        />
      </section>
    </template>
    <div v-else-if="isLoading" class="p-8 text-center text-gray-500">Loading project...</div>
  </div>
</template>
