<script setup lang="ts">
/**
 * One section of the report preview, laid out like the generated PDF:
 * heading with the accent bar, stat cards, tinted tables and method-colored charts.
 * Values are placeholders ("—"); the real numbers only exist in the generated report.
 */
import { computed } from 'vue'
import { METHOD_COLORS, METHOD_LABELS, type Methods } from '@/core/types/constant'
import type { ReportSectionKey } from '@/modules/report/types/report'

interface Props {
  sectionKey: ReportSectionKey
  basinName: string
  projectName: string
  datasetName: string
  resolutionLabel: string
  methods: Methods[]
  mapImageUrl: string
  isRenderingMap: boolean
  mapImageError: string
}

const props = defineProps<Props>()

const EMPTY = '—'

/** Shared classes, so every card and table looks the same */
const CARD_CLASS = 'flex flex-col gap-0.5 border-1 border-gray-200 rounded-lg px-2.5 py-2'
const CARD_LABEL_CLASS = 'text-[10px] text-gray-500'
const CARD_VALUE_CLASS = 'text-sm font-semibold text-gray-900 break-words'
const GROUP_LABEL_CLASS = 'text-[10px] font-semibold uppercase tracking-wide text-gray-500'
const TABLE_CLASS = [
  'w-full text-[11px] border-1 border-gray-200',
  '[&_th]:bg-accent [&_th]:text-left [&_th]:font-semibold [&_th]:text-gray-900 [&_th]:px-2 [&_th]:py-1.5 [&_th]:border-1 [&_th]:border-gray-200 [&_th]:align-top',
  '[&_td]:px-2 [&_td]:py-1 [&_td]:border-1 [&_td]:border-gray-200 [&_td]:text-gray-700 [&_td]:whitespace-nowrap',
].join(' ')
const BADGE_CLASS = 'inline-block rounded px-1.5 py-0.5 text-[10px] font-medium text-white'
const OBSERVED_COLOR = '#111827'

/** Every method of the project, or both methods while no project is selected */
const methods = computed<Methods[]>(() => {
  if (props.methods.length > 0) return props.methods
  return ['fj-mock', 'nreca']
})

const resolutionText = computed(() => props.resolutionLabel.toLowerCase() || 'simulation')

/** Section titles and subtitles, as the PDF writes them */
const heading = computed(() => {
  switch (props.sectionKey) {
    case 'summary':
      return { title: 'Summary', subtitle: '' }
    case 'parameter':
      return {
        title: 'Simulation Parameters',
        subtitle: 'Hydrological parameters used for this simulation run',
      }
    case 'projectStructure':
      return {
        title: 'Project Structure',
        subtitle:
          'The project with its simulations, calibrations and scenarios, and the regression metrics of each simulation',
      }
    case 'dischargeChart':
      return {
        title: 'Discharge Hydrograph',
        subtitle: `Observed discharge vs simulated run-off across ${resolutionText.value} periods`,
      }
    case 'dependableFlowChart':
      return {
        title: 'Dependable Flow per Period (Q80) vs Observed Discharge',
        subtitle: 'Flow available 80% of the time within each period, against observed discharge',
      }
    case 'regressionMetric':
      return {
        title: 'Regression Metrics',
        subtitle: 'Simulated against observed discharge, for every simulation of the project',
      }
    case 'periodicFlowBreakdownTable':
      return {
        title: 'Periodic Flow Breakdown',
        subtitle: 'Per period rainfall, discharge and dependable flow',
      }
    case 'gisMap':
      return { title: 'GIS Map', subtitle: `Basin ${props.basinName}` }
    case 'rawTimeseriesData':
      return { title: 'Raw Timeseries Data', subtitle: `Dataset ${props.datasetName}` }
    default:
      return { title: '', subtitle: '' }
  }
})

const summaryCards = [
  'Total Simulation',
  'Total Calibration',
  'Total Scenario',
  'Best NSE Score',
  'Latest Simulation At',
]

const projectCards = computed(() => [
  { label: 'Type', value: 'Project' },
  { label: 'Basin', value: props.basinName },
  { label: 'Methods', value: methods.value.map((method) => METHOD_LABELS[method]).join(' & ') },
  { label: 'Simulation Resolution', value: props.resolutionLabel || EMPTY },
  { label: 'Dataset', value: props.datasetName },
  { label: 'Dataset Period', value: EMPTY },
  { label: 'Dataset Resolution', value: EMPTY },
  { label: 'Status', value: EMPTY },
  { label: 'Created At', value: EMPTY },
])

const catchmentParameters = [
  'Infiltration Coefficient',
  'Runoff Coefficient',
  'Soil Moisture Capacity',
  'Baseflow Factor',
  'Exposed Surface Factor',
  'Soil Heat Flux Density',
  'Shortcut Constant',
  'Correction Factor',
  'Aerodynamic Roughness Multiplier',
  'Static Buoyancy Constant',
  'Wind Sensitivity Scaling Factor',
  'Angstrom Regression Constant',
  'Albedo',
]

const fjMockParameters = ['Initial Soil Moisture', 'Initial Groundwater Storage']

const regressionMetrics = ['NSE', 'RMSE', 'PBIAS (%)', 'R²']

/** Columns of the periodic flow table: shared ones, then three per method */
const periodicColumns = computed(() => {
  const columns = ['Period', 'Rainfall (mm/period)', 'ET (mm/period)', 'Observed (m³/s)']
  for (const method of methods.value) {
    const label = METHOD_LABELS[method]
    columns.push(
      `${label} Run-off (m³/s)`,
      `${label} Total Discharge (mm/period)`,
      `${label} Q80 (m³/s)`,
    )
  }
  return columns
})

const rawTimeseriesColumns = [
  'Date',
  'Rainfall (mm)',
  'ET (mm)',
  'Observed Discharge (m³/s)',
  'Temperature',
  'Humidity',
  'Wind Speed',
  'Pressure',
  'Sunlight Fraction',
]

const PLACEHOLDER_ROWS = 3

/** Illustrative chart lines (one year of periods), shaped like a wet and a dry season */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const CHART_WIDTH = 600
const CHART_HEIGHT = 120
const OBSERVED_SHAPE = [
  0.3, 0.38, 0.4, 0.36, 0.7, 0.6, 0.55, 0.3, 0.2, 0.15, 0.25, 0.12, 0.1, 0.08, 0.07, 0.06, 0.06,
  0.07, 0.1, 0.15, 0.3, 0.2, 0.35, 0.5,
]
/** How far each method's line sits from the observed one */
const METHOD_SCALES = [1.2, 1.35]

const toPoints = (values: number[]) =>
  values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * CHART_WIDTH
      const y = CHART_HEIGHT - value * CHART_HEIGHT * 0.85
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

/** Dependable flow is a smoothed, lower line than the run-off */
const chartLines = (isDependableFlow: boolean) => {
  const observed = { label: 'Observed Discharge', color: OBSERVED_COLOR, dashed: true }
  const lines = [{ ...observed, points: toPoints(OBSERVED_SHAPE) }]

  methods.value.forEach((method, index) => {
    const scale = METHOD_SCALES[index] ?? 1.1
    const values = OBSERVED_SHAPE.map((value) =>
      isDependableFlow ? Math.min(0.25, value * 0.5 + 0.03 * index) : Math.min(1, value * scale),
    )
    lines.push({
      label: `${METHOD_LABELS[method]} ${isDependableFlow ? 'Q80' : 'Run-off'}`,
      color: METHOD_COLORS[method],
      dashed: false,
      points: toPoints(values),
    })
  })

  return lines
}

const dischargeLines = computed(() => chartLines(false))
const dependableFlowLines = computed(() => chartLines(true))

/** Bar lengths for the regression metric charts, one bar per method */
const BAR_LENGTHS = [0.75, 0.5]

const flowSummaryCards = computed(() => [
  {
    title: 'Observed',
    subtitle: 'Mean discharge · whole simulation',
    note: 'Measured discharge, for comparison with the methods',
    color: OBSERVED_COLOR,
    rows: ['Discharge (m³/s)'],
  },
  ...methods.value.map((method) => ({
    title: METHOD_LABELS[method],
    subtitle: 'Dependable Flow (Q80) · whole simulation',
    note: 'Flow available 80% of the time',
    color: METHOD_COLORS[method],
    rows: ['Run-off (m³/s)', 'Q80 per period'],
  })),
])
</script>

<template>
  <div class="flex flex-col gap-3">
    <!-- Heading with the accent bar -->
    <div class="border-l-4 border-primary pl-2.5">
      <h2 class="text-base font-semibold text-gray-900 leading-tight">{{ heading.title }}</h2>
      <p v-if="heading.subtitle" class="text-xs text-gray-500">{{ heading.subtitle }}</p>
    </div>

    <!-- Summary -->
    <template v-if="sectionKey === 'summary'">
      <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2">
        <div v-for="label in summaryCards" :key="label" :class="CARD_CLASS">
          <span :class="CARD_LABEL_CLASS">{{ label }}</span>
          <span :class="CARD_VALUE_CLASS">{{ EMPTY }}</span>
        </div>
      </div>
      <span :class="GROUP_LABEL_CLASS">Project</span>
      <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2">
        <div v-for="card in projectCards" :key="card.label" :class="CARD_CLASS">
          <span :class="CARD_LABEL_CLASS">{{ card.label }}</span>
          <span :class="CARD_VALUE_CLASS">{{ card.value }}</span>
        </div>
      </div>
    </template>

    <!-- Simulation Parameters -->
    <template v-else-if="sectionKey === 'parameter'">
      <span :class="GROUP_LABEL_CLASS">Catchment Parameters</span>
      <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2">
        <div v-for="label in catchmentParameters" :key="label" :class="CARD_CLASS">
          <span :class="CARD_LABEL_CLASS">{{ label }}</span>
          <span :class="CARD_VALUE_CLASS">{{ EMPTY }}</span>
        </div>
      </div>
      <template v-if="methods.includes('fj-mock')">
        <span :class="GROUP_LABEL_CLASS">FJ Mock Extra Parameters</span>
        <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2">
          <div v-for="label in fjMockParameters" :key="label" :class="CARD_CLASS">
            <span :class="CARD_LABEL_CLASS">{{ label }}</span>
            <span :class="CARD_VALUE_CLASS">{{ EMPTY }}</span>
          </div>
        </div>
      </template>
    </template>

    <!-- Project Structure -->
    <div v-else-if="sectionKey === 'projectStructure'" class="overflow-x-auto">
      <table :class="TABLE_CLASS">
        <thead>
          <tr>
            <th
              v-for="column in [
                'Name',
                'Type',
                'Status',
                'Method',
                'NSE',
                'RMSE',
                'PBIAS',
                'R-square',
                'Date',
              ]"
              :key="column"
            >
              {{ column }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="font-semibold">{{ projectName }}</td>
            <td><span :class="[BADGE_CLASS, 'bg-primary']">Project</span></td>
            <td>{{ EMPTY }}</td>
            <td>{{ methods.map((method) => METHOD_LABELS[method]).join(' & ') }}</td>
            <td v-for="column in 5" :key="column">{{ EMPTY }}</td>
          </tr>
          <tr v-for="method in methods" :key="method">
            <td class="font-semibold pl-5!">Simulation ({{ METHOD_LABELS[method] }})</td>
            <td><span :class="[BADGE_CLASS, 'bg-blue-500']">Simulation</span></td>
            <td>{{ EMPTY }}</td>
            <td>{{ METHOD_LABELS[method] }}</td>
            <td v-for="column in 5" :key="column">{{ EMPTY }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Discharge Hydrograph and Dependable Flow charts -->
    <template v-else-if="sectionKey === 'dischargeChart' || sectionKey === 'dependableFlowChart'">
      <template v-if="sectionKey === 'dependableFlowChart'">
        <div>
          <h3 class="text-sm font-semibold text-gray-900">
            Flow Summary <span class="text-xs font-normal text-gray-400">· whole simulation</span>
          </h3>
          <p class="text-xs text-gray-500">
            How much flow the river can be relied on, and its driest and wettest periods.
          </p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
          <div
            v-for="card in flowSummaryCards"
            :key="card.title"
            class="border-1 border-gray-200 rounded-lg border-l-4 px-3 py-2 flex flex-col gap-1"
            :style="{ borderLeftColor: card.color }"
          >
            <span
              class="text-xs font-semibold"
              :style="{ color: card.color === OBSERVED_COLOR ? undefined : card.color }"
            >
              {{ card.title }}
            </span>
            <span class="text-[10px] text-gray-500">{{ card.subtitle }}</span>
            <span class="text-lg font-bold text-gray-900">
              {{ EMPTY }} <span class="text-[10px] font-normal text-gray-400">m³/s</span>
            </span>
            <span class="text-[10px] text-gray-500">{{ card.note }}</span>
            <table class="w-full text-[10px] mt-1 border-t-1 border-gray-100">
              <thead>
                <tr class="text-gray-400">
                  <th></th>
                  <th class="text-right font-normal">Lowest</th>
                  <th class="text-right font-normal">Mean</th>
                  <th class="text-right font-normal">Highest</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in card.rows" :key="row">
                  <td class="text-gray-600">{{ row }}</td>
                  <td class="text-right font-semibold">{{ EMPTY }}</td>
                  <td class="text-right font-semibold">{{ EMPTY }}</td>
                  <td class="text-right font-semibold">{{ EMPTY }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <div class="bg-gray-50 rounded-lg px-4 py-3">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-xs font-semibold text-gray-900">Each year</span>
          <div class="flex flex-wrap gap-3">
            <span
              v-for="line in sectionKey === 'dischargeChart' ? dischargeLines : dependableFlowLines"
              :key="line.label"
              class="flex items-center gap-1.5 text-[10px] text-gray-600"
            >
              <span class="size-2 rounded-full" :style="{ backgroundColor: line.color }"></span>
              {{ line.label }}
            </span>
          </div>
        </div>
        <div class="flex gap-2">
          <span
            class="text-[10px] font-semibold text-gray-500 [writing-mode:vertical-rl] rotate-180 text-center"
          >
            {{ sectionKey === 'dischargeChart' ? 'Discharge (m³/s)' : 'Q80 (m³/s)' }}
          </span>
          <div class="flex-1 min-w-0">
            <svg
              :viewBox="`0 -4 ${CHART_WIDTH} ${CHART_HEIGHT + 8}`"
              class="w-full h-28"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <line
                v-for="row in 4"
                :key="row"
                x1="0"
                :x2="CHART_WIDTH"
                :y1="(CHART_HEIGHT / 4) * row"
                :y2="(CHART_HEIGHT / 4) * row"
                stroke="#E5E7EB"
                stroke-width="1"
                vector-effect="non-scaling-stroke"
              />
              <polyline
                v-for="line in sectionKey === 'dischargeChart'
                  ? [...dischargeLines].reverse()
                  : [...dependableFlowLines].reverse()"
                :key="line.label"
                :points="line.points"
                fill="none"
                :stroke="line.color"
                stroke-width="2"
                :stroke-dasharray="line.dashed ? '5 4' : undefined"
                stroke-linejoin="round"
                vector-effect="non-scaling-stroke"
              />
            </svg>
            <div class="flex justify-between text-[10px] text-gray-500">
              <span v-for="month in MONTHS" :key="month">{{ month }}</span>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Regression Metrics -->
    <template v-else-if="sectionKey === 'regressionMetric'">
      <div class="bg-gray-50 rounded-lg px-4 py-3 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div v-for="metric in regressionMetrics" :key="metric" class="flex flex-col gap-2">
          <span class="text-[11px] font-semibold text-gray-900 text-center">{{ metric }}</span>
          <div
            v-for="(method, index) in methods"
            :key="method"
            class="h-5 bg-primary rounded-sm"
            :style="{ width: `${(BAR_LENGTHS[index] ?? 0.6) * 100}%` }"
            :title="`Simulation (${METHOD_LABELS[method]})`"
          ></div>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table :class="TABLE_CLASS">
          <thead>
            <tr>
              <th
                v-for="column in ['Simulation', 'Method', 'Date', ...regressionMetrics]"
                :key="column"
              >
                {{ column }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="method in methods" :key="method">
              <td class="font-semibold">Simulation ({{ METHOD_LABELS[method] }})</td>
              <td>{{ METHOD_LABELS[method] }}</td>
              <td v-for="column in 5" :key="column">{{ EMPTY }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <!-- Periodic Flow Breakdown -->
    <div v-else-if="sectionKey === 'periodicFlowBreakdownTable'" class="overflow-x-auto">
      <table :class="TABLE_CLASS">
        <thead>
          <tr>
            <th v-for="column in periodicColumns" :key="column">{{ column }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in PLACEHOLDER_ROWS" :key="row">
            <td v-for="column in periodicColumns" :key="column">{{ EMPTY }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- GIS Map: the same image that is sent with the report -->
    <template v-else-if="sectionKey === 'gisMap'">
      <img
        v-if="mapImageUrl && !isRenderingMap"
        :src="mapImageUrl"
        :alt="`Map of ${basinName}`"
        class="w-full rounded-lg border-1 border-gray-200"
      />
      <div
        v-else
        class="h-48 w-full bg-gray-100 rounded-lg flex items-center justify-center text-sm"
        :class="mapImageError ? 'text-destructive' : 'text-gray-500'"
      >
        <template v-if="isRenderingMap">Preparing the map image...</template>
        <template v-else-if="mapImageError">{{ mapImageError }}</template>
        <template v-else>Select a basin to see its map.</template>
      </div>
    </template>

    <!-- Raw Timeseries Data -->
    <div v-else-if="sectionKey === 'rawTimeseriesData'" class="overflow-x-auto">
      <table :class="TABLE_CLASS">
        <thead>
          <tr>
            <th v-for="column in rawTimeseriesColumns" :key="column">{{ column }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in PLACEHOLDER_ROWS" :key="row">
            <td v-for="column in rawTimeseriesColumns" :key="column">{{ EMPTY }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
