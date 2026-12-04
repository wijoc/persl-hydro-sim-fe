<script setup lang="ts">
import { ref, computed, watch } from 'vue'

import DataTable from '@/core/components/organisms/DataTable.vue'
import DischargeLineChart from '@/core/components/organisms/DischargeLineChart.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import Card from '@/core/components/molecules/display/Card.vue'

import type { ChartSeries } from '@/core/types/chart'
import { DISCHARGE_DECIMALS, METHOD_LABELS, type Methods } from '@/core/types/constant'
import { formatNumber, formatSigned, meanOf, peakOf, subtract } from '@/core/utils/number'

import type { CalibrationOverview } from '@/modules/project/types/project'

import type { ComparedSimulation } from '@/modules/comparison/types/comparison'
import { OBSERVED_SERIES_COLOR } from '@/modules/comparison/types/constant'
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
  /** Methods of the project; the calibration runs the same ones */
  methods: Methods[]
  calibration: CalibrationOverview
  /** Compare API result: the baseline simulation and the calibration simulation */
  simulations: ComparedSimulation[]
}

const props = defineProps<Props>()

const INITIAL_COLOR = '#94a3b8'
const CALIBRATED_COLOR = '#009689'

/** Method shown in the cards, chart and table */
const activeMethod = ref<Methods>(props.methods[0] ?? 'fj-mock')

watch(
  () => props.methods,
  (methods) => {
    if (!methods.includes(activeMethod.value)) {
      activeMethod.value = methods[0] ?? 'fj-mock'
    }
  },
)

const methodLabel = computed(() => METHOD_LABELS[activeMethod.value])

/** The baseline simulation has no calibration uid
 * the calibration simulation has */
const initialSimulation = computed(
  () => props.simulations.find((simulation) => !simulation.calibrationUid) ?? props.simulations[0],
)
const calibratedSimulation = computed(
  () => props.simulations.find((simulation) => simulation.calibrationUid) ?? props.simulations[1],
)

// Discharge per period
const periods = computed(() => alignPeriods([initialSimulation.value, calibratedSimulation.value]))
const periodLabels = computed(() => periods.value.map((period) => period.label))

const observed = computed(() =>
  getPeriodValues(initialSimulation.value, periods.value, pickObserved),
)
const initialDischarge = computed(() =>
  getPeriodValues(initialSimulation.value, periods.value, pickRunOff(activeMethod.value)),
)
const calibratedDischarge = computed(() =>
  getPeriodValues(calibratedSimulation.value, periods.value, pickRunOff(activeMethod.value)),
)

const initialMetrics = computed(() =>
  getRegressionMetrics(initialSimulation.value, activeMethod.value),
)
const calibratedMetrics = computed(() =>
  getRegressionMetrics(calibratedSimulation.value, activeMethod.value),
)

/** NSE change from the initial simulation */
const nseGain = computed(() => {
  const change = subtract(calibratedMetrics.value.nse, initialMetrics.value.nse)
  if (change === null) return ''
  return formatSigned(change, 3)
})

/** RMSE change from initial simulation */
const rmseReduction = computed<number | null>(() => {
  const initialRmse = initialMetrics.value.rmse
  const calibratedRmse = calibratedMetrics.value.rmse
  if (initialRmse === null || calibratedRmse === null || initialRmse === 0) return null
  return ((initialRmse - calibratedRmse) / initialRmse) * 100
})

const rmseReductionText = computed(() => {
  if (rmseReduction.value === null) return 'N/A'
  return `${formatSigned(rmseReduction.value, 1)}%`
})

/** Empty when the backend sent none */
const insights = computed<string[]>(() => {
  const lines: string[] = []

  if (rmseReduction.value !== null) {
    if (rmseReduction.value > 0) {
      lines.push(`Calibration lowered RMSE by ${formatNumber(rmseReduction.value, 1)}%.`)
    } else if (rmseReduction.value < 0) {
      lines.push(
        `Calibration raised RMSE by ${formatNumber(-rmseReduction.value, 1)}%; the initial run fits observed discharge better.`,
      )
    } else {
      lines.push('Calibration did not change RMSE.')
    }
  }

  if (initialMetrics.value.nse !== null || calibratedMetrics.value.nse !== null) {
    lines.push(
      `NSE: ${formatMetric(initialMetrics.value.nse)} → ${formatMetric(calibratedMetrics.value.nse)} (${rateNse(calibratedMetrics.value.nse) || 'N/A'}).`,
    )
  }

  if (initialMetrics.value.pbias !== null || calibratedMetrics.value.pbias !== null) {
    lines.push(
      `PBIAS: ${formatMetric(initialMetrics.value.pbias, 1, '%')} → ${formatMetric(calibratedMetrics.value.pbias, 1, '%')}.`,
    )
  }

  return lines
})

/** Chart */
const hiddenSeries = ref<string[]>([])

const toggleSeries = (key: string) => {
  if (hiddenSeries.value.includes(key)) {
    hiddenSeries.value = hiddenSeries.value.filter((hidden) => hidden !== key)
  } else {
    hiddenSeries.value = [...hiddenSeries.value, key]
  }
}

const chartSeries = computed<ChartSeries[]>(() => [
  {
    key: 'observed',
    label: 'Observed',
    data: observed.value,
    color: OBSERVED_SERIES_COLOR,
    dashed: true,
  },
  {
    key: 'initial',
    label: 'Initial Run',
    data: initialDischarge.value,
    color: INITIAL_COLOR,
    dashed: [3, 3],
  },
  {
    key: 'calibrated',
    label: props.calibration.name || 'Calibrated',
    data: calibratedDischarge.value,
    color: CALIBRATED_COLOR,
    fill: true,
  },
])

const visibleSeries = computed(() =>
  chartSeries.value.filter((series) => !hiddenSeries.value.includes(series.key)),
)

const tableHeaders = [
  { text: 'Period', key: 'period' },
  { text: 'Observed (m³/s)', key: 'observed' },
  { text: 'Initial Run (m³/s)', key: 'initial' },
  { text: 'Calibrated (m³/s)', key: 'calibrated' },
  { text: 'Initial Error', key: 'initialDiff' },
  { text: 'Calibrated Error', key: 'calibratedDiff' },
  { text: 'Error Reduction', key: 'errorReduction' },
]

const getErrorReduction = (
  initialDiff: number | null,
  calibratedDiff: number | null,
): number | null => {
  if (initialDiff === null || calibratedDiff === null) {
    return null
  }

  return Math.abs(initialDiff) - Math.abs(calibratedDiff)
}

const tableData = computed(() =>
  periodLabels.value.map((period, i) => {
    const observedValue = observed.value[i] ?? null
    const initialValue = initialDischarge.value[i] ?? null
    const calibratedValue = calibratedDischarge.value[i] ?? null
    const initialDiff = subtract(initialValue, observedValue)
    const calibratedDiff = subtract(calibratedValue, observedValue)
    const errorReduction = getErrorReduction(initialDiff, calibratedDiff)

    return {
      period,
      observed: formatNumber(observedValue, DISCHARGE_DECIMALS),
      initial: formatNumber(initialValue, DISCHARGE_DECIMALS),
      calibrated: formatNumber(calibratedValue, DISCHARGE_DECIMALS),
      initialDiff: initialDiff === null ? '—' : formatSigned(initialDiff, DISCHARGE_DECIMALS),
      calibratedDiff:
        calibratedDiff === null ? '—' : formatSigned(calibratedDiff, DISCHARGE_DECIMALS),
      errorReduction:
        errorReduction === null ? '—' : formatSigned(errorReduction, DISCHARGE_DECIMALS),
      isImproved: errorReduction !== null && errorReduction > 0,
    }
  }),
)
</script>

<template>
  <div class="flex flex-col gap-6">
    <!-- Header -->
    <div
      class="bg-gradient-to-r from-teal-500/10 via-primary/5 to-white border border-primary/20 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
    >
      <div class="flex items-center gap-3">
        <div
          class="w-10 h-10 rounded-lg bg-primary text-white flex items-center justify-center shadow-xs"
        >
          <BaseIcon name="scan" :width="20" :height="20" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h4 class="font-bold text-gray-900 text-sm md:text-base">Project vs Calibration</h4>
            <BaseBadge variant="success" :text="calibration.name || 'Calibration'" />
          </div>
          <p class="text-xs text-gray-500">
            Project: <strong class="text-gray-700">{{ projectName }}</strong> • Method:
            <span class="text-gray-700">{{ methodLabel }}</span> • Basin:
            <span class="text-gray-700">{{ basinName }}</span>
          </p>
        </div>
      </div>

      <!-- Method switcher, only when the project runs more than one method -->
      <div
        v-if="methods.length > 1"
        class="inline-flex rounded-lg bg-gray-100 p-0.5 border border-gray-200 text-xs"
      >
        <button
          v-for="method in methods"
          :key="method"
          type="button"
          class="px-2.5 py-1 rounded-md font-medium transition-colors"
          :class="
            activeMethod === method
              ? 'bg-white text-primary shadow-xs font-semibold'
              : 'text-gray-600 hover:text-gray-900'
          "
          @click="activeMethod = method"
        >
          {{ METHOD_LABELS[method] }}
        </button>
      </div>
    </div>

    <!-- Performance Statistics Cards -->
    <section class="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
      <!-- Initial run -->
      <Card class-name="border border-gray-200 shadow-xs">
        <template #body>
          <div class="p-4 flex flex-col justify-between h-full gap-4">
            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Pre-Calibration
                </span>
                <BaseBadge variant="secondary" text="Initial Run" />
              </div>
              <h3 class="font-bold text-base text-gray-900 mb-1">Project Parameters</h3>
              <p class="text-xs text-gray-500 mb-4">
                Latest baseline simulation of the project, before calibration.
              </p>

              <div class="grid grid-cols-2 gap-3 text-xs">
                <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <span class="text-gray-500 block mb-0.5">NSE</span>
                  <div class="flex items-baseline gap-1">
                    <span class="font-bold text-base text-gray-900">
                      {{ formatMetric(initialMetrics.nse) }}
                    </span>
                    <span class="text-[10px] font-semibold text-gray-500">
                      {{ rateNse(initialMetrics.nse) }}
                    </span>
                  </div>
                </div>

                <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <span class="text-gray-500 block mb-0.5">RMSE</span>
                  <span class="font-bold text-base text-gray-900">
                    {{ formatMetric(initialMetrics.rmse, 3, ' m³/s') }}
                  </span>
                </div>

                <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <span class="text-gray-500 block mb-0.5">PBIAS</span>
                  <div class="flex items-baseline gap-1">
                    <span class="font-bold text-sm text-gray-800">
                      {{ formatMetric(initialMetrics.pbias, 1, '%') }}
                    </span>
                    <span class="text-[10px] font-semibold text-gray-500">
                      {{ ratePbias(initialMetrics.pbias) }}
                    </span>
                  </div>
                </div>

                <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <span class="text-gray-500 block mb-0.5">R² / R-Square</span>
                  <div class="flex items-baseline gap-1">
                    <span class="font-bold text-sm text-gray-800">
                      {{ formatMetric(initialMetrics.rSquare) }}
                    </span>
                    <span class="text-[10px] font-semibold text-gray-500">
                      {{ rateRSquare(initialMetrics.rSquare) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div class="pt-3 border-t border-gray-100 text-xs text-gray-500">
              Mean Flow:
              <strong>{{ formatNumber(meanOf(initialDischarge), DISCHARGE_DECIMALS) }} m³/s</strong>
            </div>
          </div>
        </template>
      </Card>

      <!-- Calibrated run -->
      <Card class-name="border border-emerald-300 shadow-xs">
        <template #body>
          <div class="p-4 flex flex-col justify-between h-full gap-4">
            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                  Post-Calibration
                </span>
                <BaseBadge variant="success" text="Calibrated" />
              </div>
              <h3 class="font-bold text-base text-gray-900 mb-1">Calibrated Parameters</h3>
              <p class="text-xs text-emerald-700 font-medium mb-4">
                {{ calibration.name || 'Selected calibration' }}
              </p>

              <div class="grid grid-cols-2 gap-3 text-xs">
                <div class="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100">
                  <span class="text-gray-500 block mb-0.5">NSE</span>
                  <div class="flex items-baseline gap-1">
                    <span class="font-bold text-base text-gray-900">
                      {{ formatMetric(calibratedMetrics.nse) }}
                    </span>
                    <span class="text-[10px] text-emerald-600 font-semibold">{{ nseGain }}</span>
                  </div>
                </div>

                <div class="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100">
                  <span class="text-gray-500 block mb-0.5">RMSE</span>
                  <span class="font-bold text-base text-gray-900">
                    {{ formatMetric(calibratedMetrics.rmse, 3, ' m³/s') }}
                  </span>
                </div>

                <div class="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100">
                  <span class="text-gray-500 block mb-0.5">PBIAS</span>
                  <div class="flex items-baseline gap-1">
                    <span class="font-bold text-sm text-gray-800">
                      {{ formatMetric(calibratedMetrics.pbias, 1, '%') }}
                    </span>
                    <span class="text-[10px] font-semibold text-gray-500">
                      {{ ratePbias(calibratedMetrics.pbias) }}
                    </span>
                  </div>
                </div>

                <div class="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100">
                  <span class="text-gray-500 block mb-0.5">R² / R-Square</span>
                  <div class="flex items-baseline gap-1">
                    <span class="font-bold text-sm text-gray-800">
                      {{ formatMetric(calibratedMetrics.rSquare) }}
                    </span>
                    <span class="text-[10px] font-semibold text-gray-500">
                      {{ rateRSquare(calibratedMetrics.rSquare) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div class="pt-3 border-t border-emerald-100 text-xs text-gray-500">
              Mean Flow:
              <strong class="text-emerald-700">
                {{ formatNumber(meanOf(calibratedDischarge), DISCHARGE_DECIMALS) }} m³/s
              </strong>
            </div>
          </div>
        </template>
      </Card>

      <!-- Calibration summary and changed parameters -->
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
                    <BaseIcon name="workflow" :width="16" :height="16" />
                  </div>
                  <h3 class="font-bold text-base text-gray-900">Calibration Summary</h3>
                </div>
                <BaseBadge variant="primary" :text="`RMSE ${rmseReductionText}`" />
              </div>

              <div v-if="insights.length" class="flex flex-col gap-2 text-xs text-gray-700 mb-3">
                <div v-for="line in insights" :key="line" class="flex items-start gap-2">
                  <div class="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0"></div>
                  <p>{{ line }}</p>
                </div>
              </div>
              <p v-else class="text-xs text-gray-600 mb-3">
                No regression metrics available for these simulations yet.
              </p>

              <div
                v-if="calibration.parameterChanges.length"
                class="space-y-1.5 pt-2 border-t border-blue-100 text-xs"
              >
                <div
                  v-for="param in calibration.parameterChanges"
                  :key="param.key"
                  class="flex items-center justify-between py-1 px-2 rounded bg-white/70 border border-blue-50"
                >
                  <span class="text-gray-600 font-medium text-[11px]">{{ param.label }}</span>
                  <div class="flex items-center gap-1.5 text-[11px]">
                    <span class="text-gray-400 line-through">{{ param.previous }}</span>
                    <span class="text-gray-400">→</span>
                    <span class="font-bold text-primary">{{ param.calibrated }}</span>
                    <span v-if="param.unit" class="text-gray-400">{{ param.unit }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div
              class="pt-3 border-t border-blue-100 text-[11px] text-gray-500 flex items-center justify-between"
            >
              <span>
                Observed Peak:
                <strong>{{ formatNumber(peakOf(observed), DISCHARGE_DECIMALS) }} m³/s</strong>
              </span>
              <span>
                Observed Mean:
                <strong>{{ formatNumber(meanOf(observed), DISCHARGE_DECIMALS) }} m³/s</strong>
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
                    Calibration Hydrograph: Observed vs Initial Run vs Calibrated
                  </h3>
                  <BaseBadge variant="primary" :text="`${methodLabel} Method`" />
                </div>
                <p class="text-xs text-gray-500 mt-0.5">
                  Simulated discharge before and after calibration against observed records (m³/s)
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
              <h3 class="font-bold text-base text-gray-900">Detailed Calibration Data</h3>
              <p class="text-xs text-gray-500">
                Observed vs simulated discharge per period, before and after calibration. A positive
                error reduction means the calibrated run is closer to observed.
              </p>
            </div>
            <DataTable :data="tableData" :headers="tableHeaders">
              <template #cell-errorReduction="{ row }">
                <span :class="row.isImproved ? 'text-emerald-600 font-semibold' : 'text-gray-600'">
                  {{ row.errorReduction }}
                </span>
              </template>
            </DataTable>
          </div>
        </template>
      </Card>
    </section>
  </div>
</template>
