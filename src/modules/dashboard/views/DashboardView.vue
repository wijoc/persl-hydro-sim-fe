<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import Chart from 'chart.js/auto'

import type { IconName } from '@/core/icons'
import type { ButtonGroupItem } from '@/core/types/type_common'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import SummaryWidgetCard from '@/core/components/molecules/display/SummaryWidgetCard.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'
import { formatDateTime } from '@/core/utils/date'
import { formatLocaleNumber, subtract, toNumber } from '@/core/utils/number'
import { useAuthStore } from '@/modules/auth/stores/AuthStore'
import { PERMISSIONS } from '@/modules/auth/types/permissions'

import { fetchBasinSummary, type BasinSummaryResponse } from '@/modules/basin/types/api'

import { fetchDatasetSummary, type DatasetSummaryResponse } from '@/modules/dataset/types/api'

import {
  fetchProjects,
  fetchProjectSummary,
  type ProjectSummaryResponse,
} from '@/modules/project/types/api'
import { getProjectStatusVariant, type TableHeader } from '@/modules/project/types/constants'
import type { ProjectOverview } from '@/modules/project/types/project'

interface props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<props>(), {
  title: 'Dashboard',
  description: 'Overview of basins, datasets, projects and simulations',
})

interface DashboardCard {
  title: string
  variant: 'accent' | 'info' | 'success' | 'warning' | 'danger'
  icon: IconName
  value: string
  description: string
}

const authStore = useAuthStore()

/** Quick actions shown in the page header, each one only with its create permission */
const buttonGroup = computed<ButtonGroupItem[]>(() => {
  const buttons: ButtonGroupItem[] = []

  if (authStore.hasPermission(PERMISSIONS.basinCreate)) {
    buttons.push({
      label: 'New Basin',
      color: 'muted',
      size: 'md',
      icon: 'plus',
      iconPosition: 'start',
      type: 'button',
      asLink: true,
      to: '/basins/create',
    })
  }

  if (authStore.hasPermission(PERMISSIONS.datasetCreate)) {
    buttons.push({
      label: 'New Dataset',
      color: 'muted',
      size: 'md',
      icon: 'plus',
      iconPosition: 'start',
      type: 'button',
      asLink: true,
      to: '/datasets/create',
    })
  }

  if (authStore.hasPermission(PERMISSIONS.projectCreate)) {
    buttons.push({
      label: 'New Project',
      color: 'primary',
      size: 'md',
      icon: 'plus',
      iconPosition: 'start',
      type: 'button',
      asLink: true,
      to: '/projects/create',
    })
  }

  return buttons
})

/** Summaries : each one stays null until loaded (or if it failed), so its card shows '-' */
const basinSummary = ref<BasinSummaryResponse | null>(null)
const datasetSummary = ref<DatasetSummaryResponse | null>(null)
const projectSummary = ref<ProjectSummaryResponse | null>(null)

/** Show a count as a whole number with thousand separators, "—" when missing */
const formatCount = (value: number | null): string => formatLocaleNumber(value, 0)

const summaryCards = computed<DashboardCard[]>(() => {
  const basin = basinSummary.value
  const dataset = datasetSummary.value
  const project = projectSummary.value

  return [
    {
      title: 'Total Basins',
      variant: 'accent',
      icon: 'location',
      value: formatCount(toNumber(basin?.totalBasin)),
      description: `${formatCount(toNumber(basin?.totalActive))} active, ${formatCount(toNumber(basin?.totalInactive))} inactive`,
    },
    {
      title: 'Total Projects',
      variant: 'info',
      icon: 'project',
      value: formatCount(toNumber(project?.totalProjects)),
      description: `${formatCount(toNumber(project?.totalCompleted))} completed`,
    },
    {
      title: 'Datasets Ready',
      variant: 'success',
      icon: 'database',
      value: `${formatCount(toNumber(dataset?.totalReadyToUse))} / ${formatCount(toNumber(dataset?.totalDatasets))}`,
      description: `${formatCount(toNumber(dataset?.totalValidating))} validating, ${formatCount(toNumber(dataset?.totalNormalizing))} normalizing`,
    },
    {
      title: 'Running Simulations',
      variant: 'warning',
      icon: 'pulse',
      value: formatCount(toNumber(project?.totalRunning)),
      description: `${formatCount(toNumber(project?.totalFailed))} failed`,
    },
  ]
})

interface AttentionItem {
  label: string
  value: string
  variant: 'success' | 'warning' | 'danger' | 'info'
  to: string
}

/** Things the user may want to act on, built from the summaries above */
const attentionItems = computed<AttentionItem[]>(() => {
  const basin = basinSummary.value
  const dataset = datasetSummary.value
  const project = projectSummary.value

  const basinsWithoutProject = subtract(
    toNumber(basin?.totalBasin),
    toNumber(basin?.totalBasinWithProject),
  )
  const datasetsWithoutProject = subtract(
    toNumber(dataset?.totalDatasets),
    toNumber(dataset?.totalDatasetsWithProject),
  )

  return [
    {
      label: 'Failed projects',
      value: formatCount(toNumber(project?.totalFailed)),
      variant: 'danger',
      to: '/projects',
    },
    {
      label: 'Projects ready to run',
      value: formatCount(toNumber(project?.totalReadyToRun)),
      variant: 'info',
      to: '/projects',
    },
    {
      label: 'Basins without a project',
      value: formatCount(basinsWithoutProject),
      variant: 'warning',
      to: '/basins',
    },
    {
      label: 'Datasets not used by a project',
      value: formatCount(datasetsWithoutProject),
      variant: 'warning',
      to: '/datasets',
    },
  ]
})

const loadBasinSummary = async () => {
  try {
    basinSummary.value = await fetchBasinSummary()
  } catch (error) {
    console.error('Failed to fetch basin summary:', error)
  }
}

const loadDatasetSummary = async () => {
  try {
    datasetSummary.value = await fetchDatasetSummary()
  } catch (error) {
    console.error('Failed to fetch dataset summary:', error)
  }
}

const loadProjectSummary = async () => {
  try {
    projectSummary.value = await fetchProjectSummary()
  } catch (error) {
    console.error('Failed to fetch project summary:', error)
  }
  // Draw the status chart after the canvas is in the DOM
  await nextTick()
  renderStatusChart()
}

/** Project status chart */
const statusCanvas = ref<HTMLCanvasElement | null>(null)
let statusChart: Chart | null = null

const renderStatusChart = () => {
  statusChart?.destroy()
  statusChart = null

  const summary = projectSummary.value
  if (!summary || !statusCanvas.value) return

  const labels = ['Draft', 'Ready to Run', 'Running', 'Completed', 'Failed']
  const values = [
    toNumber(summary.totalDraft) ?? 0,
    toNumber(summary.totalReadyToRun) ?? 0,
    toNumber(summary.totalRunning) ?? 0,
    toNumber(summary.totalCompleted) ?? 0,
    toNumber(summary.totalFailed) ?? 0,
  ]
  const colors = ['#9CA3AF', '#4F46E5', '#0EA5E9', '#16A34A', '#DC2626']

  statusChart = new Chart(statusCanvas.value, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: colors,
          borderRadius: 4,
          maxBarThickness: 24,
        },
      ],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { beginAtZero: true, ticks: { precision: 0 } },
        y: { grid: { display: false } },
      },
      plugins: {
        legend: { display: false },
      },
    },
  })
}

/** Recent projects : the 5 newest projects */
const recentProjectHeaders: TableHeader[] = [
  { text: 'Project Name', key: 'name' },
  { text: 'Basin', key: 'basin' },
  { text: 'Status', key: 'status' },
  { text: 'Last Run', key: 'lastSimulationRun' },
]

const recentProjects = ref<ProjectOverview[]>([])
const isLoadingProjects = ref(false)

const loadRecentProjects = async () => {
  isLoadingProjects.value = true
  try {
    const [data] = await fetchProjects({
      page: 1,
      limit: 5,
      orderBy: 'created_at',
      order: 'desc',
    })
    recentProjects.value = data
  } catch (error) {
    console.error('Failed to fetch recent projects:', error)
  } finally {
    isLoadingProjects.value = false
  }
}

onMounted(() => {
  // Each call handles its own error, so one failing does not block the others
  loadBasinSummary()
  loadDatasetSummary()
  loadProjectSummary()
  loadRecentProjects()
})

onBeforeUnmount(() => {
  statusChart?.destroy()
})
</script>

<template>
  <div class="dashboard-content">
    <PageHeader :title="props.title" :description="props.description">
      <template #actions>
        <BaseButton
          v-for="(button, index) in buttonGroup"
          :key="index"
          v-bind="button"
          :as-link="button.asLink"
          :to="button.to"
        />
      </template>
    </PageHeader>

    <!-- Summary Cards -->
    <section class="flex gap-2">
      <SummaryWidgetCard
        v-for="(card, index) in summaryCards"
        :key="index"
        :title="card.title"
        :variant="card.variant"
        :icon="card.icon"
        class="w-3/12"
      >
        <template #value>
          <p>{{ card.value }}</p>
        </template>
        <template #description>
          <p class="font-light text-sm">{{ card.description }}</p>
        </template>
      </SummaryWidgetCard>
    </section>

    <!-- Project Status + Needs Attention -->
    <section class="flex flex-col lg:flex-row gap-2">
      <Card class-name="w-full lg:w-8/12">
        <template #body>
          <div class="p-5">
            <h3 class="mb-4">Project Status</h3>
            <div
              v-if="!projectSummary"
              class="text-center text-sm font-light text-gray-500 py-4 border border-dashed border-gray-300 rounded-lg"
            >
              No project status data.
            </div>
            <div v-show="projectSummary" class="w-full h-56">
              <canvas ref="statusCanvas"></canvas>
            </div>
          </div>
        </template>
      </Card>

      <Card class-name="w-full lg:w-4/12">
        <template #body>
          <div class="p-5">
            <h3 class="mb-4">Needs Attention</h3>
            <ul class="flex flex-col gap-3">
              <li v-for="(item, index) in attentionItems" :key="index">
                <router-link
                  :to="item.to"
                  class="flex justify-between items-center text-sm hover:text-primary transition-colors"
                >
                  <span>{{ item.label }}</span>
                  <BaseBadge :variant="item.variant" :text="item.value" />
                </router-link>
              </li>
            </ul>
          </div>
        </template>
      </Card>
    </section>

    <!-- Recent Projects -->
    <section>
      <Card>
        <template #body>
          <div class="p-5">
            <div class="flex justify-between items-center mb-4">
              <h3>Recent Projects</h3>
              <router-link to="/projects" class="text-sm hover:text-primary transition-colors">
                View all
              </router-link>
            </div>
            <DataTable
              :headers="recentProjectHeaders"
              :data="recentProjects"
              :loading="isLoadingProjects"
            >
              <template #cell-name="{ row }">
                <router-link
                  :to="`/projects/${row.uid}`"
                  class="hover:text-primary transition-colors"
                >
                  {{ row.name }}
                </router-link>
              </template>

              <template #cell-basin="{ row }">
                <span v-if="row.basin?.name">{{ row.basin.name }}</span>
                <span v-else class="text-gray-400">-</span>
              </template>

              <template #cell-status="{ row }">
                <BaseBadge :variant="getProjectStatusVariant(row.status)" :text="row.status" />
              </template>

              <template #cell-lastSimulationRun="{ row }">
                {{ formatDateTime(row.lastSimulationRun) }}
              </template>
            </DataTable>
          </div>
        </template>
      </Card>
    </section>
  </div>
</template>
