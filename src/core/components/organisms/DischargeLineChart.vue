<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import Chart from 'chart.js/auto'
import type { ChartDataset } from 'chart.js'
import type { ChartSeries } from '@/core/types/chart'

interface Props {
  labels: string[]
  series: ChartSeries[]
  yLabel?: string
  unit?: string
  showLegend?: boolean
  showXGrid?: boolean
  /** Decimal places in tooltip values. Raw value is shown when omitted. */
  valueDecimals?: number
}

const props = withDefaults(defineProps<Props>(), {
  yLabel: 'Discharge (m³/s)',
  unit: 'm³/s',
  showLegend: false,
  showXGrid: true,
  valueDecimals: undefined,
})

const DEFAULT_DASH = [5, 4]

const canvasRef = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart<'line', (number | null)[], string> | null = null

const hexToRgba = (hex: string, alpha: number) => {
  const value = hex.replace('#', '')
  const r = parseInt(value.substring(0, 2), 16)
  const g = parseInt(value.substring(2, 4), 16)
  const b = parseInt(value.substring(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

const buildDatasets = (ctx: CanvasRenderingContext2D): ChartDataset<'line', (number | null)[]>[] =>
  props.series.map((s) => {
    let backgroundColor: string | CanvasGradient = hexToRgba(s.color, 0.05)
    if (s.fill) {
      const gradient = ctx.createLinearGradient(0, 0, 0, 300)
      gradient.addColorStop(0, hexToRgba(s.color, 0.22))
      gradient.addColorStop(1, hexToRgba(s.color, 0.01))
      backgroundColor = gradient
    }

    return {
      label: s.label,
      data: s.data,
      borderColor: s.color,
      backgroundColor,
      borderWidth: s.borderWidth ?? 2.5,
      borderDash: s.dashed === true ? DEFAULT_DASH : s.dashed || [],
      fill: !!s.fill,
      tension: 0.35,
      pointRadius: s.pointRadius ?? 4,
      pointHoverRadius: (s.pointRadius ?? 4) + 2,
      pointBackgroundColor: s.color,
      pointBorderColor: '#ffffff',
      pointBorderWidth: 2,
    }
  })

const formatValue = (value: number) =>
  props.valueDecimals === undefined ? `${value}` : value.toFixed(props.valueDecimals)

const createChart = () => {
  const ctx = canvasRef.value?.getContext('2d')
  if (!ctx) return

  chartInstance = new Chart<'line', (number | null)[], string>(ctx, {
    type: 'line',
    data: {
      labels: props.labels,
      datasets: buildDatasets(ctx),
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
          display: props.showLegend,
          position: 'top',
          align: 'end',
          labels: {
            usePointStyle: true,
            boxWidth: 8,
            boxHeight: 8,
            font: { size: 11 },
            padding: 14,
          },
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
            label: (context) => ` ${context.dataset.label}: ${formatValue(context.parsed.y ?? 0)} ${props.unit}`,
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: props.showXGrid,
            color: '#f1f5f9',
          },
          ticks: {
            color: '#64748b',
            font: { size: 12, weight: 500 },
          },
        },
        y: {
          title: {
            display: !!props.yLabel,
            text: props.yLabel,
            color: '#64748b',
            font: { size: 12, weight: 600 },
          },
          grid: {
            color: '#f1f5f9',
          },
          ticks: {
            color: '#64748b',
            font: { size: 12 },
          },
          beginAtZero: true,
        },
      },
    },
  })
}

const updateChart = () => {
  const ctx = canvasRef.value?.getContext('2d')
  if (!chartInstance || !ctx) {
    createChart()
    return
  }

  chartInstance.data.labels = props.labels
  chartInstance.data.datasets = buildDatasets(ctx)
  chartInstance.update()
}

const destroyChart = () => {
  chartInstance?.destroy()
  chartInstance = null
}

watch(() => [props.labels, props.series], updateChart, { deep: true })

// Options are only read on creation, so rebuild when they change
watch(
  () => [props.yLabel, props.unit, props.showLegend, props.showXGrid, props.valueDecimals],
  () => {
    destroyChart()
    createChart()
  },
)

onMounted(createChart)
onBeforeUnmount(destroyChart)
</script>

<template>
  <div class="relative w-full">
    <canvas ref="canvasRef"></canvas>
  </div>
</template>
