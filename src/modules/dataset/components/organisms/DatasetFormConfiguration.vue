<script setup lang="ts">
import { ET_SOURCE, NORMALIZATION_MODE } from '@/core/types/constant'

import type { DatasetForm } from '@/modules/dataset/types/dataset'
import type { DatasetFormErrors } from '@/modules/dataset/utils/datasetValidation'

/** ET source and normalization mode of a dataset. Shared by the create and edit pages */
const formData = defineModel<DatasetForm>({ required: true })

defineProps<{
  errors: DatasetFormErrors
}>()
</script>

<template>
  <div class="flex flex-col gap-5">
    <div class="relative">
      <label class="text-sm font-medium text-gray-700 block mb-3">Select ET Source</label>
      <div class="flex flex-col gap-3">
        <div
          class="border rounded-md p-4 cursor-pointer transition-colors"
          :class="
            formData.etSource === ET_SOURCE.MANUAL
              ? 'border-primary bg-primary/5'
              : 'border-gray-200 hover:border-primary/50'
          "
          @click="formData.etSource = ET_SOURCE.MANUAL"
        >
          <div class="font-semibold text-base mb-1">Manual</div>
          <div class="text-sm text-gray-600">
            Use manually provided Evapotranspiration (ET) data from the dataset.
          </div>
        </div>

        <div
          class="border rounded-md p-4 cursor-pointer transition-colors"
          :class="
            formData.etSource === ET_SOURCE.PENMAN_MOD
              ? 'border-primary bg-primary/5'
              : 'border-gray-200 hover:border-primary/50'
          "
          @click="formData.etSource = ET_SOURCE.PENMAN_MOD"
        >
          <div class="font-semibold text-base mb-1">Penman Mod</div>
          <div class="text-sm text-gray-600">
            Calculate Evapotranspiration automatically using the Penman Mod method.
          </div>
        </div>
        <div
          class="border rounded-md p-4 cursor-pointer transition-colors"
          :class="
            formData.etSource === ET_SOURCE.PENMAN_MONTITH
              ? 'border-primary bg-primary/5'
              : 'border-gray-200 hover:border-primary/50'
          "
          @click="formData.etSource = ET_SOURCE.PENMAN_MONTITH"
        >
          <div class="font-semibold text-base mb-1">Penman Montith</div>
          <div class="text-sm text-gray-600">
            Calculate Evapotranspiration automatically using the Penman Montith method.
          </div>
        </div>
      </div>
      <span
        v-if="errors.etSource"
        class="absolute -bottom-6 left-0 text-[11px] text-red-500 leading-tight"
      >
        {{ errors.etSource }}
      </span>
    </div>

    <div class="relative">
      <label class="text-sm font-medium text-gray-700 block mb-3">Normalization Mode</label>
      <div class="flex flex-col gap-3">
        <div
          class="border rounded-md p-4 cursor-pointer transition-colors"
          :class="
            formData.normalizationMode === NORMALIZATION_MODE.MANUAL
              ? 'border-primary bg-primary/5'
              : 'border-gray-200 hover:border-primary/50'
          "
          @click="formData.normalizationMode = NORMALIZATION_MODE.MANUAL"
        >
          <div class="font-semibold text-base mb-1">Manual</div>
          <div class="text-sm text-gray-600">Manually define normalizations for your dataset.</div>
        </div>

        <div
          class="border rounded-md p-4 cursor-pointer transition-colors"
          :class="
            formData.normalizationMode === NORMALIZATION_MODE.AUTOMATIC
              ? 'border-primary bg-primary/5'
              : 'border-gray-200 hover:border-primary/50'
          "
          @click="formData.normalizationMode = NORMALIZATION_MODE.AUTOMATIC"
        >
          <div class="font-semibold text-base mb-1">Automatic</div>
          <div class="text-sm text-gray-600">
            Let the system automatically normalize the uploaded data.
          </div>
        </div>
      </div>
      <span
        v-if="errors.normalizationMode"
        class="absolute -bottom-6 left-0 text-[11px] text-red-500 leading-tight"
      >
        {{ errors.normalizationMode }}
      </span>
    </div>
  </div>
</template>
