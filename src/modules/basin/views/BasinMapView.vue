<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseCheckbox from '@/core/components/atoms/BaseCheckbox.vue'

import { useBasinStore, type BasinOptionItem } from '@/modules/basin/stores/BasinStore'
import type { BasinDetail } from '@/modules/basin/types/basin'
import { fetchBasin } from '@/modules/basin/types/api'
import { mapToBasinDetail } from '@/modules/basin/types/mapper'
import BasinGisMap from '@/modules/basin/components/organisms/BasinGisMap.vue'

import { fetchProjects } from '@/modules/project/types/api'
import type { ProjectOverview } from '@/modules/project/types/project'

interface Props {
  title?: string
  description?: string
}

interface MapLayerItem {
  id: string
  key: string
  label: string
}

interface BasinInfoItem {
  label: string
  value: string
}

withDefaults(defineProps<Props>(), {
  title: 'GIS Map View',
  description: 'Spatial analysis and map visualization',
})

const route = useRoute()
const basinStore = useBasinStore()
const basinOptions = computed<BasinOptionItem[]>(() => basinStore.options)

const basin = ref<BasinDetail | null>(null)
const relatedProjects = ref<ProjectOverview[]>([])
const isLoadingBasinDetail = ref(false)
const selectedBasin = ref<string | null>(null)

const loadBasinDetail = async (id: string) => {
  if (!id) return
  isLoadingBasinDetail.value = true
  try {
    const [basinData, projectsResult] = await Promise.all([
      fetchBasin(id),
      fetchProjects({ limit: 4, page: 1, basin: id }).catch((err) => {
        console.error('Failed to load related projects:', err)
        return [[] as ProjectOverview[]]
      }),
    ])

    if (basinData) {
      basin.value = mapToBasinDetail(basinData)
    }
    const [projects] = projectsResult
    relatedProjects.value = projects || []
  } catch (error) {
    console.error('Failed to load basin detail:', error)
  } finally {
    isLoadingBasinDetail.value = false
  }
}

const selectBasin = async (id: string) => {
  selectedBasin.value = id
  await loadBasinDetail(id)
}

const loadBasinOptions = async () => {
  try {
    await basinStore.getBasinMapOptions()
    if (!selectedBasin.value && basinOptions.value.length > 0) {
      const firstId = basinOptions.value[0].value
      selectedBasin.value = firstId
      await loadBasinDetail(firstId)
    }
  } catch (error) {
    console.error('Failed to fetch basin map options:', error)
  }
}

onMounted(() => {
  /** Get id from query params /maps?basin=<uid> */
  const basinFromQuery = route.query.basin
  if (typeof basinFromQuery === 'string' && basinFromQuery) {
    selectBasin(basinFromQuery)
  }
  loadBasinOptions()
})

const formatBasinSubtext = (basinItem: BasinOptionItem): string => {
  const locationParts = [basinItem.country, basinItem.region].filter(Boolean)
  const location = locationParts.join(', ')

  let areaText = ''
  if (basinItem.area !== undefined && basinItem.area !== null && basinItem.area !== '') {
    const numArea = Number(basinItem.area)
    areaText =
      !isNaN(numArea) && numArea > 0 ? `${numArea.toLocaleString()} m²` : `${basinItem.area} m²`
  }

  if (location && areaText) {
    return `${location} - ${areaText}`
  }
  return location || areaText || '-'
}

const displayedBasins = computed(() => {
  if (basinOptions.value.length <= 3) {
    return basinOptions.value
  }
  const top3 = basinOptions.value.slice(0, 3)
  if (selectedBasin.value && !top3.some((b) => b.value === selectedBasin.value)) {
    const selected = basinOptions.value.find((b) => b.value === selectedBasin.value)
    if (selected) {
      return [top3[0], top3[1], selected]
    }
  }
  return top3
})

// Modal Popup State & Logic
const isModalOpen = ref(false)
const modalSearch = ref('')

const openBasinModal = () => {
  modalSearch.value = ''
  isModalOpen.value = true
}

const closeBasinModal = () => {
  isModalOpen.value = false
}

const filteredModalBasins = computed(() => {
  if (!modalSearch.value.trim()) {
    return basinOptions.value
  }
  const query = modalSearch.value.toLowerCase().trim()
  return basinOptions.value.filter(
    (b) =>
      b.label.toLowerCase().includes(query) ||
      (b.country && b.country.toLowerCase().includes(query)) ||
      (b.region && b.region.toLowerCase().includes(query)),
  )
})

const selectBasinFromModal = async (id: string) => {
  closeBasinModal()
  await selectBasin(id)
}

const mapLayers: readonly MapLayerItem[] = [
  { id: 'input-basin', key: 'basin', label: 'Basin' },
  { id: 'input-discharge', key: 'discharge', label: 'Discharge' },
  { id: 'input-reservoir', key: 'reservoir', label: 'Reservoir' },
]

const basinInfoList = computed<BasinInfoItem[]>(() => {
  if (!basin.value) {
    return [
      { label: 'Total Area', value: '-' },
      { label: 'River Length', value: '-' },
      { label: 'Active Projects', value: '-' },
      { label: 'Last Simulation Run', value: '-' },
    ]
  }

  const formattedArea = basin.value.area ? `${Number(basin.value.area).toLocaleString()} m²` : '-'
  const formattedRiverLength = basin.value.riverLength
    ? `${Number(basin.value.riverLength).toLocaleString()} km`
    : '-'
  const activeProjectsCount = relatedProjects.value.length.toString()
  const lastSimulation = basin.value.lastUpdatedAt || basin.value.createdAt || '-'

  return [
    { label: 'Total Area', value: formattedArea },
    { label: 'River Length', value: formattedRiverLength },
    { label: 'Active Projects', value: activeProjectsCount },
    { label: 'Last Simulation Run', value: lastSimulation },
  ]
})

const activeLayers = ref<Record<string, boolean>>({
  basin: true,
  discharge: false,
  reservoir: false,
})
</script>

<template>
  <div class="flex card h-full">
    <div class="flex flex-col border-r-1 border-gray-300 w-2/12 px-3 py-2 overflow-hidden">
      <PageHeader :title="title" :description="description" class="pb-3 border-b border-gray-200" />

      <section
        class="flex-1 min-h-0 flex flex-col overflow-y-auto divide-y divide-gray-200 gap-3 pt-3"
      >
        <div class="pb-3">
          <h4 class="mb-2">Select Basin</h4>
          <div
            v-for="basinItem in displayedBasins"
            :key="basinItem.value"
            class="py-2 px-3 flex flex-col gap-1 border-1 rounded mb-2.5 cursor-pointer transition-all duration-150"
            :class="
              selectedBasin === basinItem.value
                ? 'border-primary bg-primary/10 shadow-xs'
                : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
            "
            @click="selectBasin(basinItem.value)"
          >
            <div class="flex items-center justify-between gap-1">
              <span
                class="text-sm font-medium truncate"
                :class="
                  selectedBasin === basinItem.value ? 'text-primary font-semibold' : 'text-gray-900'
                "
              >
                {{ basinItem.label }}
              </span>
              <span
                v-if="selectedBasin === basinItem.value"
                class="w-1.5 h-1.5 rounded-full bg-primary shrink-0"
              />
            </div>
            <div class="flex items-center gap-1.5 text-xs text-gray-500 font-normal">
              <BaseIcon name="location" :width="12" :height="12" class="shrink-0 text-gray-400" />
              <span class="truncate" :title="formatBasinSubtext(basinItem)">
                {{ formatBasinSubtext(basinItem) }}
              </span>
            </div>
          </div>

          <button
            v-if="basinOptions.length > 3"
            type="button"
            class="text-xs font-medium text-gray-600 italic flex justify-end items-center gap-1 underline cursor-pointer hover:text-primary transition-colors"
            @click="openBasinModal"
          >
            Select other basin
            <BaseIcon name="chevron-right" :width="15" :height="15" />
          </button>
          <router-link
            v-else
            to="/basins"
            class="text-xs font-medium text-gray-600 italic flex justify-end items-center gap-1 underline cursor-pointer hover:text-primary transition-colors"
          >
            Select other basin
            <BaseIcon name="chevron-right" :width="15" :height="15" />
          </router-link>
        </div>

        <div>
          <div class="flex items-center gap-1 mb-2">
            <BaseIcon name="layer" :width="20" :height="20" />
            <h4>Map Layer</h4>
          </div>
          <div class="flex flex-col gap-2 pl-2 pb-4 text-sm font-light">
            <div
              v-for="layer in mapLayers"
              :key="layer.id"
              class="flex justify-between items-center"
            >
              <label :for="layer.id" class="cursor-pointer select-none">{{ layer.label }}</label>
              <BaseCheckbox :id="layer.id" v-model="activeLayers[layer.key]" />
            </div>
          </div>
        </div>

        <div class="flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <h4>Basin Information</h4>
            <span v-if="isLoadingBasinDetail" class="text-xs text-primary animate-pulse font-normal"
              >Loading...</span
            >
          </div>
          <div class="flex flex-col gap-2">
            <div
              v-for="info in basinInfoList"
              :key="info.label"
              class="flex justify-between border-1 border-gray-300 rounded p-2 transition-opacity"
              :class="{ 'opacity-50': isLoadingBasinDetail }"
            >
              <span class="text-sm font-medium">{{ info.label }}</span>
              <span class="text-xs text-gray-600">{{ info.value }}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
    <div class="w-10/12 h-full overflow-hidden">
      <BasinGisMap
        :basin="basin"
        :active-layers="activeLayers"
        :is-loading="isLoadingBasinDetail"
      />
    </div>
  </div>

  <!-- Select Basin Pop-up Modal -->
  <Teleport to="body">
    <div
      v-if="isModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
      @click.self="closeBasinModal"
    >
      <div
        class="bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh]"
      >
        <!-- Modal Header -->
        <div class="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <div>
            <h3 class="text-base font-semibold text-gray-900">Select Basin</h3>
            <p class="text-xs text-gray-500 mt-0.5">Choose a basin to visualize on the GIS map</p>
          </div>
          <button
            type="button"
            class="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            @click="closeBasinModal"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <!-- Search Bar -->
        <div class="px-5 py-3 border-b border-gray-100 bg-gray-50/50">
          <div class="relative">
            <input
              v-model="modalSearch"
              type="text"
              placeholder="Search by name, country, or region..."
              class="w-full pl-9 pr-4 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-gray-400"
            />
            <div
              class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400"
            >
              <BaseIcon name="search" :width="16" :height="16" />
            </div>
          </div>
        </div>

        <!-- Basins List -->
        <div class="flex-1 overflow-y-auto p-4 space-y-2">
          <div
            v-for="basinItem in filteredModalBasins"
            :key="basinItem.value"
            class="p-3 rounded-lg border cursor-pointer transition-all duration-150 flex items-center justify-between gap-3"
            :class="
              selectedBasin === basinItem.value
                ? 'border-primary bg-primary/10 shadow-xs'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            "
            @click="selectBasinFromModal(basinItem.value)"
          >
            <div class="flex flex-col gap-1 min-w-0">
              <span
                class="text-sm font-semibold truncate"
                :class="selectedBasin === basinItem.value ? 'text-primary' : 'text-gray-900'"
              >
                {{ basinItem.label }}
              </span>
              <div class="flex items-center gap-1.5 text-xs text-gray-500 font-normal">
                <BaseIcon name="location" :width="12" :height="12" class="shrink-0 text-gray-400" />
                <span class="truncate">
                  {{ formatBasinSubtext(basinItem) }}
                </span>
              </div>
            </div>

            <div class="shrink-0">
              <span
                v-if="selectedBasin === basinItem.value"
                class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary text-white"
              >
                Selected
              </span>
              <span v-else class="text-xs text-gray-400 font-medium"> Select </span>
            </div>
          </div>

          <div
            v-if="filteredModalBasins.length === 0"
            class="py-8 text-center text-sm text-gray-500"
          >
            No basins found matching "{{ modalSearch }}".
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="flex justify-end px-5 py-3 border-t border-gray-200 bg-gray-50">
          <button
            type="button"
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
            @click="closeBasinModal"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
