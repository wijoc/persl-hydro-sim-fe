<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'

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
  fetchProjectDetailStructured,
  fetchProjectDetailSimulation,
} from '@/modules/project/types/api'
import type {
  ProjectDetailResponse,
  ProjectDetailMetricsResponse,
  MetricResponse,
} from '@/modules/project/types/api'
import { mapToProjectDetailStructuredList } from '@/modules/project/types/mapper'
import { toNumber, formatNumber } from '@/core/utils/number'
import type {
  ProjectDetailStructured,
  ProjectDetailSimulation,
} from '@/modules/project/types/project'
import {
  SIMULATION_TABLE_HEADERS,
  STRUCTURE_TABLE_HEADERS,
} from '@/modules/project/types/constants'

import ProjectNavigation from '@/modules/project/components/organism/ProjectNavigation.vue'
import SimulationResultSection from '@/modules/project/components/organism/SimulationResultSection.vue'

interface props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<props>(), {
  title: 'Project Detail',
})

const route = useRoute()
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
  return extractMetricData(projectMetrics.value.metrics['fj-mock'][activeMetricTab.value as MetricKey])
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

onMounted(async () => {
  loadSimulationResult(route.params.id as string)

  try {
    const projectId = route.params.id as string
    const [projectData, structuredData, metricData] = await Promise.all([
      fetchProject(projectId),
      fetchProjectDetailStructured(projectId),
      fetchProjectDetailMetric(projectId).catch((error) => {
        console.error('Failed to fetch project metrics:', error)
        return null
      }),
    ])
    project.value = projectData
    projectStructureData.value = mapToProjectDetailStructuredList(structuredData)
    projectMetrics.value = metricData
  } catch (error) {
    console.error('Failed to fetch project:', error)
  } finally {
    isLoading.value = false
  }
})

/** Summary widget values, computed from data that is already loaded (no extra API call) */
const projectSummary = computed(() => {
  const projectId = route.params.id as string

  let totalSimulation = 0
  let totalCalibration = 0
  let totalScenario = 0

  /** Loop each structured data
   * Count by type for summary
   */
  const countNodes = (nodes: ProjectDetailStructured[]) => {
    for (const node of nodes) {
      /** Skip base project */
      const isCurrentProject = node.id === projectId

      if (!isCurrentProject) {
        if (node.type === 'simulation') totalSimulation++
        if (node.type === 'calibration') totalCalibration++
        if (node.type === 'scenario') totalScenario++
      }

      /** Check if this is child scnario */
      const isChildScenario = node.type === 'scenario' && !isCurrentProject
      if (isChildScenario) continue

      if (node.children) countNodes(node.children)
    }
  }
  countNodes(projectStructureData.value)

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
    totalSimulation,
    totalCalibration,
    totalScenario,
    bestNSEScore: formatNumber(bestNse),
    latestSimulationAt: project.value?.lastSimulationRun || '-',
  }
})

const buttonGroup = computed<ButtonGroupItem[]>(() => [
  {
    label: 'Create Calibration',
    color: 'outline-secondary',
    size: 'sm',
    icon: 'scan',
    iconPosition: 'start',
    className: 'gap-2',
    type: 'button',
    asLink: true,
    to: `/projects/${project.value?.uid}/calibrate`,
  },
  {
    label: 'Create Scenarios',
    color: 'outline-secondary',
    size: 'sm',
    icon: 'folder',
    iconPosition: 'start',
    className: 'gap-2',
    type: 'button',
    asLink: true,
    to: `/projects/${project.value?.uid}/scenarios/create`,
  },
  {
    label: 'Edit',
    color: 'accent',
    size: 'sm',
    icon: 'pencil',
    iconPosition: 'start',
    className: 'gap-2',
    type: 'button',
    asLink: true,
    to: `/projects/${project.value?.uid}/edit`,
  },
])

const activeTab = ref('project-structure')
const tabs = [
  { id: 'project-structure', label: 'Project Structure' },
  { id: 'simulation-history', label: 'Simulation History' },
  { id: 'scenario-projects', label: 'Scenario Projects' },
  { id: 'recent-activity', label: 'Recent activity' },
]

const simulationHistoryTableHeaders = SIMULATION_TABLE_HEADERS

const simulationHistoryTableData = [
  {
    name: 'Baseline Simulation',
    type: 'baseline',
    calibration: '-',
    method: 'FJ Mock',
    status: 'completed',
    dataset: 'Ciliwung_Daily-2026',
    nse: 0.876,
    rmse: 12.4,
    createdAt: '10-06-2026 09:12:12',
  },
  {
    name: 'Cal-A Simulation',
    type: 'calibration',
    calibration: 'Run A',
    method: 'FJ Mock',
    status: 'completed',
    dataset: 'Ciliwung_Daily-2026',
    nse: 0.912,
    rmse: 9.8,
    createdAt: '12-06-2026 14:05:23',
  },
  {
    name: 'Cal-B Simulation',
    type: 'calibration',
    calibration: 'Run B',
    method: 'NRECA',
    status: 'completed',
    dataset: 'Ciliwung_Daily-2026',
    nse: 0.924,
    rmse: 8.2,
    createdAt: '15-06-2026 10:44:23',
  },
  {
    name: 'CC Simulation',
    type: 'scenario',
    calibration: '-',
    method: 'FJ Mock',
    status: 'running',
    dataset: 'Ciliwung_Projection-2027',
    nse: null,
    rmse: null,
    createdAt: '11-06-2026 22:56:12',
  },
  {
    name: 'CC Simulation',
    type: 'scenario',
    calibration: '-',
    method: 'FJ Mock',
    status: 'pending',
    dataset: 'Ciliwung_Projection-2027',
    nse: null,
    rmse: null,
    createdAt: '11-06-2026 22:56:12',
  },
]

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

const flattenedStructure = computed(() => {
  const result: (ProjectDetailStructured & { _level: number })[] = []
  const flatten = (nodes: ProjectDetailStructured[], level: number) => {
    for (const node of nodes) {
      result.push({ ...node, _level: level })
      if (node._expanded && node.children) {
        flatten(node.children, level + 1)
      }
    }
  }
  flatten(projectStructureData.value, 0)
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

/** Derive recent activity from project structure data — no extra API call needed.
 * Flat all nodes (simulations, calibrations, scenarios)
 * sort by date descending. */
const recentActivity = computed(() => {
  const events: {
    id: string
    type: string
    name: string
    status: string | null
    nse: string | number | null
    date: string | null
  }[] = []

  const collect = (nodes: ProjectDetailStructured[]) => {
    for (const node of nodes) {
      events.push({
        id: node.id,
        type: node.type,
        name: node.name,
        status: node.status ?? null,
        nse: node.nse ?? null,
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
  nse: string | number | null
}) => {
  if (item.status === 'completed') {
    return `${item.name} completed${item.nse ? ` (NSE ${item.nse})` : ''}`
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

const selectedSimulationId = computed(() => simulationResult.value?.simulationUid ?? '')

const loadSimulationResult = async (projectId: string) => {
  isSimulationResultLoading.value = true
  try {
    simulationResult.value = await fetchProjectDetailSimulation(projectId)
  } catch (error) {
    console.error('Failed to fetch project simulation result:', error)
    simulationResult.value = null
  } finally {
    isSimulationResultLoading.value = false
  }
}

const scrollToSimulationResult = () => {
  simulationResultSectionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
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
          <BaseButton
            label="Run Simulation"
            icon="play"
            color="primary"
            size="sm"
            icon-position="start"
            class-name="gap-1"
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

                    <template #cell-nse="{ row }">
                      <span
                        :class="
                          row.nse ? 'text-category-2 font-medium' : 'text-category-2 font-medium'
                        "
                      >
                        {{ row.nse || '-' }}
                      </span>
                    </template>

                    <template #cell-rmse="{ row }">
                      <span class="text-sm text-gray-600">{{ row.rmse || '-' }}</span>
                    </template>

                    <template #cell-date="{ row }">
                      <span class="text-sm text-gray-500">{{ row.date || '-' }}</span>
                    </template>

                    <template #cell-action="{ row }">
                      <div
                        class="flex gap-1 items-center justify-center"
                        v-if="row.type === 'simulation'"
                      >
                        <button
                          type="button"
                          @click="scrollToSimulationResult"
                          :disabled="row.status !== 'completed'"
                          class="p-1 rounded transition-colors"
                          :class="[
                            row.status === 'completed'
                              ? selectedSimulationId === (row.id || row.uid)
                                ? 'text-primary bg-teal-50 ring-1 ring-primary/40'
                                : 'text-gray-400 hover:text-primary hover:bg-gray-100 cursor-pointer'
                              : 'text-gray-300 cursor-not-allowed opacity-50',
                          ]"
                          :title="
                            row.status === 'completed'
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
                    :current-page="1"
                    :total-pages="6"
                    :items-per-page="10"
                    :total-items="50"
                  >
                    <template #cell-type="{ row }">
                      <BaseBadge :variant="getTypeVariant(row.type)" :text="row.type" />
                    </template>

                    <template #cell-calibration="{ row }">
                      <p>{{ row.calibration || '—' }}</p>
                    </template>

                    <template #cell-status="{ row }">
                      <BaseBadge :variant="getStatusVariant(row.status)" :text="row.status" />
                    </template>

                    <template #cell-dataset="{ row }">
                      <p class="text-xs">{{ row.dataset }}</p>
                    </template>

                    <template #cell-nse="{ row }">
                      <p>{{ row.nse || '—' }}</p>
                    </template>

                    <template #cell-rmse="{ row }">
                      <p>{{ row.rmse || '—' }}</p>
                    </template>

                    <template #cell-createdAt="{ row }">
                      <p class="text-xs">{{ row.createdAt }}</p>
                    </template>

                    <template #cell-action="{ row }">
                      <div class="flex gap-1 items-center justify-center">
                        <BaseButton
                          :color="
                            selectedSimulationId && selectedSimulationId === row.id
                              ? 'primary'
                              : 'accent'
                          "
                          icon="eye"
                          :icon-size="{ width: 17, height: 20 }"
                          class-name="rounded-full px-1.5 py-1 h-fit"
                          :disabled="row.status !== 'completed'"
                          :title="
                            row.status === 'completed'
                              ? 'View Dependable Flow Result'
                              : 'Simulation not completed'
                          "
                          @click="scrollToSimulationResult"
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
                  <div class="grid grid-cols-4 gap-2">
                    <div class="border-1 border-gray-300 rounded-xl p-4 hover:border-primary">
                      <div class="flex justify-between mb-2">
                        <div class="flex flex-col gap-1">
                          <p>Project Scenario 1</p>
                          <p class="font-light text-xs">From: {{ project.name }}</p>
                        </div>
                        <BaseBadge variant="warning" text="Running" class-name="h-fit" />
                      </div>
                      <div class="grid grid-cols-4 gap-2 mb-5">
                        <div class="colspan-1">
                          <p class="text-xs font-light text-secondary mb-1">Calibration</p>
                          <p class="text-sm font-semibold">1</p>
                        </div>
                        <div class="colspan-1">
                          <p class="text-xs font-light text-secondary mb-1">Simulations</p>
                          <p class="text-sm font-semibold">2</p>
                        </div>
                        <div class="colspan-1">
                          <p class="text-xs font-light text-secondary mb-1">Best Nse</p>
                          <p class="text-sm font-semibold text-primary">0.52</p>
                        </div>
                      </div>
                      <div class="flex justify-center items-center gap-2">
                        <BaseButton
                          label="Open"
                          icon="eye"
                          color="outline-secondary"
                          size="sm"
                          class-name="gap-1 w-full h-fit py-1 text-gray-400 border-gray-400 hover:text-white"
                          :icon-size="{ width: 20, height: 20 }"
                        />
                        <BaseButton
                          label="Compare"
                          icon="compare"
                          color="outline-secondary"
                          size="sm"
                          class-name="gap-1 w-full h-fit py-1 text-gray-400 border-gray-400 hover:text-white"
                          :icon-size="{ width: 20, height: 20 }"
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
                      :key="item.id"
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
      <section ref="simulationResultSectionRef" id="simulation-result">
        <SimulationResultSection
          :simulation-result="simulationResult"
          :is-loading="isSimulationResultLoading"
        />
      </section>
    </template>
    <div v-else-if="isLoading" class="p-8 text-center text-gray-500">Loading project...</div>
  </div>
</template>
