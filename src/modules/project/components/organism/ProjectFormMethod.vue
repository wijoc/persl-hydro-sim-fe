<script setup lang="ts">
import type { Methods } from '@/core/types/constant'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'

/** FJ Mock / NRECA / both picker of a project. Shared by the create and edit pages */
const methods = defineModel<Methods[]>({ required: true })

const props = defineProps<{
  /** Shows the current choice but blocks changing it */
  disabled?: boolean
}>()

const select = (value: Methods[]) => {
  if (props.disabled) return
  methods.value = value
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <div
      class="border rounded-md p-4 transition-colors"
      :class="[
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
        methods.length === 1 && methods.includes('fj-mock')
          ? 'border-primary bg-primary/5'
          : disabled
            ? 'border-gray-200'
            : 'border-gray-200 hover:border-primary/50',
      ]"
      @click="select(['fj-mock'])"
    >
      <div class="font-semibold text-base mb-1">FJ Mock</div>
      <div class="text-sm text-gray-600">Standard FJ Mock rainfall-runoff simulation method.</div>
      <div class="flex gap-1 text-xs items-center">
        Parameters :
        <div class="flex justify-start items-center gap-2">
          <BaseBadge :text="'Soil Moisture'" variant="secondary" />
          <BaseBadge :text="'Infiltration'" variant="secondary" />
          <BaseBadge :text="'Baseflow'" variant="secondary" />
        </div>
      </div>
    </div>

    <div
      class="border rounded-md p-4 transition-colors"
      :class="[
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
        methods.length === 1 && methods.includes('nreca')
          ? 'border-primary bg-primary/5'
          : disabled
            ? 'border-gray-200'
            : 'border-gray-200 hover:border-primary/50',
      ]"
      @click="select(['nreca'])"
    >
      <div class="font-semibold text-base mb-1">NRECA</div>
      <div class="text-sm text-gray-600">NRECA non-point source water balance model.</div>
      <div class="flex justify-start items-center gap-2">
        <BaseBadge :text="'NOMINAL'" variant="secondary" />
        <BaseBadge :text="'PSUB'" variant="secondary" />
        <BaseBadge :text="'Groundwater'" variant="secondary" />
      </div>
    </div>

    <div
      class="border rounded-md p-4 transition-colors"
      :class="[
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
        methods.length === 2
          ? 'border-primary bg-primary/5'
          : disabled
            ? 'border-gray-200'
            : 'border-gray-200 hover:border-primary/50',
      ]"
      @click="select(['fj-mock', 'nreca'])"
    >
      <div class="font-semibold text-base mb-1">Both Methods (Comparison)</div>
      <div class="text-sm text-gray-600">
        Run both FJ Mock and NRECA methods simultaneously and compare the results.
      </div>
    </div>
  </div>
</template>
