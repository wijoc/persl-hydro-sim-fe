<script setup lang="ts">
import { ref, computed } from 'vue'
import DataTable from '@/core/components/organisms/DataTable.vue'
import DischargeLineChart from '@/core/components/organisms/DischargeLineChart.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import type { ChartSeries } from '@/core/types/chart'
import {
  DISCHARGE_DECIMALS,
  METHOD_COLORS,
  METHOD_LABELS,
  type Methods,
} from '@/core/types/constant'
import type { ComparedSimulation, RegressionMetrics } from '@/modules/comparison/types/comparison'
import { OBSERVED_SERIES_COLOR } from '@/modules/comparison/types/constant'
import { formatNumber, formatSigned, meanOf, peakOf, subtract } from '@/core/utils/number'
import {
  getRegressionMetrics,
  formatMetric,
  rateNse,
  ratePbias,
  rateRSquare,
} from '@/modules/comparison/utils/metrics'
import {
  alignPeriods,
  getPeriodValues,
  pickObserved,
  pickRunOff,
} from '@/modules/comparison/utils/periods'

interface Props {
  projectName: string
  basinName: string
  simulations: ComparedSimulation[]
}

const props = defineProps<Props>()

const METHODS: Methods[] = ['fj-mock', 'nreca']

/** Static text and styling of each method card */
const METHOD_CARDS: Record<
  Methods,
  { initials: string; description: string; cardClass: string; accentClass: string }
> = {
  'fj-mock': {
    initials: 'FJ',
    description: 'Empirical water-balance calibrated for monsoonal & low-flow conditions.',
    cardClass: 'border border-primary/30 shadow-xs',
    accentClass: 'bg-primary/10 text-primary',
  },
  nreca: {
    initials: 'NR',
    description: 'Two-storage moisture retention model with rapid surface runoff components.',
    cardClass: 'border border-amber-300 shadow-xs',
    accentClass: 'bg-amber-100 text-amber-700',
  },
}

/** Same project, so both methods come from one dual-method simulation or one run per method */
const findSimulation = (method: Methods) =>
  props.simulations.find((simulation) => simulation.methods.includes(method))

const baseSimulation = computed(() => findSimulation('fj-mock') ?? findSimulation('nreca'))
const periods = computed(() => alignPeriods([findSimulation('fj-mock'), findSimulation('nreca')]))
const periodLabels = computed(() => periods.value.map((period) => period.label))
const observed = computed(() => getPeriodValues(baseSimulation.value, periods.value, pickObserved))

const discharge = computed<Record<Methods, (number | null)[]>>(() => ({
  'fj-mock': getPeriodValues(findSimulation('fj-mock'), periods.value, pickRunOff('fj-mock')),
  nreca: getPeriodValues(findSimulation('nreca'), periods.value, pickRunOff('nreca')),
}))

/** Regression metrics from the compare API, per method */
const metrics = computed<Record<Methods, RegressionMetrics>>(() => ({
  'fj-mock': getRegressionMetrics(findSimulation('fj-mock'), 'fj-mock'),
  nreca: getRegressionMetrics(findSimulation('nreca'), 'nreca'),
}))

const otherMethod = (method: Methods): Methods => (method === 'fj-mock' ? 'nreca' : 'fj-mock')

/** "Lowest" for the better method, otherwise how far its RMSE is above the other one */
const rmseNote = (method: Methods) => {
  const self = metrics.value[method].rmse
  const other = metrics.value[otherMethod(method)].rmse
  if (self === null || other === null) return ''
  return self <= other ? 'Lowest' : `+${formatNumber(self - other, DISCHARGE_DECIMALS)} m³/s`
}

/** Short reading of the backend metrics; empty when the backend sent none */
const insights = computed<string[]>(() => {
  const fj = metrics.value['fj-mock']
  const nr = metrics.value.nreca
  const lines: string[] = []

  if (fj.rmse !== null && nr.rmse !== null && fj.rmse !== nr.rmse) {
    const better = fj.rmse < nr.rmse ? 'FJ Mock' : 'NRECA'
    lines.push(`${better} has the lower RMSE (closer to observed discharge).`)
  }
  if (fj.nse !== null || nr.nse !== null) {
    lines.push(
      `NSE: FJ Mock ${formatMetric(fj.nse)} (${rateNse(fj.nse) || 'N/A'}), NRECA ${formatMetric(nr.nse)} (${rateNse(nr.nse) || 'N/A'}).`,
    )
  }
  if (fj.pbias !== null || nr.pbias !== null) {
    lines.push(
      `PBIAS: FJ Mock ${formatMetric(fj.pbias, 1, '%')}, NRECA ${formatMetric(nr.pbias, 1, '%')}.`,
    )
  }
  return lines
})

// Chart
const hiddenSeries = ref<string[]>([])

const toggleSeries = (key: string) => {
  hiddenSeries.value = hiddenSeries.value.includes(key)
    ? hiddenSeries.value.filter((hidden) => hidden !== key)
    : [...hiddenSeries.value, key]
}

const chartSeries = computed<ChartSeries[]>(() => [
  {
    key: 'observed',
    label: 'Observed',
    data: observed.value,
    color: OBSERVED_SERIES_COLOR,
    dashed: true,
  },
  ...METHODS.map((method) => ({
    key: method,
    label: METHOD_LABELS[method],
    data: discharge.value[method],
    color: METHOD_COLORS[method],
    fill: true,
  })),
])

const visibleSeries = computed(() =>
  chartSeries.value.filter((series) => !hiddenSeries.value.includes(series.key)),
)

// Table
const tableHeaders = [
  { text: 'Month', key: 'month' },
  { text: 'Observed (m³/s)', key: 'observed' },
  { text: 'FJ Mock (m³/s)', key: 'fjMock' },
  { text: 'NRECA (m³/s)', key: 'nreca' },
  { text: 'FJ Mock Diff', key: 'fjMockDiff' },
  { text: 'NRECA Diff', key: 'nrecaDiff' },
]

/** Difference to observed, with the relative deviation when observed is not zero */
const formatDiff = (simulated: number | null, observedValue: number | null) => {
  const diff = subtract(simulated, observedValue)
  if (diff === null) return '—'
  if (!observedValue) return formatSigned(diff, DISCHARGE_DECIMALS)
  return `${formatSigned(diff, DISCHARGE_DECIMALS)} (${formatSigned((diff / observedValue) * 100, 1)}%)`
}

const tableData = computed(() =>
  periodLabels.value.map((month, i) => {
    const observedValue = observed.value[i] ?? null
    const fjMock = discharge.value['fj-mock'][i] ?? null
    const nreca = discharge.value.nreca[i] ?? null
    return {
      month,
      observed: formatNumber(observedValue, DISCHARGE_DECIMALS),
      fjMock: formatNumber(fjMock, DISCHARGE_DECIMALS),
      nreca: formatNumber(nreca, DISCHARGE_DECIMALS),
      fjMockDiff: formatDiff(fjMock, observedValue),
      nrecaDiff: formatDiff(nreca, observedValue),
    }
  }),
)
</script>

<template>
  <div class="flex flex-col gap-6">
    <!-- Header -->
    <div
      class="bg-gradient-to-r from-primary/10 via-primary/5 to-white border border-primary/20 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs"
    >
      <div class="flex items-center gap-3">
        <div
          class="w-10 h-10 rounded-lg bg-primary text-white flex items-center justify-center shadow-xs"
        >
          <BaseIcon name="polar-chart" :width="20" :height="20" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h4 class="font-bold text-gray-900 text-sm md:text-base">
              Method Benchmarking Analysis
            </h4>
            <BaseBadge variant="primary" text="Dual Method Project" />
          </div>
          <p class="text-xs text-gray-500">
            Project: <strong class="text-gray-700">{{ projectName }}</strong> • Basin:
            <span class="text-gray-700">{{ basinName }}</span>
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <span
          class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
        >
          <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
          FJ Mock
        </span>
        <span class="text-gray-300">vs</span>
        <span
          class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200"
        >
          <span class="w-2 h-2 rounded-full bg-amber-500"></span>
          NRECA
        </span>
      </div>
    </div>

    <!-- Performance Statistics Cards -->
    <section class="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
      <Card v-for="method in METHODS" :key="method" :class-name="METHOD_CARDS[method].cardClass">
        <template #body>
          <div class="p-4 flex flex-col justify-between h-full gap-4">
            <div>
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-2">
                  <div
                    class="w-7 h-7 rounded-md flex items-center justify-center font-bold text-xs"
                    :class="METHOD_CARDS[method].accentClass"
                  >
                    {{ METHOD_CARDS[method].initials }}
                  </div>
                  <h3 class="font-bold text-base text-gray-900">
                    {{ METHOD_LABELS[method] }} Method
                  </h3>
                </div>
                <BaseBadge
                  :variant="method === 'fj-mock' ? 'success' : 'warning'"
                  :text="`NSE ${formatMetric(metrics[method].nse)}`"
                />
              </div>
              <p class="text-xs text-gray-500 mb-4">{{ METHOD_CARDS[method].description }}</p>

              <div class="grid grid-cols-2 gap-3 text-xs">
                <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <span class="text-gray-500 block mb-0.5">NSE</span>
                  <div class="flex items-baseline gap-1">
                    <span class="font-bold text-base text-gray-900">{{
                      formatMetric(metrics[method].nse)
                    }}</span>
                    <span class="text-[10px] font-semibold text-gray-500">{{
                      rateNse(metrics[method].nse)
                    }}</span>
                  </div>
                </div>

                <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <span class="text-gray-500 block mb-0.5">RMSE</span>
                  <div class="flex items-baseline gap-1">
                    <span class="font-bold text-base text-gray-900">{{
                      formatMetric(metrics[method].rmse, 3, ' m³/s')
                    }}</span>
                    <span class="text-[10px] font-semibold text-gray-500">{{
                      rmseNote(method)
                    }}</span>
                  </div>
                </div>

                <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <span class="text-gray-500 block mb-0.5">PBIAS</span>
                  <div class="flex items-baseline gap-1">
                    <span class="font-bold text-base text-gray-900">{{
                      formatMetric(metrics[method].pbias, 1, '%')
                    }}</span>
                    <span class="text-[10px] font-semibold text-gray-500">{{
                      ratePbias(metrics[method].pbias)
                    }}</span>
                  </div>
                </div>

                <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <span
                    class="text-gray-500 block mb-0.5 truncate"
                    title="Coefficient of Determination / R-Square"
                  >
                    R² / R-Square
                  </span>
                  <div class="flex items-baseline gap-1">
                    <span class="font-bold text-base text-gray-900">{{
                      formatMetric(metrics[method].rSquare)
                    }}</span>
                    <span class="text-[10px] font-semibold text-gray-500">{{
                      rateRSquare(metrics[method].rSquare)
                    }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="pt-3 border-t border-gray-100 text-xs text-gray-500">
              Mean Flow:
              <strong
                >{{ formatNumber(meanOf(discharge[method]), DISCHARGE_DECIMALS) }} m³/s</strong
              >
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
                  <h3 class="font-bold text-base text-gray-900">Hydrological Insights</h3>
                </div>
                <BaseBadge variant="secondary" text="Benchmark" />
              </div>

              <div v-if="insights.length" class="flex flex-col gap-2.5 text-xs text-gray-700">
                <div v-for="line in insights" :key="line" class="flex items-start gap-2">
                  <div class="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0"></div>
                  <p>{{ line }}</p>
                </div>
              </div>
              <p v-else class="text-xs text-gray-600">
                No regression metrics available for this simulation yet.
              </p>
            </div>

            <div
              class="pt-3 border-t border-blue-100 text-[11px] text-gray-500 flex items-center justify-between"
            >
              <span
                >Observed Peak:
                <strong>{{ formatNumber(peakOf(observed), DISCHARGE_DECIMALS) }} m³/s</strong></span
              >
              <span
                >Observed Mean:
                <strong>{{ formatNumber(meanOf(observed), DISCHARGE_DECIMALS) }} m³/s</strong></span
              >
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
                    Discharge Comparison: Observed vs FJ Mock vs NRECA
                  </h3>
                  <BaseBadge variant="primary" text="3-Series Overlay" />
                </div>
                <p class="text-xs text-gray-500 mt-0.5">
                  Discharge per period from the river gauge and both simulation methods (m³/s)
                </p>
              </div>

              <div class="flex flex-wrap items-center gap-3 text-xs">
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

    <!-- Detailed Period Table -->
    <section>
      <Card>
        <template #body>
          <div class="p-5 flex flex-col gap-4">
            <div>
              <h3 class="font-bold text-base text-gray-900">Detailed Simulation Data</h3>
              <p class="text-xs text-gray-500">
                Observed vs simulated discharge per period and each method's deviation
              </p>
            </div>
            <DataTable :data="tableData" :headers="tableHeaders" />
          </div>
        </template>
      </Card>
    </section>
  </div>
</template>
