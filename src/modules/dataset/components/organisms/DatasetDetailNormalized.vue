<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import Card from '@/core/components/molecules/display/Card.vue'
import TabsPill, { type TabItem } from '@/core/components/molecules/navigation/TabsPill.vue'
import SectionHeader from '@/core/components/molecules/page/SectionHeader.vue'
import type { NormalizedTimeSeries } from '@/modules/dataset/types/dataset'

interface Props {
  normalized?: NormalizedTimeSeries | null
}

const props = withDefaults(defineProps<Props>(), {
  normalized: null,
})

const formatTabLabel = (key: string) => {
  return key.replace(/[-_]/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
}

const tabs = computed<TabItem[]>(() => {
  if (props.normalized && typeof props.normalized === 'object') {
    const keys = Object.keys(props.normalized).filter((key) => {
      const val = (props.normalized as Record<string, any>)[key]
      return val !== null && val !== undefined
    })
    if (keys.length > 0) {
      return keys.map((key) => ({
        id: key,
        label: formatTabLabel(key),
      }))
    }
  }

  // Predefined resolution tabs when normalized is empty or loading
  return [
    { id: 'monthly', label: 'Monthly' },
    { id: 'biweekly', label: 'Biweekly' },
  ]
})

const activeTab = ref<string>('monthly')

watch(
  tabs,
  (newTabs) => {
    if (newTabs.length > 0 && !newTabs.some((t) => t.id === activeTab.value)) {
      activeTab.value = newTabs[0]?.id || 'monthly'
    }
  },
  { immediate: true },
)

const activeTabLabel = computed(() => {
  const found = tabs.value.find((t) => t.id === activeTab.value)
  return found ? found.label : formatTabLabel(activeTab.value)
})

interface NormalizedCard {
  title: string
  class?: string
  data: {
    rainyDays: number | string
    rainfallInMm: number | string
    evapotranspirationInMm: number | string
    solarRadiation: number | string
    sunlightFraction: number | string
    sunShineHours: number | string
    observedDischargeQ: number | string
    totalDays: number | string
  }
}

const currentNormalizedData = computed<NormalizedCard[]>(() => {
  if (!props.normalized) return []
  const records = (props.normalized as Record<string, any>)[activeTab.value]
  if (!Array.isArray(records) || records.length === 0) return []

  /** Map data for each Month or Biweekly */
  return records.map((record: any, index: number) => {
    let title = record.date || `Week ${record.periodIndex}`
    if (record.date && /^\d{4}-\d{2}/.test(record.date)) {
      const [year, month] = record.date.split('-')
      const dateObj = new Date(Number(year), Number(month) - 1, 1)
      if (!isNaN(dateObj.getTime())) {
        title = dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      }
    }

    if (activeTab.value?.toLowerCase() === 'biweekly') {
      title = `${title} — Week ${record.periodIndex}`
    }

    return {
      title,
      class: 'w-full',
      data: {
        rainyDays: record.rainyDays ?? '-',
        rainfallInMm: record.rainfallInMm ?? '-',
        evapotranspirationInMm: record.evapotranspirationInMm ?? '-',
        solarRadiation: record.solarRadiation ?? '-',
        sunlightFraction: record.sunlightFraction ?? '-',
        sunShineHours: record.sunShineHours ?? '-',
        observedDischargeQ: record.observedDischargeQ ?? '-',
        totalDays: record.totalDays ?? '-',
      },
    }
  })
})
</script>

<template>
  <Card>
    <template #body>
      <div class="card-body flex flex-col bg-gray-100/40 gap-4">
        <!-- Sub-Section Title -->
        <SectionHeader
          title="Normalized Time-Series"
          description="Aggregated hydrological statistics grouped by time resolution"
          icon="layer"
          badge-text="Normalized"
          variant="info"
        >
          <template #actions v-if="tabs.length > 0">
            <TabsPill :tabs="tabs" v-model="activeTab" />
          </template>
        </SectionHeader>

        <div class="flex items-center justify-between">
          <div>
            <h3 class="font-bold text-gray-800 text-sm">{{ activeTabLabel }} Summary</h3>
            <span class="text-xs text-gray-500 font-normal">
              {{ activeTabLabel }} normalized metrics calculated across selected periods
            </span>
          </div>
          <span
            v-if="currentNormalizedData.length > 0"
            class="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded"
          >
            {{ currentNormalizedData.length }} Periods
          </span>
        </div>

        <div
          v-if="currentNormalizedData.length > 0"
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <!-- Card -->
          <Card
            v-for="(item, index) in currentNormalizedData"
            :key="index"
            :class-name="item.class || 'w-full'"
          >
            <template #body>
              <div class="flex flex-col h-full">
                <div class="flex justify-between items-start pb-4 mb-2 border-b border-gray-100">
                  <h5 class="font-bold text-gray-800">{{ item.title }}</h5>
                  <span
                    class="inline-flex items-center justify-center px-2 py-1 text-[10px] font-bold text-gray-500 uppercase tracking-wider bg-gray-100 rounded-md"
                  >
                    {{ item.data.totalDays }} Days
                  </span>
                </div>
                <div class="flex flex-col gap-1 w-full mt-1">
                  <div
                    class="flex justify-between items-center py-2 px-2.5 hover:bg-primary/5 rounded-lg transition-all duration-200 group"
                  >
                    <span
                      class="text-gray-500 text-sm font-medium group-hover:text-primary transition-colors"
                      >Rainfall</span
                    >
                    <div class="flex items-baseline gap-1 text-right">
                      <span class="font-semibold text-gray-800">{{ item.data.rainfallInMm }}</span>
                      <span class="text-xs text-gray-400 font-medium">mm</span>
                    </div>
                  </div>

                  <div
                    class="flex justify-between items-center py-2 px-2.5 hover:bg-primary/5 rounded-lg transition-all duration-200 group"
                  >
                    <span
                      class="text-gray-500 text-sm font-medium group-hover:text-primary transition-colors"
                      >Rainy Days</span
                    >
                    <div class="flex items-baseline gap-1 text-right">
                      <span class="font-semibold text-gray-800">{{ item.data.rainyDays }}</span>
                      <span class="text-xs text-gray-400 font-medium">days</span>
                    </div>
                  </div>

                  <div
                    class="flex justify-between items-center py-2 px-2.5 hover:bg-primary/5 rounded-lg transition-all duration-200 group"
                  >
                    <span
                      class="text-gray-500 text-sm font-medium group-hover:text-primary transition-colors"
                      >Evapotranspiration</span
                    >
                    <div class="flex items-baseline gap-1 text-right">
                      <span class="font-semibold text-gray-800">{{
                        item.data.evapotranspirationInMm
                      }}</span>
                      <span class="text-xs text-gray-400 font-medium">mm</span>
                    </div>
                  </div>

                  <div
                    class="flex justify-between items-center py-2 px-2.5 hover:bg-primary/5 rounded-lg transition-all duration-200 group"
                  >
                    <span
                      class="text-gray-500 text-sm font-medium group-hover:text-primary transition-colors"
                      >Solar Radiation</span
                    >
                    <div class="flex items-baseline gap-1 text-right">
                      <span class="font-semibold text-gray-800">{{
                        item.data.solarRadiation
                      }}</span>
                      <span class="text-xs text-gray-400 font-medium">W/m&sup2;</span>
                    </div>
                  </div>

                  <div
                    class="flex justify-between items-center py-2 px-2.5 hover:bg-primary/5 rounded-lg transition-all duration-200 group"
                  >
                    <span
                      class="text-gray-500 text-sm font-medium group-hover:text-primary transition-colors"
                      >Sunlight Fraction</span
                    >
                    <div class="flex items-baseline gap-1 text-right">
                      <span class="font-semibold text-gray-800">{{
                        item.data.sunlightFraction
                      }}</span>
                    </div>
                  </div>

                  <div
                    class="flex justify-between items-center py-2 px-2.5 hover:bg-primary/5 rounded-lg transition-all duration-200 group"
                  >
                    <span
                      class="text-gray-500 text-sm font-medium group-hover:text-primary transition-colors"
                      >Sunshine Hours</span
                    >
                    <div class="flex items-baseline gap-1 text-right">
                      <span class="font-semibold text-gray-800">{{ item.data.sunShineHours }}</span>
                      <span class="text-xs text-gray-400 font-medium">h</span>
                    </div>
                  </div>

                  <div
                    class="flex justify-between items-center py-2.5 px-2.5 mt-2 bg-primary/5 rounded-lg border border-primary/10"
                  >
                    <span class="text-gray-700 text-sm font-semibold">Obs. Discharge</span>
                    <div class="flex items-baseline gap-1 text-right">
                      <span class="font-bold text-primary">{{ item.data.observedDischargeQ }}</span>
                      <span class="text-xs text-primary/70 font-semibold">m&sup3;/s</span>
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </Card>
        </div>

        <div v-else class="text-sm text-gray-500 italic py-6 text-center">
          No {{ activeTabLabel.toLowerCase() }} normalized data available.
        </div>
      </div>
    </template>
  </Card>
</template>
