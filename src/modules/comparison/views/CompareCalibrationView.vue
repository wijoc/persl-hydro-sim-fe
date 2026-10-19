<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import Chart from 'chart.js/auto'
import DataTable from '@/core/components/organisms/DataTable.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import type { Methods } from '@/core/types/constant'
import type { CalibrationMonthlyRow } from '../types/comparison'

interface Props {
  projectId?: string | number
  projectName?: string
  basinName?: string
  selectedMethod?: Methods
}

const props = withDefaults(defineProps<Props>(), {
  projectId: 'proj_1',
  projectName: 'Baseline Simulation 2024',
  basinName: 'Ciliwung River Basin',
  selectedMethod: 'fj-mock',
})

// Current Method State (synced with props.selectedMethod, with user switcher)
const activeMethod = ref<Methods>(props.selectedMethod || 'fj-mock')
const activeCalibrationRun = ref<'run_opt' | 'run_intermediate'>('run_opt')

watch(
  () => props.selectedMethod,
  (newMethod) => {
    if (newMethod) {
      activeMethod.value = newMethod
    }
  },
)

// Chart Controls State
const showObserved = ref(true)
const showInitial = ref(true)
const showCalibrated = ref(true)

const chartCanvasRef = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null

// Data for FJ Mock Calibration
const fjMockCalibrationData: Record<'run_opt' | 'run_intermediate', CalibrationMonthlyRow[]> = {
  run_opt: [
    {
      month: 'Jan',
      observed: 85,
      initial: 70,
      calibrated: 83,
      initialDiff: -15,
      calibratedDiff: -2,
      errorReduction: 13,
      status: 'Converged',
    },
    {
      month: 'Feb',
      observed: 72,
      initial: 58,
      calibrated: 71,
      initialDiff: -14,
      calibratedDiff: -1,
      errorReduction: 13,
      status: 'Converged',
    },
    {
      month: 'Mar',
      observed: 115,
      initial: 95,
      calibrated: 113,
      initialDiff: -20,
      calibratedDiff: -2,
      errorReduction: 18,
      status: 'Converged',
    },
    {
      month: 'Apr',
      observed: 145,
      initial: 122,
      calibrated: 143,
      initialDiff: -23,
      calibratedDiff: -2,
      errorReduction: 21,
      status: 'Converged',
    },
    {
      month: 'May',
      observed: 185,
      initial: 158,
      calibrated: 182,
      initialDiff: -27,
      calibratedDiff: -3,
      errorReduction: 24,
      status: 'Converged',
    },
    {
      month: 'Jun',
      observed: 245,
      initial: 212,
      calibrated: 242,
      initialDiff: -33,
      calibratedDiff: -3,
      errorReduction: 30,
      status: 'Converged',
    },
    {
      month: 'Jul',
      observed: 290,
      initial: 252,
      calibrated: 287,
      initialDiff: -38,
      calibratedDiff: -3,
      errorReduction: 35,
      status: 'Converged',
    },
    {
      month: 'Aug',
      observed: 265,
      initial: 228,
      calibrated: 262,
      initialDiff: -37,
      calibratedDiff: -3,
      errorReduction: 34,
      status: 'Converged',
    },
    {
      month: 'Sep',
      observed: 175,
      initial: 148,
      calibrated: 173,
      initialDiff: -27,
      calibratedDiff: -2,
      errorReduction: 25,
      status: 'Converged',
    },
    {
      month: 'Oct',
      observed: 105,
      initial: 86,
      calibrated: 103,
      initialDiff: -19,
      calibratedDiff: -2,
      errorReduction: 17,
      status: 'Converged',
    },
    {
      month: 'Nov',
      observed: 78,
      initial: 62,
      calibrated: 77,
      initialDiff: -16,
      calibratedDiff: -1,
      errorReduction: 15,
      status: 'Converged',
    },
    {
      month: 'Dec',
      observed: 68,
      initial: 54,
      calibrated: 67,
      initialDiff: -14,
      calibratedDiff: -1,
      errorReduction: 13,
      status: 'Converged',
    },
  ],
  run_intermediate: [
    {
      month: 'Jan',
      observed: 85,
      initial: 70,
      calibrated: 78,
      initialDiff: -15,
      calibratedDiff: -7,
      errorReduction: 8,
      status: 'Improved',
    },
    {
      month: 'Feb',
      observed: 72,
      initial: 58,
      calibrated: 66,
      initialDiff: -14,
      calibratedDiff: -6,
      errorReduction: 8,
      status: 'Improved',
    },
    {
      month: 'Mar',
      observed: 115,
      initial: 95,
      calibrated: 106,
      initialDiff: -20,
      calibratedDiff: -9,
      errorReduction: 11,
      status: 'Improved',
    },
    {
      month: 'Apr',
      observed: 145,
      initial: 122,
      calibrated: 135,
      initialDiff: -23,
      calibratedDiff: -10,
      errorReduction: 13,
      status: 'Improved',
    },
    {
      month: 'May',
      observed: 185,
      initial: 158,
      calibrated: 172,
      initialDiff: -27,
      calibratedDiff: -13,
      errorReduction: 14,
      status: 'Improved',
    },
    {
      month: 'Jun',
      observed: 245,
      initial: 212,
      calibrated: 230,
      initialDiff: -33,
      calibratedDiff: -15,
      errorReduction: 18,
      status: 'Improved',
    },
    {
      month: 'Jul',
      observed: 290,
      initial: 252,
      calibrated: 272,
      initialDiff: -38,
      calibratedDiff: -18,
      errorReduction: 20,
      status: 'Improved',
    },
    {
      month: 'Aug',
      observed: 265,
      initial: 228,
      calibrated: 248,
      initialDiff: -37,
      calibratedDiff: -17,
      errorReduction: 20,
      status: 'Improved',
    },
    {
      month: 'Sep',
      observed: 175,
      initial: 148,
      calibrated: 162,
      initialDiff: -27,
      calibratedDiff: -13,
      errorReduction: 14,
      status: 'Improved',
    },
    {
      month: 'Oct',
      observed: 105,
      initial: 86,
      calibrated: 96,
      initialDiff: -19,
      calibratedDiff: -9,
      errorReduction: 10,
      status: 'Improved',
    },
    {
      month: 'Nov',
      observed: 78,
      initial: 62,
      calibrated: 71,
      initialDiff: -16,
      calibratedDiff: -7,
      errorReduction: 9,
      status: 'Improved',
    },
    {
      month: 'Dec',
      observed: 68,
      initial: 54,
      calibrated: 62,
      initialDiff: -14,
      calibratedDiff: -6,
      errorReduction: 8,
      status: 'Improved',
    },
  ],
}

// Data for NRECA Calibration
const nrecaCalibrationData: Record<'run_opt' | 'run_intermediate', CalibrationMonthlyRow[]> = {
  run_opt: [
    {
      month: 'Jan',
      observed: 85,
      initial: 102,
      calibrated: 87,
      initialDiff: 17,
      calibratedDiff: 2,
      errorReduction: 15,
      status: 'Converged',
    },
    {
      month: 'Feb',
      observed: 72,
      initial: 88,
      calibrated: 74,
      initialDiff: 16,
      calibratedDiff: 2,
      errorReduction: 14,
      status: 'Converged',
    },
    {
      month: 'Mar',
      observed: 115,
      initial: 138,
      calibrated: 117,
      initialDiff: 23,
      calibratedDiff: 2,
      errorReduction: 21,
      status: 'Converged',
    },
    {
      month: 'Apr',
      observed: 145,
      initial: 172,
      calibrated: 147,
      initialDiff: 27,
      calibratedDiff: 2,
      errorReduction: 25,
      status: 'Converged',
    },
    {
      month: 'May',
      observed: 185,
      initial: 218,
      calibrated: 189,
      initialDiff: 33,
      calibratedDiff: 4,
      errorReduction: 29,
      status: 'Converged',
    },
    {
      month: 'Jun',
      observed: 245,
      initial: 288,
      calibrated: 249,
      initialDiff: 43,
      calibratedDiff: 4,
      errorReduction: 39,
      status: 'Converged',
    },
    {
      month: 'Jul',
      observed: 290,
      initial: 340,
      calibrated: 295,
      initialDiff: 50,
      calibratedDiff: 5,
      errorReduction: 45,
      status: 'Converged',
    },
    {
      month: 'Aug',
      observed: 265,
      initial: 312,
      calibrated: 269,
      initialDiff: 47,
      calibratedDiff: 4,
      errorReduction: 43,
      status: 'Converged',
    },
    {
      month: 'Sep',
      observed: 175,
      initial: 206,
      calibrated: 178,
      initialDiff: 31,
      calibratedDiff: 3,
      errorReduction: 28,
      status: 'Converged',
    },
    {
      month: 'Oct',
      observed: 105,
      initial: 126,
      calibrated: 107,
      initialDiff: 21,
      calibratedDiff: 2,
      errorReduction: 19,
      status: 'Converged',
    },
    {
      month: 'Nov',
      observed: 78,
      initial: 95,
      calibrated: 80,
      initialDiff: 17,
      calibratedDiff: 2,
      errorReduction: 15,
      status: 'Converged',
    },
    {
      month: 'Dec',
      observed: 68,
      initial: 83,
      calibrated: 70,
      initialDiff: 15,
      calibratedDiff: 2,
      errorReduction: 13,
      status: 'Converged',
    },
  ],
  run_intermediate: [
    {
      month: 'Jan',
      observed: 85,
      initial: 102,
      calibrated: 94,
      initialDiff: 17,
      calibratedDiff: 9,
      errorReduction: 8,
      status: 'Improved',
    },
    {
      month: 'Feb',
      observed: 72,
      initial: 88,
      calibrated: 80,
      initialDiff: 16,
      calibratedDiff: 8,
      errorReduction: 8,
      status: 'Improved',
    },
    {
      month: 'Mar',
      observed: 115,
      initial: 138,
      calibrated: 126,
      initialDiff: 23,
      calibratedDiff: 11,
      errorReduction: 12,
      status: 'Improved',
    },
    {
      month: 'Apr',
      observed: 145,
      initial: 172,
      calibrated: 158,
      initialDiff: 27,
      calibratedDiff: 13,
      errorReduction: 14,
      status: 'Improved',
    },
    {
      month: 'May',
      observed: 185,
      initial: 218,
      calibrated: 202,
      initialDiff: 33,
      calibratedDiff: 17,
      errorReduction: 16,
      status: 'Improved',
    },
    {
      month: 'Jun',
      observed: 245,
      initial: 288,
      calibrated: 266,
      initialDiff: 43,
      calibratedDiff: 21,
      errorReduction: 22,
      status: 'Improved',
    },
    {
      month: 'Jul',
      observed: 290,
      initial: 340,
      calibrated: 315,
      initialDiff: 50,
      calibratedDiff: 25,
      errorReduction: 25,
      status: 'Improved',
    },
    {
      month: 'Aug',
      observed: 265,
      initial: 312,
      calibrated: 289,
      initialDiff: 47,
      calibratedDiff: 24,
      errorReduction: 23,
      status: 'Improved',
    },
    {
      month: 'Sep',
      observed: 175,
      initial: 206,
      calibrated: 191,
      initialDiff: 31,
      calibratedDiff: 16,
      errorReduction: 15,
      status: 'Improved',
    },
    {
      month: 'Oct',
      observed: 105,
      initial: 126,
      calibrated: 116,
      initialDiff: 21,
      calibratedDiff: 11,
      errorReduction: 10,
      status: 'Improved',
    },
    {
      month: 'Nov',
      observed: 78,
      initial: 95,
      calibrated: 87,
      initialDiff: 17,
      calibratedDiff: 9,
      errorReduction: 8,
      status: 'Improved',
    },
    {
      month: 'Dec',
      observed: 68,
      initial: 83,
      calibrated: 76,
      initialDiff: 15,
      calibratedDiff: 8,
      errorReduction: 7,
      status: 'Improved',
    },
  ],
}

// Active dataset
const activeMonthlyData = computed<CalibrationMonthlyRow[]>(() => {
  const dataset = activeMethod.value === 'fj-mock' ? fjMockCalibrationData : nrecaCalibrationData
  return dataset[activeCalibrationRun.value]
})

const methodLabel = computed(() => (activeMethod.value === 'fj-mock' ? 'FJ Mock' : 'NRECA'))
const runLabel = computed(() =>
  activeCalibrationRun.value === 'run_opt' ? 'Run #3 (Optimized)' : 'Run #2 (Intermediate)',
)

// Statistical Metrics
const stats = computed(() => {
  if (activeMethod.value === 'fj-mock') {
    const isOpt = activeCalibrationRun.value === 'run_opt'
    return {
      initial: {
        rmse: '25.62 m³/s',
        nse: '0.724',
        mae: '22.67 m³/s',
        peakDiff: '-38.0 m³/s',
        bias: '-14.9%',
      },
      calibrated: {
        rmse: isOpt ? '2.41 m³/s' : '12.85 m³/s',
        nse: isOpt ? '0.991' : '0.912',
        mae: isOpt ? '2.17 m³/s' : '11.42 m³/s',
        peakDiff: isOpt ? '-3.0 m³/s' : '-18.0 m³/s',
        bias: isOpt ? '-1.4%' : '-7.5%',
      },
      improvement: {
        rmseDrop: isOpt ? '90.6%' : '49.8%',
        nseGain: isOpt ? '+0.267' : '+0.188',
        summary: isOpt
          ? 'Calibrated parameters eliminated dry season underestimation and achieved 90.6% RMSE reduction.'
          : 'Intermediate parameter adjustment reduced simulation error by half.',
      },
      parameterDeltas: [
        { name: 'Infiltration Coeff (k)', initial: '0.50', calibrated: isOpt ? '0.38' : '0.44' },
        {
          name: 'Soil Moisture Capacity',
          initial: '100 mm',
          calibrated: isOpt ? '160 mm' : '130 mm',
        },
        { name: 'Runoff Coeff (c)', initial: '0.50', calibrated: isOpt ? '0.42' : '0.46' },
        { name: 'Baseflow Factor (bf)', initial: '0.50', calibrated: isOpt ? '0.65' : '0.58' },
      ],
    }
  }

  const isOpt = activeCalibrationRun.value === 'run_opt'
  return {
    initial: {
      rmse: '31.45 m³/s',
      nse: '0.685',
      mae: '28.10 m³/s',
      peakDiff: '+50.0 m³/s',
      bias: '+18.4%',
    },
    calibrated: {
      rmse: isOpt ? '3.32 m³/s' : '16.20 m³/s',
      nse: isOpt ? '0.985' : '0.895',
      mae: isOpt ? '2.92 m³/s' : '14.50 m³/s',
      peakDiff: isOpt ? '+5.0 m³/s' : '+25.0 m³/s',
      bias: isOpt ? '+1.9%' : '+9.5%',
    },
    improvement: {
      rmseDrop: isOpt ? '89.4%' : '48.5%',
      nseGain: isOpt ? '+0.300' : '+0.210',
      summary: isOpt
        ? 'Soil moisture retention adjustment successfully dampened monsoon overestimation by 45 m³/s.'
        : 'Intermediate parameter updates brought peak monsoon runoff within moderate tolerances.',
    },
    parameterDeltas: [
      {
        name: 'Moisture Capacity (Wmax)',
        initial: '100 mm',
        calibrated: isOpt ? '180 mm' : '140 mm',
      },
      {
        name: 'Subsurface Storage (Smax)',
        initial: '100 mm',
        calibrated: isOpt ? '150 mm' : '125 mm',
      },
      { name: 'Discharge Coeff (C)', initial: '0.50', calibrated: isOpt ? '0.35' : '0.42' },
      { name: 'Initial Moisture Ratio', initial: '0.50', calibrated: isOpt ? '0.62' : '0.56' },
    ],
  }
})

// Table Headers
const tableHeaders = computed(() => [
  { text: 'Month', key: 'month' },
  { text: 'Observed Gauge (m³/s)', key: 'observed' },
  { text: 'Initial Run (Uncalibrated)', key: 'initial' },
  { text: `Calibrated (${runLabel.value})`, key: 'calibrated' },
  { text: 'Initial Error', key: 'initialDiff' },
  { text: 'Calibrated Error', key: 'calibratedDiff' },
  { text: 'Error Reduction', key: 'errorReduction' },
  { text: 'Fidelity Status', key: 'status' },
])

// Computed Table Data
const tableData = computed(() => {
  return activeMonthlyData.value.map((row) => ({
    month: row.month,
    observed: `${row.observed.toFixed(1)} m³/s`,
    initial: `${row.initial.toFixed(1)} m³/s`,
    calibrated: `${row.calibrated.toFixed(1)} m³/s`,
    initialDiff: `${row.initialDiff > 0 ? '+' : ''}${row.initialDiff.toFixed(1)} m³/s`,
    calibratedDiff: `${row.calibratedDiff > 0 ? '+' : ''}${row.calibratedDiff.toFixed(1)} m³/s`,
    errorReduction: `+${row.errorReduction.toFixed(1)} m³/s`,
    status: row.status,
  }))
})

// Chart Render Method
const renderChart = () => {
  if (!chartCanvasRef.value) return

  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }

  const ctx = chartCanvasRef.value.getContext('2d')
  if (!ctx) return

  const dataRows = activeMonthlyData.value
  const labels = dataRows.map((d) => d.month)

  // Line Chart: 3 Series Overlay
  // 1. Observed: Slate #0f172a (Dashed line)
  // 2. Initial Run (Uncalibrated): Muted Slate / Red #ef4444 with dashed
  // 3. Calibrated Run: Primary / Emerald #009689 (Solid curve with gradient fill)
  const datasets = []

  if (showObserved.value) {
    datasets.push({
      label: 'Observed Discharge (Gauge Baseline)',
      data: dataRows.map((d) => d.observed),
      borderColor: '#0f172a',
      backgroundColor: 'rgba(15, 23, 42, 0.05)',
      borderWidth: 2.5,
      borderDash: [5, 4],
      pointBackgroundColor: '#0f172a',
      pointBorderColor: '#ffffff',
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
      tension: 0.3,
      fill: false,
    })
  }

  if (showInitial.value) {
    datasets.push({
      label: 'Initial Run (Uncalibrated)',
      data: dataRows.map((d) => d.initial),
      borderColor: '#94a3b8',
      backgroundColor: 'rgba(148, 163, 184, 0.10)',
      borderWidth: 2,
      borderDash: [3, 3],
      pointBackgroundColor: '#94a3b8',
      pointBorderColor: '#ffffff',
      pointBorderWidth: 1.5,
      pointRadius: 3.5,
      pointHoverRadius: 5,
      tension: 0.3,
      fill: false,
    })
  }

  if (showCalibrated.value) {
    const calGradient = ctx.createLinearGradient(0, 0, 0, 300)
    calGradient.addColorStop(0, 'rgba(0, 150, 137, 0.24)')
    calGradient.addColorStop(1, 'rgba(0, 150, 137, 0.01)')

    datasets.push({
      label: `Calibrated Simulation (${runLabel.value})`,
      data: dataRows.map((d) => d.calibrated),
      borderColor: '#009689',
      backgroundColor: calGradient,
      borderWidth: 2.5,
      pointBackgroundColor: '#009689',
      pointBorderColor: '#ffffff',
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
      tension: 0.35,
      fill: true,
    })
  }

  chartInstance = new Chart(chartCanvasRef.value, {
    type: 'line',
    data: {
      labels,
      datasets,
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
          backgroundColor: '#0f172a',
          titleColor: '#ffffff',
          bodyColor: '#e2e8f0',
          borderColor: '#334155',
          borderWidth: 1,
          padding: 10,
          boxPadding: 4,
          usePointStyle: true,
          callbacks: {
            label(context) {
              return ` ${context.dataset.label}: ${context.parsed.y} m³/s`
            },
          },
        },
      },
      scales: {
        x: {
          grid: { color: '#f1f5f9' },
          ticks: { color: '#64748b', font: { size: 12, weight: 500 } },
        },
        y: {
          title: {
            display: true,
            text: 'Discharge (m³/s)',
            color: '#64748b',
            font: { size: 12, weight: 600 },
          },
          grid: { color: '#f1f5f9' },
          ticks: { color: '#64748b', font: { size: 12 } },
          beginAtZero: true,
        },
      },
    },
  })
}

onMounted(() => {
  nextTick(() => {
    renderChart()
  })
})

watch(
  [
    activeMethod,
    activeCalibrationRun,
    showObserved,
    showInitial,
    showCalibrated,
    () => props.projectId,
  ],
  () => {
    nextTick(() => {
      renderChart()
    })
  },
)

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <!-- Active Comparison Header & Calibration Controls -->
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
            <h4 class="font-bold text-gray-900 text-sm md:text-base">
              Project vs Calibration Optimization
            </h4>
            <BaseBadge variant="success" text="Self-Calibration Run" />
          </div>
          <p class="text-xs text-gray-500">
            Project: <strong class="text-gray-700">{{ projectName }}</strong> • Method:
            <span class="text-gray-700">{{ methodLabel }}</span> • Basin:
            <span class="text-gray-700">{{ basinName }}</span>
          </p>
        </div>
      </div>

      <!-- Quick Switchers (Method & Calibration Run) -->
      <div class="flex flex-wrap items-center gap-2">
        <!-- Method Pills -->
        <div class="inline-flex rounded-lg bg-gray-100 p-0.5 border border-gray-200 text-xs">
          <button
            type="button"
            class="px-2.5 py-1 rounded-md font-medium transition-colors"
            :class="
              activeMethod === 'fj-mock'
                ? 'bg-white text-primary shadow-xs font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            "
            @click="activeMethod = 'fj-mock'"
          >
            FJ Mock
          </button>
          <button
            type="button"
            class="px-2.5 py-1 rounded-md font-medium transition-colors"
            :class="
              activeMethod === 'nreca'
                ? 'bg-white text-primary shadow-xs font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            "
            @click="activeMethod = 'nreca'"
          >
            NRECA
          </button>
        </div>

        <!-- Iteration Selector -->
        <div
          class="inline-flex rounded-lg bg-white p-0.5 border border-gray-200 text-xs shadow-2xs"
        >
          <button
            type="button"
            class="px-2.5 py-1 rounded-md font-medium transition-colors"
            :class="
              activeCalibrationRun === 'run_opt'
                ? 'bg-primary text-white font-semibold shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            "
            @click="activeCalibrationRun = 'run_opt'"
          >
            Final Run #3
          </button>
          <button
            type="button"
            class="px-2.5 py-1 rounded-md font-medium transition-colors"
            :class="
              activeCalibrationRun === 'run_intermediate'
                ? 'bg-primary text-white font-semibold shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            "
            @click="activeCalibrationRun = 'run_intermediate'"
          >
            Intermediate #2
          </button>
        </div>
      </div>
    </div>

    <!-- 1. Overall Performance Statistics Cards -->
    <section class="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
      <!-- Initial Uncalibrated Card -->
      <Card class-name="border border-gray-200 shadow-xs">
        <template #body>
          <div class="p-4 flex flex-col justify-between h-full gap-4">
            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-semibold uppercase tracking-wider text-gray-400"
                  >Pre-Calibration</span
                >
                <BaseBadge variant="secondary" text="Initial Run" />
              </div>
              <h3 class="font-bold text-base text-gray-900 mb-1">Default Parameters</h3>
              <p class="text-xs text-gray-500 mb-4">
                Raw hydrological model output before catchment parameter optimization.
              </p>

              <div class="grid grid-cols-2 gap-3 text-xs">
                <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <span class="text-gray-500 block mb-0.5">NSE Score</span>
                  <span class="font-bold text-base text-gray-900">{{ stats.initial.nse }}</span>
                </div>

                <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <span class="text-gray-500 block mb-0.5">RMSE</span>
                  <span class="font-bold text-base text-gray-900">{{ stats.initial.rmse }}</span>
                </div>

                <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <span class="text-gray-500 block mb-0.5">MAE</span>
                  <span class="font-bold text-sm text-gray-800">{{ stats.initial.mae }}</span>
                </div>

                <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <span class="text-gray-500 block mb-0.5">Peak Error</span>
                  <span class="font-bold text-sm text-gray-800">{{ stats.initial.peakDiff }}</span>
                </div>
              </div>
            </div>

            <div
              class="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500"
            >
              <span
                >Overall Bias: <strong>{{ stats.initial.bias }}</strong></span
              >
            </div>
          </div>
        </template>
      </Card>

      <!-- Calibrated Optimized Card -->
      <Card class-name="border border-emerald-300 shadow-xs">
        <template #body>
          <div class="p-4 flex flex-col justify-between h-full gap-4">
            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-semibold uppercase tracking-wider text-emerald-600"
                  >Post-Calibration</span
                >
                <BaseBadge variant="success" text="Calibrated" />
              </div>
              <h3 class="font-bold text-base text-gray-900 mb-1">Optimized Parameters</h3>
              <p class="text-xs text-emerald-700 font-medium mb-4">
                {{ runLabel }} (Validated Calibration)
              </p>

              <div class="grid grid-cols-2 gap-3 text-xs">
                <div class="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100">
                  <span class="text-gray-500 block mb-0.5">NSE Score</span>
                  <div class="flex items-baseline gap-1">
                    <span class="font-bold text-base text-gray-900">{{
                      stats.calibrated.nse
                    }}</span>
                    <span class="text-[10px] text-emerald-600 font-semibold">{{
                      stats.improvement.nseGain
                    }}</span>
                  </div>
                </div>

                <div class="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100">
                  <span class="text-gray-500 block mb-0.5">RMSE</span>
                  <div class="flex items-baseline gap-1">
                    <span class="font-bold text-base text-gray-900">{{
                      stats.calibrated.rmse
                    }}</span>
                    <span class="text-[10px] text-emerald-600 font-semibold"
                      >-{{ stats.improvement.rmseDrop }}</span
                    >
                  </div>
                </div>

                <div class="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100">
                  <span class="text-gray-500 block mb-0.5">MAE</span>
                  <span class="font-bold text-sm text-gray-800">{{ stats.calibrated.mae }}</span>
                </div>

                <div class="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100">
                  <span class="text-gray-500 block mb-0.5">Peak Error</span>
                  <span class="font-bold text-sm text-gray-800">{{
                    stats.calibrated.peakDiff
                  }}</span>
                </div>
              </div>
            </div>

            <div
              class="pt-3 border-t border-emerald-100 flex items-center justify-between text-xs text-gray-500"
            >
              <span
                >Overall Bias:
                <strong class="text-emerald-700">{{ stats.calibrated.bias }}</strong></span
              >
            </div>
          </div>
        </template>
      </Card>

      <!-- Parameter Sensitivity & Calibration Summary Card -->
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
                  <h3 class="font-bold text-base text-gray-900">Calibration Progress</h3>
                </div>
                <BaseBadge variant="primary" text="Convergence" />
              </div>

              <p class="text-xs text-gray-600 mb-3 leading-relaxed">
                {{ stats.improvement.summary }}
              </p>

              <div class="space-y-1.5 pt-1 border-t border-blue-100 text-xs">
                <div
                  v-for="param in stats.parameterDeltas"
                  :key="param.name"
                  class="flex items-center justify-between py-1 px-2 rounded bg-white/70 border border-blue-50"
                >
                  <span class="text-gray-600 font-medium text-[11px]">{{ param.name }}</span>
                  <div class="flex items-center gap-1.5 text-[11px]">
                    <span class="text-gray-400 line-through">{{ param.initial }}</span>
                    <span class="text-gray-400">→</span>
                    <span class="font-bold text-primary">{{ param.calibrated }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div
              class="pt-3 border-t border-blue-100 text-[11px] text-gray-500 flex items-center justify-between"
            >
              <span
                >Method: <strong>{{ methodLabel }}</strong></span
              >
              <span class="text-emerald-600 font-semibold"
                >{{ stats.improvement.rmseDrop }} Error Drop</span
              >
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- 2. Interactive Hydrograph Calibration Comparison Graph -->
    <section>
      <Card>
        <template #body>
          <div class="p-5 flex flex-col gap-5">
            <!-- Graph Header & Control Bar -->
            <div
              class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-gray-100"
            >
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="font-bold text-base text-gray-900">
                    Calibration Hydrograph: Observed vs Initial Run vs {{ runLabel }}
                  </h3>
                  <BaseBadge variant="primary" :text="`${methodLabel} Method`" />
                </div>
                <p class="text-xs text-gray-500 mt-0.5">
                  Demonstrating simulation alignment before and after parameter calibration against
                  observed records
                </p>
              </div>

              <!-- Controls: Series Toggles -->
              <div class="flex flex-wrap items-center gap-3">
                <div class="flex items-center gap-2 text-xs">
                  <label class="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      v-model="showObserved"
                      type="checkbox"
                      class="rounded border-gray-300 text-slate-900 focus:ring-slate-900"
                    />
                    <span class="flex items-center gap-1 text-gray-700 font-medium">
                      <span class="w-2.5 h-0.5 bg-slate-900 rounded-sm"></span>
                      Observed
                    </span>
                  </label>

                  <label class="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      v-model="showInitial"
                      type="checkbox"
                      class="rounded border-gray-300 text-gray-400 focus:ring-gray-400"
                    />
                    <span class="flex items-center gap-1 text-gray-700 font-medium">
                      <span class="w-2.5 h-0.5 bg-gray-400 border-dashed rounded-sm"></span>
                      Initial Run
                    </span>
                  </label>

                  <label class="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      v-model="showCalibrated"
                      type="checkbox"
                      class="rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <span class="flex items-center gap-1 text-gray-700 font-medium">
                      <span class="w-2.5 h-2.5 rounded-full bg-primary"></span>
                      Calibrated
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <!-- Canvas Container -->
            <div class="relative w-full h-80">
              <canvas ref="chartCanvasRef"></canvas>
            </div>

            <!-- Graph Legend / Footnote -->
            <div
              class="flex flex-wrap items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100"
            >
              <div class="flex items-center gap-4">
                <span class="flex items-center gap-1.5">
                  <span class="w-3 h-0.5 bg-slate-900 border-dashed"></span>
                  <strong>Observed Discharge</strong>: Station Gauge Ground Truth
                </span>
                <span class="flex items-center gap-1.5">
                  <span class="w-3 h-0.5 bg-gray-400 border-dashed"></span>
                  <strong>Initial Run</strong>: Default Parameters
                </span>
                <span class="flex items-center gap-1.5">
                  <span class="w-3 h-0.5 bg-primary"></span>
                  <strong>Calibrated Run</strong>: Optimized Water Balance
                </span>
              </div>
              <span class="text-gray-400">Unit: m³/s (Mean Monthly Flow)</span>
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- 3. Detailed Monthly Comparison Data Table -->
    <section>
      <Card>
        <template #body>
          <div class="p-5 flex flex-col gap-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 class="font-bold text-base text-gray-900">Detailed Monthly Calibration Data</h3>
                <p class="text-xs text-gray-500">
                  Pre-calibration vs post-calibration flow rate variances and monthly error
                  reduction
                </p>
              </div>

              <div class="flex items-center gap-2">
                <BaseBadge
                  variant="success"
                  :text="`Overall RMSE Improvement: ${stats.improvement.rmseDrop}`"
                />
              </div>
            </div>

            <!-- DataTable Component -->
            <DataTable :data="tableData" :headers="tableHeaders">
              <template #cell-status="{ row }">
                <BaseBadge
                  :variant="row.status === 'Converged' ? 'success' : 'primary'"
                  :text="row.status"
                />
              </template>
            </DataTable>
          </div>
        </template>
      </Card>
    </section>
  </div>
</template>
