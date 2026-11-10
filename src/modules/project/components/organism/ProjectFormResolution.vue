<script setup lang="ts">
import type { OutputResolution } from '@/core/types/constant'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'

/** Biweekly / monthly picker of a project. Shared by the create and edit pages */
const resolution = defineModel<OutputResolution>({ required: true })

const props = defineProps<{
  /** Shows the current choice but blocks changing it */
  disabled?: boolean
}>()

const select = (value: OutputResolution) => {
  if (props.disabled) return
  resolution.value = value
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <!-- Info Alert -->
    <div class="bg-blue-50 border border-blue-200 rounded-md p-4 flex gap-3">
      <BaseIcon name="report" class="text-blue-500 mt-0.5" :size="20" />
      <div>
        <h4 class="font-semibold text-blue-800 text-sm mb-1">Resolution Rules</h4>
        <ul class="list-disc list-inside text-xs text-blue-700 space-y-1">
          <li>Simulation resolution controls output resolution</li>
          <li>Biweekly projects accept daily or biweekly data</li>
          <li>Monthly projects can aggregate daily or biweekly data automatically</li>
          <li>Monthly → Biweekly conversion is NOT allowed due to data loss</li>
        </ul>
      </div>
    </div>

    <!-- Resolution Radio Cards -->
    <div class="flex flex-col gap-3">
      <div
        class="border rounded-md p-4 transition-colors"
        :class="[
          disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
          resolution === 'biweekly'
            ? 'border-primary bg-primary/5'
            : disabled
              ? 'border-gray-200'
              : 'border-gray-200 hover:border-primary/50',
        ]"
        @click="select('biweekly')"
      >
        <div class="font-semibold text-base mb-1">Biweekly Resolution</div>
        <div class="text-sm text-gray-600 mb-2">
          Semi-monthly simulation for half-month timestep analysis
        </div>
        <div class="text-xs text-gray-400">
          Accepts: Daily or biweekly data • Output: Biweekly discharge series
        </div>
      </div>

      <div
        class="border rounded-md p-4 transition-colors"
        :class="[
          disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
          resolution === 'monthly'
            ? 'border-primary bg-primary/5'
            : disabled
              ? 'border-gray-200'
              : 'border-gray-200 hover:border-primary/50',
        ]"
        @click="select('monthly')"
      >
        <div class="font-semibold text-base mb-1">Monthly Resolution</div>
        <div class="text-sm text-gray-600 mb-2">
          Aggregated monthly simulation for long-term patterns
        </div>
        <div class="text-xs text-gray-400">
          Accepts: Daily or monthly data • Output: Monthly discharge series
        </div>
      </div>
    </div>
  </div>
</template>
