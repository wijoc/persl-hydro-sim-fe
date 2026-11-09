<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import SimulationFlowSummaryCard from '@/modules/project/components/molecules/SimulationFlowSummaryCard.vue'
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
import type {
  ProjectDetailSimulation,
  PeriodRangeSummary,
  PeriodValue,
} from '@/modules/project/types/project'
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

// Method filter, only shown when the simulation ran more than one method
const methodFilter = ref<'all' | Methods>('all')

watch(
  () => props.simulationResult?.simulationUid,
  () => {
    methodFilter.value = 'all'
  },
)

// Collapse state of chart and table card
const isChartCollapsed = ref(false)
const isTableCollapsed = ref(false)

// Exceedance level shown in the dependable flow chart, tiles and table
const dependableFlowKey = ref<DependableFlowKey>('q80')
const selectedFlowOption = computed(
  () => DEPENDABLE_FLOW_OPTIONS.find((o) => o.key === dependableFlowKey.value)!,
)
const dependableFlowLabel = computed(() => selectedFlowOption.value.label)

const visibleMethods = computed<Methods[]>(() => {
  const methods = props.simulationResult?.methods ?? []
  return methodFilter.value === 'all' ? methods : methods.filter((m) => m === methodFilter.value)
})

const periods = computed(() => props.simulationResult?.periods ?? [])

/** Summary Cards */

/** Lowest / mean / highest of one value per period, skipping empty periods */
const summarize = (values: (number | null)[]): PeriodRangeSummary | null => {
  const points: PeriodValue[] = []
  values.forEach((value, i) => {
    if (value !== null) {
      points.push({ value, label: periods.value[i]?.label ?? '' })
    }
  })

  if (!points.length) return null

  const sorted = [...points].sort((a, b) => a.value - b.value)
  return {
    lowest: sorted[0]!,
    mean: points.reduce((sum, p) => sum + p.value, 0) / points.length,
    highest: sorted[sorted.length - 1]!,
  }
}

const observedSummary = computed(() => summarize(periods.value.map((p) => p.observedDischarge)))

/** One card per method: FDC value of the whole simulation, then run-off and Q per period */
const methodSummaries = computed(() =>
  visibleMethods.value.map((method) => ({
    method,
    fdcValue: props.simulationResult?.fdc[method]?.[dependableFlowKey.value] ?? null,
    runOff: summarize(periods.value.map((p) => p.methods[method]?.totalRunOff ?? null)),
    flowPerPeriod: summarize(
      periods.value.map((p) => p.methods[method]?.[dependableFlowKey.value] ?? null),
    ),
  })),
)

/** Chart */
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

/** Table Simulation Result */
const resultTableHeaders = computed(() =>
  [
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
  ].map((header) => ({ ...header, headerClass: 'text-sm' })),
)

const tableRows = computed(() =>
  periods.value.map((p) => {
    const row: Record<string, string> = {
      label: p.label,
      rainfall: formatNumber(p.rainfall, 1),
      evapotranspiration: formatNumber(p.evapotranspiration, 1),
      observedDischarge: formatNumber(p.observedDischarge, DISCHARGE_DECIMALS),
    }

    for (const method of visibleMethods.value) {
      row[`${method}-totalRunOff`] = formatNumber(
        p.methods[method]?.totalRunOff ?? null,
        DISCHARGE_DECIMALS,
      )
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
  <section class="space-y-4">
    <!-- Section Header: Simulation Info & Shared Controls (apply to both chart and table card) -->
    <Card class-name="px-5 py-4 border border-gray-200">
      <template #body>
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <!-- Title & Simulation Badges -->
          <div class="flex items-start gap-3">
            <div
              class="p-2.5 rounded-xl bg-teal-50 text-primary border border-teal-100 shrink-0 mt-0.5"
            >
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
              <p
                v-if="simulationResult"
                class="text-xs text-gray-500 mt-1 flex flex-wrap items-center gap-2"
              >
                <span
                  >Simulation:
                  <strong class="text-gray-700">{{ simulationResult.name }}</strong></span
                >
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

          <!-- Shared Controls: Method Filter & Exceedance Level -->
          <div
            v-if="simulationResult && periods.length && !isLoading"
            class="flex flex-wrap items-center gap-2.5"
          >
            <div
              v-if="simulationResult.methods.length > 1"
              class="flex items-center gap-1 bg-gray-100 p-1 rounded-lg text-xs"
            >
              <span class="text-gray-500 px-1.5 font-medium">Method:</span>
              <button
                type="button"
                @click="methodFilter = 'all'"
                class="px-2.5 py-1 rounded-md font-medium transition-all"
                :class="
                  methodFilter === 'all'
                    ? 'bg-white text-primary shadow-xs font-semibold'
                    : 'text-gray-600 hover:text-gray-900'
                "
              >
                All
              </button>
              <button
                v-for="method in simulationResult.methods"
                :key="method"
                type="button"
                @click="methodFilter = method"
                class="px-2.5 py-1 rounded-md font-medium transition-all"
                :class="
                  methodFilter === method
                    ? 'bg-white text-primary shadow-xs font-semibold'
                    : 'text-gray-600 hover:text-gray-900'
                "
              >
                {{ METHOD_LABELS[method] }}
              </button>
            </div>

            <div class="flex items-center gap-1 bg-gray-100 p-1 rounded-lg text-xs">
              <span class="text-gray-500 px-1.5 font-medium">Flow Level:</span>
              <button
                v-for="option in DEPENDABLE_FLOW_OPTIONS"
                :key="option.key"
                type="button"
                @click="dependableFlowKey = option.key"
                class="px-2.5 py-1 rounded-md font-medium transition-all"
                :class="
                  dependableFlowKey === option.key
                    ? 'bg-white text-primary shadow-xs font-semibold'
                    : 'text-gray-600 hover:text-gray-900'
                "
                :title="option.description"
              >
                {{ option.label }}
              </button>
            </div>
          </div>
        </div>
      </template>
    </Card>

    <!-- Loading State -->
    <Card v-if="isLoading" class-name="p-5 border border-gray-200">
      <template #body>
        <div class="py-16 flex flex-col items-center justify-center text-center">
          <BaseIcon name="pulse" :size="32" class="text-primary animate-pulse mb-3" />
          <p class="text-sm font-semibold text-gray-700">Loading simulation result...</p>
          <p class="text-xs text-gray-400 mt-1">
            Fetching discharge and dependable flow per period
          </p>
        </div>
      </template>
    </Card>

    <template v-else-if="simulationResult && periods.length">
      <!-- Summary Cards: whole simulation headline, lowest / mean / highest per period below -->
      <div class="space-y-2">
        <div>
          <h4 class="text-sm font-bold text-gray-800">
            Flow Summary
            <span class="text-xs font-normal text-gray-400">· whole simulation</span>
          </h4>
          <p class="text-xs text-gray-500">
            How much flow the river can be relied on, and its driest and wettest periods.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          <!-- Accent colour matches the series line in the chart -->
          <SimulationFlowSummaryCard
            title="Observed"
            subtitle="Mean discharge · whole simulation"
            :value="observedSummary?.mean ?? null"
            :unit="UNITS.observedDischarge"
            caption="Measured discharge, for comparison with the methods"
            :rows="[{ label: `Discharge (${UNITS.observedDischarge})`, summary: observedSummary }]"
            :accent-color="OBSERVED_COLOR"
            :decimals="DISCHARGE_DECIMALS"
          />

          <SimulationFlowSummaryCard
            v-for="summary in methodSummaries"
            :key="summary.method"
            :title="METHOD_LABELS[summary.method]"
            :subtitle="`${selectedFlowOption.name} (${dependableFlowLabel}) · whole simulation`"
            :value="summary.fdcValue"
            :unit="UNITS.dependableFlow"
            :caption="selectedFlowOption.description"
            :rows="[
              { label: `Run-off (${UNITS.totalRunOff})`, summary: summary.runOff },
              {
                label: `${dependableFlowLabel} per period`,
                summary: summary.flowPerPeriod,
                // Average of per-period Q values is easy to confuse with the FDC headline
                hideMean: true,
              },
            ]"
            :accent-color="METHOD_COLORS[summary.method]"
            :decimals="DISCHARGE_DECIMALS"
          />
        </div>
      </div>

      <!-- Chart Card -->
      <Card class-name="p-5 border border-gray-200">
        <template #body>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 class="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                <BaseIcon name="pulse" :size="16" class="text-primary" />
                Discharge & Dependable Flow Charts
              </h4>
              <span class="text-xs text-gray-400">Simulated flow against observed discharge</span>
            </div>

            <button
              type="button"
              class="flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-medium text-gray-500 hover:text-primary hover:bg-gray-100"
              :aria-expanded="!isChartCollapsed"
              @click="isChartCollapsed = !isChartCollapsed"
            >
              {{ isChartCollapsed ? 'Show' : 'Hide' }}
              <BaseIcon
                name="chevron-right"
                :size="14"
                class="transition-transform"
                :class="isChartCollapsed ? 'rotate-90' : '-rotate-90'"
              />
            </button>
          </div>

          <div v-if="!isChartCollapsed" class="mt-4 pt-4 border-t border-gray-100 space-y-4">
            <!-- Discharge Chart -->
            <div class="bg-gray-50/60 rounded-xl p-4 border border-gray-100 space-y-3">
              <div>
                <h4 class="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                  <BaseIcon name="pulse" :size="16" class="text-primary" />
                  Discharge Hydrograph
                </h4>
                <p class="text-xs text-gray-500">
                  Observed discharge vs simulated run-off across
                  {{ simulationResult.resolution }} periods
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
              <div>
                <h4 class="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                  <BaseIcon name="pulse" :size="16" class="text-primary" />
                  {{ selectedFlowOption.name }} per Period ({{ dependableFlowLabel }}) vs Observed
                  Discharge
                </h4>
                <p class="text-xs text-gray-500">
                  {{ selectedFlowOption.description }} within each period (e.g.
                  {{ periods[0]?.label }}), against observed discharge
                </p>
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
        </template>
      </Card>

      <!-- Table Card -->
      <Card class-name="p-5 border border-gray-200">
        <template #body>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 class="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                <BaseIcon name="layer" :size="16" class="text-primary" />
                Periodic Flow Breakdown Table
              </h4>
              <span class="text-xs text-gray-400"
                >Per period rainfall, discharge and dependable flow</span
              >
            </div>

            <button
              type="button"
              class="flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-medium text-gray-500 hover:text-primary hover:bg-gray-100"
              :aria-expanded="!isTableCollapsed"
              @click="isTableCollapsed = !isTableCollapsed"
            >
              {{ isTableCollapsed ? 'Show' : 'Hide' }}
              <BaseIcon
                name="chevron-right"
                :size="14"
                class="transition-transform"
                :class="isTableCollapsed ? 'rotate-90' : '-rotate-90'"
              />
            </button>
          </div>

          <div v-if="!isTableCollapsed" class="mt-4 pt-4 border-t border-gray-100 space-y-3">
            <!-- Table Toolbar -->
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-xs text-gray-500">Total {{ periods.length }} periods</span>
              <BaseButton
                label="Export CSV"
                icon="download"
                color="accent"
                size="sm"
                icon-position="start"
                class-name="gap-1 text-xs py-1"
                @click="exportToCsv"
              />
            </div>

            <DataTable :headers="resultTableHeaders" :data="tableRows">
              <template #cell-label="{ row }">
                <span class="font-medium text-gray-800 text-sm">{{ row.label }}</span>
              </template>
            </DataTable>
          </div>
        </template>
      </Card>
    </template>

    <!-- Empty State -->
    <Card v-else class-name="p-5 border border-gray-200">
      <template #body>
        <div
          class="py-14 px-4 flex flex-col items-center justify-center text-center bg-gray-50/50 rounded-xl border border-dashed border-gray-200"
        >
          <div
            class="w-12 h-12 rounded-full bg-teal-50 border border-teal-100 flex items-center justify-center text-primary mb-3"
          >
            <BaseIcon name="eye" :size="24" />
          </div>
          <h4 class="text-sm font-bold text-gray-800">No Simulation Result Yet</h4>
          <p class="text-xs text-gray-500 max-w-md mt-1">
            Results will appear here once a simulation for this project has completed.
          </p>
        </div>
      </template>
    </Card>
  </section>
</template>
