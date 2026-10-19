<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'
import DischargeLineChart from '@/core/components/organisms/DischargeLineChart.vue'
import type { ChartSeries } from '@/core/types/chart'
import {
  DISCHARGE_DECIMALS,
  METHOD_COLORS,
  METHOD_LABELS,
  type Methods,
} from '@/core/types/constant'
import { formatNumber } from '@/core/utils/number'
import type { ProjectDetailSimulation } from '@/modules/project/types/project'
import {
  SIMULATION_RESULT_UNITS as UNITS,
  DEPENDABLE_FLOW_OPTIONS,
  type DependableFlowKey,
} from '@/modules/project/types/constants'

interface Props {
  simulationResult: ProjectDetailSimulation | null
  isLoading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isLoading: false,
})

const OBSERVED_COLOR = '#0f172a'

// View display mode: 'both' | 'chart' | 'table'
const viewMode = ref<'both' | 'chart' | 'table'>('both')

// Method filter, only shown when the simulation ran more than one method
const methodFilter = ref<'all' | Methods>('all')

watch(
  () => props.simulationResult?.simulationUid,
  () => {
    methodFilter.value = 'all'
  },
)

// Exceedance level shown in the dependable flow chart, tiles and table
const dependableFlowKey = ref<DependableFlowKey>('q80')
const dependableFlowLabel = computed(
  () => DEPENDABLE_FLOW_OPTIONS.find((o) => o.key === dependableFlowKey.value)?.label ?? '',
)

const visibleMethods = computed<Methods[]>(() => {
  const methods = props.simulationResult?.methods ?? []
  return methodFilter.value === 'all' ? methods : methods.filter((m) => m === methodFilter.value)
})

const periods = computed(() => props.simulationResult?.periods ?? [])

// ---------------------------------------------------------------------------
// Summary Tiles
// ---------------------------------------------------------------------------
const summarize = (values: (number | null)[]) => {
  const points = values
    .map((value, i) => ({ value, label: periods.value[i]?.label ?? '' }))
    .filter((p): p is { value: number; label: string } => p.value !== null)

  if (!points.length) return null

  const sorted = [...points].sort((a, b) => a.value - b.value)
  return {
    avg: points.reduce((sum, p) => sum + p.value, 0) / points.length,
    min: sorted[0]!,
    max: sorted[sorted.length - 1]!,
  }
}

const observedSummary = computed(() =>
  summarize(periods.value.map((p) => p.observedDischarge)),
)

const methodSummaries = computed(() =>
  visibleMethods.value.map((method) => ({
    method,
    label: METHOD_LABELS[method],
    stats: summarize(periods.value.map((p) => p.methods[method]?.[dependableFlowKey.value] ?? null)),
  })),
)

// ---------------------------------------------------------------------------
// Chart
// ---------------------------------------------------------------------------
const chartLabels = computed(() => periods.value.map((p) => p.label))

const observedSeries = computed<ChartSeries>(() => ({
  key: 'observed',
  label: 'Observed Discharge',
  data: periods.value.map((p) => p.observedDischarge),
  color: OBSERVED_COLOR,
  dashed: true,
  borderWidth: 2,
  pointRadius: 3,
}))

// Both charts are in m³/s so observed discharge can be the reference line on each
const dischargeSeries = computed<ChartSeries[]>(() => [
  observedSeries.value,
  ...visibleMethods.value.map((method) => ({
    key: `${method}-totalRunOff`,
    label: `${METHOD_LABELS[method]} Run-off`,
    data: periods.value.map((p) => p.methods[method]?.totalRunOff ?? null),
    color: METHOD_COLORS[method],
    fill: true,
    pointRadius: 3.5,
  })),
])

const dependableFlowSeries = computed<ChartSeries[]>(() => [
  observedSeries.value,
  ...visibleMethods.value.map((method) => ({
    key: `${method}-dependableFlow`,
    label: `${METHOD_LABELS[method]} ${dependableFlowLabel.value}`,
    data: periods.value.map((p) => p.methods[method]?.[dependableFlowKey.value] ?? null),
    color: METHOD_COLORS[method],
    fill: true,
    pointRadius: 3.5,
  })),
])

// ---------------------------------------------------------------------------
// Table
// ---------------------------------------------------------------------------
const resultTableHeaders = computed(() => [
  { text: 'Period', key: 'label' },
  { text: `Rainfall (${UNITS.rainfall})`, key: 'rainfall' },
  { text: `ET (${UNITS.evapotranspiration})`, key: 'evapotranspiration' },
  { text: `Observed (${UNITS.observedDischarge})`, key: 'observedDischarge' },
  ...visibleMethods.value.flatMap((method) => [
    {
      text: `${METHOD_LABELS[method]} Run-off (${UNITS.totalRunOff})`,
      key: `${method}-totalRunOff`,
    },
    {
      text: `${METHOD_LABELS[method]} Total Discharge (${UNITS.totalDischarge})`,
      key: `${method}-totalDischarge`,
    },
    {
      text: `${METHOD_LABELS[method]} ${dependableFlowLabel.value} (${UNITS.dependableFlow})`,
      key: `${method}-dependableFlow`,
    },
  ]),
])

const tableRows = computed(() =>
  periods.value.map((p) => {
    const row: Record<string, string> = {
      label: p.label,
      rainfall: formatNumber(p.rainfall, 1),
      evapotranspiration: formatNumber(p.evapotranspiration, 1),
      observedDischarge: formatNumber(p.observedDischarge, DISCHARGE_DECIMALS),
    }

    for (const method of visibleMethods.value) {
      row[`${method}-totalRunOff`] = formatNumber(p.methods[method]?.totalRunOff ?? null, DISCHARGE_DECIMALS)
      row[`${method}-totalDischarge`] = formatNumber(p.methods[method]?.totalDischarge ?? null)
      row[`${method}-dependableFlow`] = formatNumber(
        p.methods[method]?.[dependableFlowKey.value] ?? null,
        DISCHARGE_DECIMALS,
      )
    }

    return row
  }),
)

const exportToCsv = () => {
  if (!props.simulationResult || !tableRows.value.length) return

  const headers = resultTableHeaders.value
  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`
  const csvContent = [
    headers.map((h) => escape(h.text)).join(','),
    ...tableRows.value.map((row) =>
      headers.map((h) => escape(row[h.key] === '—' ? '' : (row[h.key] ?? ''))).join(','),
    ),
  ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${props.simulationResult.name}_simulation_result.csv`
    .replace(/\s+/g, '_')
    .toLowerCase()
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
</script>

<template>
  <Card class-name="p-5 border border-gray-200">
    <template #body>
      <!-- Header Bar with Simulation Info & Controls -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-gray-100">
        <!-- Title & Simulation Badges -->
        <div class="flex items-start gap-3">
          <div class="p-2.5 rounded-xl bg-teal-50 text-primary border border-teal-100 shrink-0 mt-0.5">
            <BaseIcon name="pulse" :size="22" />
          </div>
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-base font-bold text-gray-800">
                Simulation Result: Discharge & Dependable Flow
              </h3>
              <BaseBadge
                v-if="simulationResult?.status"
                variant="accent"
                :text="simulationResult.status"
                class="bg-opacity-20 text-xs capitalize"
              />
              <BaseBadge
                v-if="simulationResult"
                variant="primary"
                :text="`${simulationResult.resolution === 'biweekly' ? 'Biweekly' : 'Monthly'} (${simulationResult.periods.length} Periods)`"
                class="text-xs"
              />
            </div>
            <p v-if="simulationResult" class="text-xs text-gray-500 mt-1 flex flex-wrap items-center gap-2">
              <span>Simulation: <strong class="text-gray-700">{{ simulationResult.name }}</strong></span>
              <span>•</span>
              <span>
                Method:
                <strong class="text-teal-700">
                  {{ simulationResult.methods.map((m) => METHOD_LABELS[m]).join(' & ') }}
                </strong>
              </span>
            </p>
          </div>
        </div>

        <!-- Controls: Method Filter, View Mode Toggle & Export -->
        <div v-if="simulationResult && periods.length" class="flex flex-wrap items-center gap-2.5">
          <div
            v-if="simulationResult.methods.length > 1"
            class="flex items-center gap-1 bg-gray-100 p-1 rounded-lg text-xs"
          >
            <span class="text-gray-500 px-1.5 font-medium">Method:</span>
            <button
              type="button"
              @click="methodFilter = 'all'"
              class="px-2.5 py-1 rounded-md font-medium transition-all"
              :class="methodFilter === 'all' ? 'bg-white text-primary shadow-xs font-semibold' : 'text-gray-600 hover:text-gray-900'"
            >
              All
            </button>
            <button
              v-for="method in simulationResult.methods"
              :key="method"
              type="button"
              @click="methodFilter = method"
              class="px-2.5 py-1 rounded-md font-medium transition-all"
              :class="methodFilter === method ? 'bg-white text-primary shadow-xs font-semibold' : 'text-gray-600 hover:text-gray-900'"
            >
              {{ METHOD_LABELS[method] }}
            </button>
          </div>

          <div class="flex items-center bg-gray-100 p-1 rounded-lg text-xs">
            <button
              type="button"
              @click="viewMode = 'both'"
              class="px-2.5 py-1 rounded-md font-medium transition-all"
              :class="viewMode === 'both' ? 'bg-white text-primary shadow-xs font-semibold' : 'text-gray-600 hover:text-gray-900'"
              title="Chart and Table"
            >
              Both
            </button>
            <button
              type="button"
              @click="viewMode = 'chart'"
              class="px-2.5 py-1 rounded-md font-medium transition-all"
              :class="viewMode === 'chart' ? 'bg-white text-primary shadow-xs font-semibold' : 'text-gray-600 hover:text-gray-900'"
              title="Chart Only"
            >
              Chart
            </button>
            <button
              type="button"
              @click="viewMode = 'table'"
              class="px-2.5 py-1 rounded-md font-medium transition-all"
              :class="viewMode === 'table' ? 'bg-white text-primary shadow-xs font-semibold' : 'text-gray-600 hover:text-gray-900'"
              title="Table Only"
            >
              Table
            </button>
          </div>

          <BaseButton
            label="Export CSV"
            icon="download"
            color="outline-secondary"
            size="sm"
            icon-position="start"
            class-name="gap-1 text-xs py-1"
            @click="exportToCsv"
          />
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="py-16 flex flex-col items-center justify-center text-center">
        <BaseIcon name="pulse" :size="32" class="text-primary animate-pulse mb-3" />
        <p class="text-sm font-semibold text-gray-700">Loading simulation result...</p>
        <p class="text-xs text-gray-400 mt-1">Fetching discharge and dependable flow per period</p>
      </div>

      <!-- Active Content When Data is Available -->
      <div v-else-if="simulationResult && periods.length" class="space-y-5 pt-4">
        <!-- Summary Tiles -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div
            v-if="observedSummary"
            class="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col"
          >
            <span class="text-[11px] font-medium text-slate-700">Avg Observed Discharge</span>
            <div class="flex items-baseline gap-1 mt-1">
              <span class="text-xl font-bold text-gray-800">{{ formatNumber(observedSummary.avg, DISCHARGE_DECIMALS) }}</span>
              <span class="text-xs text-gray-500">{{ UNITS.observedDischarge }}</span>
            </div>
            <span class="text-[10px] text-slate-600 mt-1">
              Peak {{ formatNumber(observedSummary.max.value, DISCHARGE_DECIMALS) }} at {{ observedSummary.max.label }}
            </span>
          </div>

          <template v-for="summary in methodSummaries" :key="summary.method">
            <div
              v-if="summary.stats"
              class="bg-white border rounded-xl p-3.5 flex flex-col"
              :style="{ borderColor: METHOD_COLORS[summary.method] + '55' }"
            >
              <span class="text-[11px] font-medium" :style="{ color: METHOD_COLORS[summary.method] }">
                Avg {{ summary.label }} {{ dependableFlowLabel }}
              </span>
              <div class="flex items-baseline gap-1 mt-1">
                <span class="text-xl font-bold text-gray-800">{{ formatNumber(summary.stats.avg, DISCHARGE_DECIMALS) }}</span>
                <span class="text-xs text-gray-500">{{ UNITS.dependableFlow }}</span>
              </div>
              <span class="text-[10px] text-gray-500 mt-1">
                Min {{ formatNumber(summary.stats.min.value, DISCHARGE_DECIMALS) }} at {{ summary.stats.min.label }}
                · Max {{ formatNumber(summary.stats.max.value, DISCHARGE_DECIMALS) }} at {{ summary.stats.max.label }}
              </span>
            </div>
          </template>
        </div>

        <!-- Chart Section (Rendered in 'both' or 'chart' mode) -->
        <div v-show="viewMode === 'both' || viewMode === 'chart'" class="space-y-4">
          <!-- Discharge Chart -->
          <div class="bg-gray-50/60 rounded-xl p-4 border border-gray-100 space-y-3">
            <div>
              <h4 class="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                <BaseIcon name="pulse" :size="16" class="text-primary" />
                Discharge Hydrograph
              </h4>
              <p class="text-xs text-gray-500">
                Observed discharge vs simulated run-off across {{ simulationResult.resolution }} periods
              </p>
            </div>

            <DischargeLineChart
              :labels="chartLabels"
              :series="dischargeSeries"
              :y-label="`Discharge (${UNITS.totalRunOff})`"
              :unit="UNITS.totalRunOff"
              :show-legend="true"
              :show-x-grid="false"
              :value-decimals="DISCHARGE_DECIMALS"
              class="h-72 sm:h-80 pt-1"
            />
          </div>

          <!-- Dependable Flow Chart -->
          <div class="bg-gray-50/60 rounded-xl p-4 border border-gray-100 space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 class="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                  <BaseIcon name="pulse" :size="16" class="text-primary" />
                  Dependable Flow ({{ dependableFlowLabel }}) vs Observed Discharge
                </h4>
                <p class="text-xs text-gray-500">
                  Flow exceeded {{ dependableFlowLabel.slice(1) }}% of the time per period, against observed discharge
                </p>
              </div>

              <!-- Exceedance Level Pills -->
              <div class="flex items-center gap-1 bg-white p-1 rounded-lg border border-gray-200 text-xs">
                <button
                  v-for="option in DEPENDABLE_FLOW_OPTIONS"
                  :key="option.key"
                  type="button"
                  @click="dependableFlowKey = option.key"
                  class="px-2 py-0.5 rounded font-medium transition-colors"
                  :class="dependableFlowKey === option.key ? 'bg-primary text-white font-semibold' : 'text-gray-600 hover:text-gray-900'"
                  :title="option.description"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>

            <DischargeLineChart
              :labels="chartLabels"
              :series="dependableFlowSeries"
              :y-label="`${dependableFlowLabel} (${UNITS.dependableFlow})`"
              :unit="UNITS.dependableFlow"
              :show-legend="true"
              :show-x-grid="false"
              :value-decimals="DISCHARGE_DECIMALS"
              class="h-72 sm:h-80 pt-1"
            />
          </div>
        </div>

        <!-- Table Section (Rendered in 'both' or 'table' mode) -->
        <div v-show="viewMode === 'both' || viewMode === 'table'" class="space-y-2">
          <div class="flex items-center justify-between">
            <h4 class="text-sm font-bold text-gray-800 flex items-center gap-1.5">
              <BaseIcon name="layer" :size="16" class="text-primary" />
              Periodic Flow Breakdown Table
            </h4>
            <span class="text-xs text-gray-400">Total {{ periods.length }} periods</span>
          </div>

          <DataTable :headers="resultTableHeaders" :data="tableRows">
            <template #cell-label="{ row }">
              <span class="font-medium text-gray-800 text-sm">{{ row.label }}</span>
            </template>
          </DataTable>
        </div>
      </div>

      <!-- Empty State -->
      <div
        v-else
        class="py-14 px-4 flex flex-col items-center justify-center text-center bg-gray-50/50 rounded-xl border border-dashed border-gray-200 mt-4"
      >
        <div class="w-12 h-12 rounded-full bg-teal-50 border border-teal-100 flex items-center justify-center text-primary mb-3">
          <BaseIcon name="eye" :size="24" />
        </div>
        <h4 class="text-sm font-bold text-gray-800">No Simulation Result Yet</h4>
        <p class="text-xs text-gray-500 max-w-md mt-1">
          Results will appear here once a simulation for this project has completed.
        </p>
      </div>
    </template>
  </Card>
</template>
