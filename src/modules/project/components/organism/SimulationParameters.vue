<script setup lang="ts">
import { ref, computed } from 'vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import type { Methods } from '@/core/types/constant'
import type { ProjectParameters } from '@/modules/project/types/project'
import {
  PROJECT_PARAMETER_FIELDS,
  PROJECT_PARAMETER_GROUPS,
  type ProjectParameterField,
} from '@/modules/project/types/constants'

interface Props {
  /** Parameters the shown simulation ran with */
  parameters: ProjectParameters | null
  /** The project's own parameters, used to spot calibrated values */
  referenceParameters: ProjectParameters | null
  /** Methods of the simulation, decides which method sections are shown */
  methods: Methods[]
  isCalibration?: boolean
  isLoading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isCalibration: false,
  isLoading: false,
})

const isCollapsed = ref(false)
const showChangedOnly = ref(false)

/** A value is changed when it differs from the project's own parameter */
const isChanged = (key: ProjectParameterField['key']) => {
  if (!props.parameters || !props.referenceParameters) return false
  return props.parameters[key] !== props.referenceParameters[key]
}

const changedCount = computed(() => {
  let total = 0
  for (const field of PROJECT_PARAMETER_FIELDS) {
    if (isChanged(field.key)) total++
  }
  return total
})

/** Sections to show: method sections only for methods the simulation used */
const groups = computed(() => {
  return PROJECT_PARAMETER_GROUPS.filter(
    (group) => group.method === null || props.methods.includes(group.method),
  )
    .map((group) => {
      let fields = PROJECT_PARAMETER_FIELDS.filter((field) => field.group === group.key)
      if (showChangedOnly.value) {
        fields = fields.filter((field) => isChanged(field.key))
      }
      return { ...group, fields }
    })
    .filter((group) => group.fields.length > 0)
})

const formatValue = (value: number, unit: string) => (unit ? `${value} ${unit}` : `${value}`)

/** "+10" / "-0.05", rounded to avoid floating point noise like 0.030000000000000027 */
const formatDelta = (key: ProjectParameterField['key']) => {
  if (!props.parameters || !props.referenceParameters) return ''
  const delta = Number((props.parameters[key] - props.referenceParameters[key]).toFixed(4))
  return delta > 0 ? `+${delta}` : `${delta}`
}
</script>

<template>
  <Card class-name="p-5 border border-gray-200">
    <template #body>
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-start gap-3">
          <div
            class="p-2.5 rounded-xl bg-category-7/10 text-category-7 border border-category-7/20 shrink-0"
          >
            <BaseIcon name="gear" :size="20" />
          </div>
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-base font-bold text-gray-800">Simulation Parameters</h3>
              <BaseBadge
                v-if="parameters"
                :variant="isCalibration ? 'category-7' : 'secondary'"
                :text="isCalibration ? 'Calibrated' : 'Project defaults'"
                class="text-xs"
              />
            </div>
            <p class="text-xs text-gray-500 mt-1">
              <template v-if="isCalibration && changedCount > 0">
                {{ changedCount }} parameter{{ changedCount > 1 ? 's' : '' }} changed from the
                project values
              </template>
              <template v-else>Hydrological parameters used for this simulation run</template>
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <!-- All / Changed only, only useful when something changed -->
          <div
            v-if="!isCollapsed && changedCount > 0"
            class="flex items-center gap-1 bg-gray-100 p-1 rounded-lg text-xs"
          >
            <button
              type="button"
              class="px-2.5 py-1 rounded-md font-medium transition-all"
              :class="
                !showChangedOnly
                  ? 'bg-white text-primary shadow-xs font-semibold'
                  : 'text-gray-600 hover:text-gray-900'
              "
              @click="showChangedOnly = false"
            >
              All ({{ PROJECT_PARAMETER_FIELDS.length }})
            </button>
            <button
              type="button"
              class="px-2.5 py-1 rounded-md font-medium transition-all"
              :class="
                showChangedOnly
                  ? 'bg-white text-primary shadow-xs font-semibold'
                  : 'text-gray-600 hover:text-gray-900'
              "
              @click="showChangedOnly = true"
            >
              Changed ({{ changedCount }})
            </button>
          </div>

          <button
            type="button"
            class="flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-medium text-gray-500 hover:text-primary hover:bg-gray-100"
            :aria-expanded="!isCollapsed"
            @click="isCollapsed = !isCollapsed"
          >
            {{ isCollapsed ? 'Show' : 'Hide' }}
            <BaseIcon
              name="chevron-right"
              :size="14"
              class="transition-transform"
              :class="isCollapsed ? 'rotate-90' : '-rotate-90'"
            />
          </button>
        </div>
      </div>

      <!-- Body -->
      <div v-if="!isCollapsed" class="mt-4 pt-4 border-t border-gray-100">
        <p v-if="isLoading" class="text-sm text-gray-400 py-4 text-center">Loading parameters...</p>
        <p v-else-if="!parameters" class="text-sm text-gray-400 py-4 text-center">
          No parameters available for this simulation.
        </p>

        <div v-else class="flex flex-col gap-5">
          <div v-for="group in groups" :key="group.key">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-gray-500 mb-2">
              {{ group.title }}
            </p>

            <dl class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              <div
                v-for="field in group.fields"
                :key="field.key"
                class="rounded-lg border px-3 py-2"
                :class="isChanged(field.key) ? 'border-warning/50 bg-warning/5' : 'border-gray-200'"
              >
                <dt class="text-[11px] text-gray-500 truncate" :title="field.label">
                  {{ field.label }}
                </dt>
                <dd class="text-sm font-semibold text-gray-800 tabular-nums">
                  {{ formatValue(parameters[field.key], field.unit) }}
                </dd>
                <dd
                  v-if="isChanged(field.key) && referenceParameters"
                  class="text-[11px] text-warning tabular-nums"
                >
                  {{ formatDelta(field.key) }}
                  <span class="text-gray-400">
                    (project {{ formatValue(referenceParameters[field.key], field.unit) }})
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </template>
  </Card>
</template>
