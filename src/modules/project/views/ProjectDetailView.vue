<script setup lang="ts">
import { ref, computed } from 'vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import ProjectNavigation from '@/modules/project/components/organism/ProjectNavigation.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import SummaryWidgetCard from '@/core/components/molecules/display/SummaryWidgetCard.vue'
import Tabs from '@/core/components/molecules/navigation/Tabs.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'

interface props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<props>(), {
  title: 'Project Detail',
})

const project = {
  id: 1,
  name: 'Project 1',
  method: ['fj_mock'],
  resolution: 'monthly',
  isScenarios: false,
  parentProject: {
    id: 'parent-project-uuid-1',
    name: 'Parent Project Name',
  },
  status: 'running',
  createdAt: '01-01-2026',
  basins: {
    id: 'basin-uuid-1234',
    name: 'Citarum',
    country: 'Indonesia',
    status: 'active',
  },
  parameters: {
    infiltrationCoefficient: 0.5,
    soilMoistureCapacity: 100,
    exposedSurfaceFactor: 0.5,
    runoffCoefficient: 0.5,
    baseflowFactor: 0.5,
    initialSoilMoisture: 100,
    initialGroundwaterStorage: 100,
  },
  dataset: {
    id: 'dataset-uuid-1234',
    name: 'Dataset Name',
    status: 'active',
    inputResolution: 'monthly',
    startDate: '01-01-2026',
    endDate: '31-12-2026',
  },
}

const projectSummary = {
  totalSimulation: 6,
  totalCalibration: 4,
  totalScenario: 1,
  bestNSEScore: 0.8,
  latestSimulationAt: '01-01-2026 12:32:56',
}

const buttonGroup = [
  {
    label: 'Create Calibration',
    color: 'outline-secondary',
    size: 'sm',
    icon: 'scan',
    iconPosition: 'start',
    className: 'gap-2',
    type: 'button',
    asLink: true,
    to: `/projects/${project.id}/calibrate`,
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
    to: `/projects/${project.id}/scenarios/create`,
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
    to: `/projects/${project.id}/edit`,
  },
]

const activeTab = ref('project-structure')
const tabs = [
  { id: 'project-structure', label: 'Project Structure' },
  { id: 'simulation-history', label: 'Simulation History' },
  { id: 'scenario-projects', label: 'Scenario Projects' },
  { id: 'recent-activity', label: 'Recent activity' },
]

const simulationHistoryTableHeaders = [
  { text: 'Simulation Name', key: 'name', headerClass: 'font-normal' },
  { text: 'Type', key: 'type', headerClass: 'font-normal', class: '', width: '7rem' },
  {
    text: 'Calibration',
    key: 'calibration',
    headerClass: 'font-normal',
    class: '',
    width: '8rem',
  },
  { text: 'Method', key: 'method', headerClass: 'font-normal' },
  {
    text: 'Status',
    key: 'status',
    headerClass: 'font-normal',
    class: 'text-center',
    width: '8rem',
  },
  { text: 'Dataset', key: 'dataset', headerClass: 'font-normal' },
  { text: 'NSE', key: 'nse', headerClass: 'font-normal', class: '', width: '5rem' },
  { text: 'RMSE', key: 'rmse', headerClass: 'font-normal', class: '', width: '5rem' },
  { text: 'Created At', key: 'createdAt', headerClass: 'font-normal', width: '10rem' },
  {
    text: 'Action',
    key: 'action',
    headerClass: 'font-normal',
    class: 'text-center',
    width: '5rem',
  },
]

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

const structureTableHeaders = [
  { text: 'NAME', key: 'name', headerClass: 'font-normal text-xs text-gray-500' },
  { text: 'TYPE', key: 'type', headerClass: 'font-normal text-xs text-gray-500', width: '8rem' },
  {
    text: 'STATUS',
    key: 'status',
    headerClass: 'font-normal text-xs text-gray-500',
    width: '10rem',
  },
  { text: 'METHOD', key: 'method', headerClass: 'font-normal text-xs text-gray-500' },
  { text: 'NSE', key: 'nse', headerClass: 'font-normal text-xs text-gray-500', width: '6rem' },
  { text: 'RMSE', key: 'rmse', headerClass: 'font-normal text-xs text-gray-500', width: '6rem' },
  { text: 'DATE', key: 'date', headerClass: 'font-normal text-xs text-gray-500', width: '10rem' },
  { text: '', key: 'action', headerClass: 'font-normal', width: '4rem' },
]

const projectStructureData = ref([
  {
    id: '1',
    name: 'Upper Basin Analysis',
    type: 'project',
    status: null,
    method: null,
    nse: null,
    rmse: null,
    date: null,
    _expanded: true,
    children: [
      {
        id: '1-1',
        name: 'Baseline Simulation',
        type: 'simulation',
        status: 'completed',
        method: 'FJ Mock',
        nse: '0.876',
        rmse: '12.4',
        date: '10 Jun 2024',
      },
      {
        id: '1-2',
        name: 'Calibration Run A',
        type: 'calibration',
        status: null,
        method: null,
        nse: null,
        rmse: null,
        date: null,
        _expanded: true,
        children: [
          {
            id: '1-2-1',
            name: 'Cal-A Simulation',
            type: 'simulation',
            status: 'completed',
            method: 'FJ Mock',
            nse: '0.912',
            rmse: '9.8',
            date: '12 Jun 2024',
          },
        ],
      },
      {
        id: '1-3',
        name: 'Calibration Run B',
        type: 'calibration',
        status: null,
        method: null,
        nse: null,
        rmse: null,
        date: null,
        _expanded: true,
        children: [
          {
            id: '1-3-1',
            name: 'Cal-B Simulation',
            type: 'simulation',
            status: 'completed',
            method: 'NRECA',
            nse: '0.924',
            rmse: '8.2',
            date: '15 Jun 2024',
          },
        ],
      },
      {
        id: '1-4',
        name: 'Climate Change 2050',
        type: 'scenario',
        status: null,
        method: null,
        nse: null,
        rmse: null,
        date: null,
        _expanded: true,
        children: [
          {
            id: '1-4-1',
            name: 'CC Simulation',
            type: 'simulation',
            status: 'running',
            method: 'FJ Mock & NRECA',
            nse: null,
            rmse: null,
            date: '11 Jun 2024',
          },
          {
            id: '1-4-2',
            name: 'CC Calibration',
            type: 'calibration',
            status: null,
            method: null,
            nse: null,
            rmse: null,
            date: null,
            _expanded: true,
            children: [
              {
                id: '1-4-2-1',
                name: 'CC Cal Simulation',
                type: 'simulation',
                status: 'pending',
                method: 'FJ Mock',
                nse: null,
                rmse: null,
                date: null,
              },
            ],
          },
        ],
      },
    ],
  },
])

const flattenedStructure = computed(() => {
  const result: any[] = []
  const flatten = (nodes: any[], level: number) => {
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
  const toggle = (nodes: any[]) => {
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
  const map: Record<string, string> = {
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

// Derive recent activity from project structure data — no extra API call needed.
// Merges all nodes (simulations, calibrations, scenarios) into a flat event list
// sorted by createdAt descending. Swap `projectStructureData` for a real API payload later.
const recentActivity = computed(() => {
  const events: {
    id: string
    type: string
    name: string
    status: string | null
    nse: string | null
    date: string | null
  }[] = []

  const collect = (nodes: any[]) => {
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
  nse: string | null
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
</script>

<template>
  <div class="dashboard-content">
    <ProjectNavigation />

    <PageHeader :title="project.name" page-title-class="gap-1">
      <!-- Optional: extra metadata below the description -->
      <template #meta>
        <div class="flex flex-col gap-1 pl-[0.5]">
          <div class="flex gap-3 items-center">
            <div class="flex gap-1 items-center text-gray-500 font-light">
              <BaseIcon name="location" :size="16" />
              <p>{{ project.basins.name }}</p>
            </div>
            <div class="flex gap-1 items-center text-gray-500 font-light">
              <BaseIcon name="layer" :size="16" />
              <p>{{ project.resolution }}</p>
            </div>
            <div class="flex gap-1 items-center text-gray-500 font-light">
              <BaseIcon name="pulse" :size="16" />
              <p>{{ project.method.join(', ') }}</p>
            </div>
          </div>
          <div class="flex gap-3 items-center">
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
              :variant="project.status === 'active' ? 'success' : 'warning'"
            />
            <BaseBadge v-if="project.isScenarios" :text="'Scenarios\' Project'" variant="info" />
            <p class="font-light text-gray-500">
              Created at : <span class="font-normal">{{ project.createdAt }}</span>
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
      <SummaryWidgetCard title="Total Scenario" variant="accent" icon="">
        <template #value>
          <div>{{ projectSummary.totalScenario }}</div>
        </template>
      </SummaryWidgetCard>
      <SummaryWidgetCard title="Best Nse Score" variant="accent" icon="chart-line">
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

    <!-- Section : NSE & RSR Trend -->
    <section class="card p-4">
      <div class="flex items-center gap-2 mb-2">
        <BaseIcon name="trending-up" :size="16" class="text-primary" />
        <p class="text-sm font-semibold text-gray-700">NSE Score Trends</p>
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
                        name="clock"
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
                      <button class="text-gray-400 hover:text-gray-600 transition-colors">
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
                        color="accent"
                        icon="eye"
                        :icon-size="{ width: 17, height: 20 }"
                        class-name="rounded-full px-1.5 py-1 h-fit"
                        title="View"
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
                    :to="`/projects/${project.id}/scenarios/create`"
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
  </div>
</template>
