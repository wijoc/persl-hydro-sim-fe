<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'

interface props {
  title: string
  description?: string
}

interface basinData {
  id: string
  name: string
  area: string
}

type selectedBasinData = string | null

const props = withDefaults(defineProps<props>(), {
  title: 'GIS Map View',
  description: 'Spatial analysis and map visualization',
})

const basinData = [
  { id: 1, name: 'Ciliwung River', area: '127 km²' },
  { id: 2, name: 'Jakarta River', area: '127 km²' },
  { id: 3, name: 'Bandung River', area: '127 km²' },
]

const selectedBasin = ref('')

const checkSelected = (id: string) => {
  return selectedBasin.value === id
}

const selectBasin = (id: string) => {
  selectedBasin.value = id
}
</script>

<template>
  <div class="flex card h-full">
    <div class="flex flex-col border-r-1 border-gray-300 w-2/12 px-3 py-2 overflow-hidden">
      <PageHeader
        :title="title"
        :description="description"
        :class="'pb-3 border-b border-gray-200'"
      >
      </PageHeader>

      <section
        class="flex-1 min-h-0 flex flex-col overflow-y-auto divide-y divide-gray-200 gap-3 pt-3"
      >
        <div class="pb-3">
          <h4 class="mb-2">Select Basin</h4>
          <div
            class="py-2 px-3 flex flex-col gap-2 border-1 rounded mb-3 cursor-pointer transition-colors"
            :class="
              checkSelected(basin.id)
                ? 'border-primary bg-primary/10'
                : 'border-gray-300 hover:bg-gray-50'
            "
            v-for="basin in basinData"
            :key="basin.id"
            @click="selectBasin(basin.id)"
          >
            <span class="text-sm font-medium">{{ basin.name }}</span>
            <span class="text-xs text-gray-600">{{ basin.area }}</span>
          </div>
          <span
            class="text-xs font-medium text-gray-600 italic flex justify-end items-center gap-1 underline cursor-pointer"
          >
            Select other basin
            <BaseIcon name="chevron-right" width="15" height="15" />
          </span>
        </div>
        <div class="">
          <div class="flex items-center gap-1 mb-2">
            <BaseIcon name="layer" width="20" height="20" />
            <h4>Map Layer</h4>
          </div>
          <div class="flex flex-col gap-1 pl-2 pb-4 text-sm font-light">
            <div class="flex justify-between">
              <label for="input-basin">Basin</label>
              <input type="checkbox" id="input-basin" />
            </div>
            <div class="flex justify-between">
              <label for="input-discharge">Discharge</label>
              <input type="checkbox" id="input-discharge" />
            </div>
            <div class="flex justify-between">
              <label for="input-reservoir">Reservoir</label>
              <input type="checkbox" id="input-reservoir" />
            </div>
          </div>
        </div>
        <div class="flex flex-col gap-3">
          <h4>Basin Information</h4>
          <div class="flex flex-col gap-2">
            <div class="flex justify-between border-1 border-gray-300 rounded p-2">
              <span class="text-sm font-medium">Total Area</span>
              <span class="text-xs text-gray-600">127 km²</span>
            </div>
            <div class="flex justify-between border-1 border-gray-300 rounded p-2">
              <span class="text-sm font-medium">River Length</span>
              <span class="text-xs text-gray-600">127 km</span>
            </div>
            <div class="flex justify-between border-1 border-gray-300 rounded p-2">
              <span class="text-sm font-medium">Active Projects</span>
              <span class="text-xs text-gray-600">3</span>
            </div>
            <div class="flex justify-between border-1 border-gray-300 rounded p-2">
              <span class="text-sm font-medium">Last Simulation Run</span>
              <span class="text-xs text-gray-600">2026-05-26</span>
            </div>
          </div>
        </div>
      </section>
    </div>
    <div class="w-10/12"></div>
  </div>
</template>
