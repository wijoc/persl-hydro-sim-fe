<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import DataTable from '@/core/components/organisms/DataTable.vue'
import DischargeLineChart from '@/core/components/organisms/DischargeLineChart.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import type { ChartSeries } from '@/core/types/chart'
import { DISCHARGE_DECIMALS, METHOD_LABELS, type Methods } from '@/core/types/constant'
import type {
  ComparedSimulation,
  MethodPair,
  ProjectComparisonMode,
} from '@/modules/comparison/types/comparison'
import {
  OBSERVED_SERIES_COLOR,
  PROJECT_SERIES_COLORS,
  getAvailableComparisonModes,
} from '@/modules/comparison/types/constant'
import { formatNumber, formatSigned, subtract } from '@/core/utils/number'
import { formatMetric, getRegressionMetrics } from '@/modules/comparison/utils/metrics'
import {
  alignPeriods,
  getPeriodValues,
  pickObserved,
  pickRunOff,
} from '@/modules/comparison/utils/periods'

interface Props {
  projectAId: string
  projectAName: string
  projectBId: string
  projectBName: string
  projectAMethods: Methods[]
  projectBMethods: Methods[]
  basinName: string
  simulations: ComparedSimulation[]

  /** Dataset names when P1 and P2 use different datasets, null otherwise */
  datasetMismatch?: { project1: string; project2: string } | null
}

const props = defineProps<Props>()

/** Selected mode, shared with the parent through v-model:comparison-mode */
const activeMode = defineModel<ProjectComparisonMode>('comparisonMode', { default: 'both' })

const availableModes = computed(() =>
  getAvailableComparisonModes(props.projectAMethods, props.projectBMethods),
)
const activeModeOption = computed(
  () =>
    availableModes.value.find((mode) => mode.value === activeMode.value) ?? availableModes.value[0],
)

// Match simulations to Project 1 / Project 2, falling back to response order
const simulationA = computed(
  () =>
    props.simulations.find((simulation) => simulation.projectUid === props.projectAId) ??
    props.simulations[0],
)
const simulationB = computed(
  () =>
    props.simulations.find(
      (simulation) =>
        simulation !== simulationA.value && simulation.projectUid === props.projectBId,
    ) ?? props.simulations.find((simulation) => simulation !== simulationA.value),
)

// Projects can cover different years, so rows are matched by period of the year (Jan with Jan).
// A period only one project has stays in the chart and table with null for the other project.
const periods = computed(() => alignPeriods([simulationA.value, simulationB.value]))
const periodLabels = computed(() => periods.value.map((period) => period.label))

// Each project is scored against its own observed discharge, their datasets can differ
const observedA = computed(() => getPeriodValues(simulationA.value, periods.value, pickObserved))
const observedB = computed(() => getPeriodValues(simulationB.value, periods.value, pickObserved))

const evaluatedPeriods = computed(() => observedA.value.filter((value) => value !== null).length)

const pairLabel = (pair: MethodPair) =>
  pair.p1 === pair.p2
    ? `${METHOD_LABELS[pair.p1]}: P1 vs P2`
    : `P1 ${METHOD_LABELS[pair.p1]} vs P2 ${METHOD_LABELS[pair.p2]}`

/** Discharge series and metrics for every method pair of the active mode */
const pairResults = computed(() =>
  (activeModeOption.value?.pairs ?? []).map((pair) => {
    const p1 = getPeriodValues(simulationA.value, periods.value, pickRunOff(pair.p1))
    const p2 = getPeriodValues(simulationB.value, periods.value, pickRunOff(pair.p2))
    // Regression metrics from the compare API, per project and method
    const p1Metrics = getRegressionMetrics(simulationA.value, pair.p1)
    const p2Metrics = getRegressionMetrics(simulationB.value, pair.p2)
    const rmseChange =
      p1Metrics.rmse !== null && p2Metrics.rmse !== null && p1Metrics.rmse > 0
        ? ((p2Metrics.rmse - p1Metrics.rmse) / p1Metrics.rmse) * 100
        : null

    return {
      pair,
      label: pairLabel(pair),
      p1,
      p2,
      p1Metrics,
      p2Metrics,
      nseGain: subtract(p2Metrics.nse, p1Metrics.nse),
      rmseChange,
    }
  }),
)

const isSinglePair = computed(() => pairResults.value.length === 1)

// Chart: when the mode has several pairs, the user can focus on one of them
const chartPairFilter = ref<'all' | number>('all')
const hiddenSeries = ref<string[]>([])

watch(activeMode, () => {
  chartPairFilter.value = 'all'
  hiddenSeries.value = []
})

const toggleSeries = (key: string) => {
  hiddenSeries.value = hiddenSeries.value.includes(key)
    ? hiddenSeries.value.filter((hidden) => hidden !== key)
    : [...hiddenSeries.value, key]
}

const chartSeries = computed<ChartSeries[]>(() => {
  const series: ChartSeries[] = [
    {
      key: 'observed',
      label: 'Observed Discharge (P1 Gauge)',
      data: observedA.value,
      color: OBSERVED_SERIES_COLOR,
      dashed: true,
    },
  ]

  pairResults.value.forEach((result, index) => {
    if (chartPairFilter.value !== 'all' && chartPairFilter.value !== index) return
    series.push(
      {
        key: `p1-${result.pair.p1}`,
        label: `${props.projectAName} (${METHOD_LABELS[result.pair.p1]})`,
        data: result.p1,
        color: PROJECT_SERIES_COLORS.p1[result.pair.p1],
      },
      {
        key: `p2-${result.pair.p2}`,
        label: `${props.projectBName} (${METHOD_LABELS[result.pair.p2]})`,
        data: result.p2,
        color: PROJECT_SERIES_COLORS.p2[result.pair.p2],
      },
    )
  })

  return series
})

const visibleSeries = computed(() =>
  chartSeries.value.filter((series) => !hiddenSeries.value.includes(series.key)),
)

// Tables: one combined table when both projects share a dataset,
// one table per project when they don't, since each project has its own observed discharge
interface ComparisonTable {
  title: string
  description: string
  headers: { text: string; key: string }[]
  rows: Record<string, string>[]
}

const buildCombinedTable = (): ComparisonTable => {
  const headers = [
    { text: 'Month', key: 'month' },
    { text: 'Observed (m³/s)', key: 'observed' },
  ]
  pairResults.value.forEach(({ pair }, i) => {
    headers.push(
      { text: `P1: ${METHOD_LABELS[pair.p1]}`, key: `p1-${i}` },
      { text: `P2: ${METHOD_LABELS[pair.p2]}`, key: `p2-${i}` },
    )
    // A single pair has room for each project's difference to observed
    if (isSinglePair.value) {
      headers.push(
        { text: 'P1 Diff (Obs)', key: `diff1-${i}` },
        { text: 'P2 Diff (Obs)', key: `diff2-${i}` },
      )
    }
    headers.push({ text: `${METHOD_LABELS[pair.p1]} Delta (P2 - P1)`, key: `delta-${i}` })
  })

  const rows = periodLabels.value.map((month, row) => {
    const observed = observedA.value[row] ?? null
    const data: Record<string, string> = {
      month,
      observed: formatNumber(observed, DISCHARGE_DECIMALS),
    }
    pairResults.value.forEach((result, i) => {
      const p1 = result.p1[row] ?? null
      const p2 = result.p2[row] ?? null
      data[`p1-${i}`] = formatNumber(p1, DISCHARGE_DECIMALS)
      data[`p2-${i}`] = formatNumber(p2, DISCHARGE_DECIMALS)
      data[`diff1-${i}`] = formatSigned(subtract(p1, observed), DISCHARGE_DECIMALS)
      data[`diff2-${i}`] = formatSigned(
        subtract(p2, observedB.value[row] ?? null),
        DISCHARGE_DECIMALS,
      )
      data[`delta-${i}`] = formatSigned(subtract(p2, p1), DISCHARGE_DECIMALS)
    })
    return data
  })

  return {
    title: 'Detailed Cross-Project Data',
    description: 'Simulated discharge per period, P1/P2 differences and deltas between projects',
    headers,
    rows,
  }
}

const buildProjectTable = (project: 'p1' | 'p2', datasetName: string): ComparisonTable => {
  const observed = project === 'p1' ? observedA.value : observedB.value
  const projectName = project === 'p1' ? props.projectAName : props.projectBName

  // Methods this project contributes to the active mode, each listed once
  const methodSeries = new Map<Methods, (number | null)[]>()
  pairResults.value.forEach((result) => {
    const method = result.pair[project]
    if (!methodSeries.has(method)) methodSeries.set(method, result[project])
  })

  const headers = [
    { text: 'Month', key: 'month' },
    { text: 'Observed (m³/s)', key: 'observed' },
  ]
  methodSeries.forEach((_, method) => {
    headers.push(
      { text: `${METHOD_LABELS[method]} (m³/s)`, key: method },
      { text: `${METHOD_LABELS[method]} Diff (Obs)`, key: `${method}-diff` },
    )
  })

  const rows = periodLabels.value.map((month, row) => {
    const observedValue = observed[row] ?? null
    const data: Record<string, string> = {
      month,
      observed: formatNumber(observedValue, DISCHARGE_DECIMALS),
    }
    methodSeries.forEach((series, method) => {
      const simulated = series[row] ?? null
      data[method] = formatNumber(simulated, DISCHARGE_DECIMALS)
      data[`${method}-diff`] = formatSigned(subtract(simulated, observedValue), DISCHARGE_DECIMALS)
    })
    return data
  })

  return {
    title: `${project === 'p1' ? 'Project 1' : 'Project 2'} · ${datasetName}`,
    description: `${projectName}: simulated discharge against its own observed discharge`,
    headers,
    rows,
  }
}

const tables = computed<ComparisonTable[]>(() =>
  props.datasetMismatch
    ? [
        buildProjectTable('p1', props.datasetMismatch.project1),
        buildProjectTable('p2', props.datasetMismatch.project2),
      ]
    : [buildCombinedTable()],
)
</script>

<template>
  <div class="flex flex-col gap-6">
    <!-- Header & Mode Switcher -->
    <div
      class="bg-gradient-to-r from-primary/10 via-indigo-50/40 to-white border border-primary/20 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
    >
      <div class="flex items-center gap-3">
        <div
          class="w-10 h-10 rounded-lg bg-primary text-white flex items-center justify-center shadow-xs"
        >
          <BaseIcon name="compare" :width="20" :height="20" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h4 class="font-bold text-gray-900 text-sm md:text-base">
              {{ activeModeOption?.title ?? 'Cross-Project Simulation Comparison' }}
            </h4>
            <BaseBadge
              :variant="isSinglePair ? 'primary' : 'success'"
              :text="activeModeOption?.label ?? ''"
            />
            <BaseBadge v-if="datasetMismatch" variant="warning" text="Different Datasets" />
          </div>
          <p class="text-xs text-gray-500">
            Comparing <strong class="text-gray-700">{{ projectAName }}</strong> vs
            <strong class="text-gray-700">{{ projectBName }}</strong> in {{ basinName }}
          </p>
          <p v-if="datasetMismatch" class="text-xs text-amber-700 mt-0.5">
            Datasets: <strong>{{ datasetMismatch.project1 }}</strong> (P1) vs
            <strong>{{ datasetMismatch.project2 }}</strong> (P2). Observed discharge in the chart is
            from Project 1, each table below uses its own dataset.
          </p>
        </div>
      </div>

      <div
        class="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-lg border border-gray-200 shadow-2xs"
      >
        <button
          v-for="mode in availableModes"
          :key="mode.value"
          type="button"
          class="px-2.5 py-1 rounded-md text-xs font-semibold transition-all duration-150"
          :class="
            activeMode === mode.value
              ? 'bg-primary text-white shadow-xs'
              : 'text-gray-600 hover:text-gray-900'
          "
          @click="activeMode = mode.value"
        >
          {{ mode.label }}
        </button>
      </div>
    </div>

    <!-- Performance Statistics Cards -->
    <section
      class="grid grid-cols-1 gap-4 items-stretch"
      :class="isSinglePair ? 'md:grid-cols-2' : 'md:grid-cols-3'"
    >
      <Card
        v-for="result in pairResults"
        :key="result.label"
        class-name="border border-primary/30 shadow-xs"
      >
        <template #body>
          <div class="p-4 flex flex-col justify-between h-full gap-4">
            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Method Comparison
                </span>
                <BaseBadge variant="primary" :text="METHOD_LABELS[result.pair.p1]" />
              </div>
              <h3 class="font-bold text-base text-gray-900 mb-4 truncate">{{ result.label }}</h3>

              <div class="grid grid-cols-2 gap-3 text-xs">
                <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <span class="text-gray-500 block mb-0.5">P1 NSE</span>
                  <span class="font-bold text-base text-gray-900">
                    {{ formatMetric(result.p1Metrics.nse) }}
                  </span>
                </div>

                <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <span class="text-gray-500 block mb-0.5">P2 NSE</span>
                  <div class="flex items-baseline gap-1">
                    <span class="font-bold text-base text-gray-900">
                      {{ formatMetric(result.p2Metrics.nse) }}
                    </span>
                    <span
                      v-if="result.nseGain !== null"
                      class="text-[10px] text-emerald-600 font-semibold"
                    >
                      {{ formatSigned(result.nseGain, 3) }}
                    </span>
                  </div>
                </div>

                <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <span class="text-gray-500 block mb-0.5">P1 RMSE</span>
                  <span class="font-bold text-sm text-gray-800">
                    {{ formatMetric(result.p1Metrics.rmse, 3, ' m³/s') }}
                  </span>
                </div>

                <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <span class="text-gray-500 block mb-0.5">P2 RMSE</span>
                  <span class="font-bold text-sm text-gray-800">
                    {{ formatMetric(result.p2Metrics.rmse, 3, ' m³/s') }}
                  </span>
                </div>
              </div>
            </div>

            <div class="pt-3 border-t border-gray-100 text-xs text-gray-500">
              RMSE Change (P2 vs P1):
              <strong>{{ formatMetric(result.rmseChange, 1, '%') }}</strong>
            </div>
          </div>
        </template>
      </Card>

      <Card
        class-name="border border-blue-200 bg-gradient-to-br from-blue-50/70 to-white shadow-xs"
      >
        <template #body>
          <div class="p-4 flex flex-col justify-between h-full gap-4">
            <div>
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-2">
                  <div
                    class="w-7 h-7 rounded-md bg-blue-100 text-blue-700 flex items-center justify-center"
                  >
                    <BaseIcon name="pulse" :width="16" :height="16" />
                  </div>
                  <h3 class="font-bold text-base text-gray-900">Convergence Summary</h3>
                </div>
                <BaseBadge variant="secondary" text="Cross-Project" />
              </div>

              <div class="flex flex-col gap-2.5 text-xs text-gray-700">
                <div
                  v-for="result in pairResults"
                  :key="result.label"
                  class="flex items-start gap-2"
                >
                  <div
                    class="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                    :style="{ backgroundColor: PROJECT_SERIES_COLORS.p2[result.pair.p2] }"
                  ></div>
                  <p>
                    <strong>{{ result.label }}:</strong>
                    NSE {{ formatMetric(result.p1Metrics.nse) }} (P1) vs
                    {{ formatMetric(result.p2Metrics.nse) }} (P2), RMSE
                    {{ formatMetric(result.p1Metrics.rmse, 3, ' m³/s') }} (P1) vs
                    {{ formatMetric(result.p2Metrics.rmse, 3, ' m³/s') }} (P2).
                  </p>
                </div>
              </div>
            </div>

            <div
              class="pt-3 border-t border-blue-100 text-[11px] text-gray-500 flex items-center justify-between"
            >
              <span
                >Catchment: <strong>{{ basinName }}</strong></span
              >
              <span class="text-primary font-semibold">
                {{ evaluatedPeriods }}/{{ periodLabels.length }} Periods with Observed Data
              </span>
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- Hydrograph -->
    <section>
      <Card>
        <template #body>
          <div class="p-5 flex flex-col gap-5">
            <div
              class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-gray-100"
            >
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="font-bold text-base text-gray-900">
                    Hydrograph: Observed vs Project 1 vs Project 2
                  </h3>
                  <BaseBadge variant="primary" text="Line Overlay" />
                </div>
                <p class="text-xs text-gray-500 mt-0.5">
                  Simulated discharge of both projects against gauge observations of Project 1
                </p>
              </div>

              <div class="flex flex-wrap items-center gap-3">
                <!-- Pair filter, only useful when the mode compares more than one pair -->
                <div
                  v-if="!isSinglePair"
                  class="inline-flex rounded-lg bg-gray-100 p-0.5 border border-gray-200 text-xs"
                >
                  <button
                    type="button"
                    class="px-2.5 py-1 rounded-md font-medium transition-colors"
                    :class="
                      chartPairFilter === 'all'
                        ? 'bg-white text-gray-900 shadow-xs font-semibold'
                        : 'text-gray-500 hover:text-gray-900'
                    "
                    @click="chartPairFilter = 'all'"
                  >
                    All Series
                  </button>
                  <button
                    v-for="(result, index) in pairResults"
                    :key="result.label"
                    type="button"
                    class="px-2.5 py-1 rounded-md font-medium transition-colors"
                    :class="
                      chartPairFilter === index
                        ? 'bg-white text-primary shadow-xs font-semibold'
                        : 'text-gray-500 hover:text-gray-900'
                    "
                    @click="chartPairFilter = index"
                  >
                    {{ METHOD_LABELS[result.pair.p1] }}
                  </button>
                </div>

                <div class="flex flex-wrap items-center gap-2 text-xs">
                  <label
                    v-for="series in chartSeries"
                    :key="series.key"
                    class="inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      class="rounded border-gray-300"
                      :checked="!hiddenSeries.includes(series.key)"
                      @change="toggleSeries(series.key)"
                    />
                    <span class="flex items-center gap-1 text-gray-700 font-medium">
                      <span
                        class="w-2.5 h-2.5 rounded-full"
                        :style="{ backgroundColor: series.color }"
                      ></span>
                      {{ series.label }}
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <DischargeLineChart
              :labels="periodLabels"
              :series="visibleSeries"
              :value-decimals="DISCHARGE_DECIMALS"
              class="h-80"
            />

            <div class="flex justify-end text-xs text-gray-400 pt-2 border-t border-gray-100">
              Unit: m³/s (Mean Period Flow)
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- Detailed Period Tables: stacked, side by side on very wide screens -->
    <section class="grid grid-cols-1 2xl:grid-cols-2 gap-4">
      <Card
        v-for="table in tables"
        :key="table.title"
        :class-name="tables.length === 1 ? '2xl:col-span-2' : ''"
      >
        <template #body>
          <div class="p-5 flex flex-col gap-4">
            <div>
              <h3 class="font-bold text-base text-gray-900">{{ table.title }}</h3>
              <p class="text-xs text-gray-500">{{ table.description }}</p>
            </div>
            <DataTable :data="table.rows" :headers="table.headers" />
          </div>
        </template>
      </Card>
    </section>
  </div>
</template>
