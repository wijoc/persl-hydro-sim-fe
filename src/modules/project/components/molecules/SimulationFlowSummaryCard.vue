<script setup lang="ts">
/**
 * Summary card of one series in the simulation result (observed or a method):
 * a headline value, then a small Lowest / Mean / Highest table per row.
 * `accentColor` should match the series colour in the charts.
 */
import { formatNumber } from '@/core/utils/number'
import type { PeriodRangeSummary } from '@/modules/project/types/project'

interface SummaryRow {
  label: string
  /** null when the series has no values */
  summary: PeriodRangeSummary | null
  /** Show "—" in the Mean column, for series where an average has no clear meaning */
  hideMean?: boolean
}

interface Props {
  title: string
  subtitle?: string
  value: number | null
  unit: string
  caption?: string
  rows: SummaryRow[]
  accentColor: string
  decimals?: number
}

withDefaults(defineProps<Props>(), {
  subtitle: '',
  caption: '',
  decimals: 2,
})
</script>

<template>
  <div
    class="bg-white border border-gray-200 border-l-4 rounded-xl p-3.5 shadow-sm flex flex-col"
    :style="{ borderLeftColor: accentColor }"
  >
    <!-- Headline -->
    <span class="text-xs font-semibold" :style="{ color: accentColor }">{{ title }}</span>
    <span v-if="subtitle" class="text-[11px] text-gray-500">{{ subtitle }}</span>
    <div class="flex items-baseline gap-1 mt-1">
      <span class="text-xl font-bold text-gray-800">{{ formatNumber(value, decimals) }}</span>
      <span class="text-xs text-gray-500">{{ unit }}</span>
    </div>
    <span v-if="caption" class="text-[10px] text-gray-500 mt-0.5">{{ caption }}</span>

    <!-- Lowest / Mean / Highest per row -->
    <table class="w-full mt-3 pt-2 border-t border-gray-100 text-[11px]">
      <thead>
        <tr class="text-gray-400">
          <th class="text-left font-medium pt-2 pb-1"></th>
          <th class="text-right font-medium pt-2 pb-1">Lowest</th>
          <th class="text-right font-medium pt-2 pb-1">Mean</th>
          <th class="text-right font-medium pt-2 pb-1">Highest</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.label" class="align-top">
          <td class="text-left text-gray-600 py-1 pr-2">{{ row.label }}</td>

          <template v-if="row.summary">
            <td class="text-right py-1 pl-2">
              <span class="block font-semibold text-gray-800">
                {{ formatNumber(row.summary.lowest.value, decimals) }}
              </span>
              <span class="block text-[10px] text-gray-400">{{ row.summary.lowest.label }}</span>
            </td>
            <td class="text-right py-1 pl-2 font-semibold text-gray-800">
              {{ row.hideMean ? '—' : formatNumber(row.summary.mean, decimals) }}
            </td>
            <td class="text-right py-1 pl-2">
              <span class="block font-semibold text-gray-800">
                {{ formatNumber(row.summary.highest.value, decimals) }}
              </span>
              <span class="block text-[10px] text-gray-400">{{ row.summary.highest.label }}</span>
            </td>
          </template>
          <td v-else colspan="3" class="text-right py-1 text-gray-400">No data</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
