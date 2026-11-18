<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'

import { isAxiosError } from 'axios'
import Chart from 'chart.js/auto'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

import type { BasinDetail } from '@/modules/basin/types/basin'
import { fetchBasin } from '@/modules/basin/types/api'
import { mapToBasinDetail } from '@/modules/basin/types/mapper'
import { BASIN_PARAMETER_SECTIONS, getBasinStatusVariant } from '@/modules/basin/types/constants'
import { downloadPolygonGeoJson } from '@/modules/basin/utils/polygonGeoJson'
import { formatAreaKm2 } from '@/modules/basin/utils/basinArea'

import BasinNavigation from '@/modules/basin/components/organisms/BasinNavigation.vue'
import BasinPolygonPointList from '@/modules/basin/components/molecules/BasinPolygonPointList.vue'

import { fetchProjects } from '@/modules/project/types/api'
import type { ProjectOverview } from '@/modules/project/types/project'
import {
  PROJECT_PARAMETER_FIELDS,
  getProjectStatusVariant,
  type ProjectParameterField,
} from '@/modules/project/types/constants'

import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'

import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'

import { formatCoordinate, formatLocaleNumber, toNumber } from '@/core/utils/number'
import { formatDateTime } from '@/core/utils/date'
import { useToast } from '@/core/composables/useToast'

import { useAuthStore } from '@/modules/auth/stores/AuthStore'
import { PERMISSIONS } from '@/modules/auth/types/permissions'

const route = useRoute()
const authStore = useAuthStore()
const canEditBasin = computed(() => authStore.hasPermission(PERMISSIONS.basinEdit))
const id = route.params.id as string
const { addToast } = useToast()

const basin = ref<BasinDetail | null>(null)
const isLoading = ref(true)
/** null: no error, 'not-found': the basin does not exist, 'failed': anything else (can retry) */
const loadError = ref<'not-found' | 'failed' | null>(null)

const relatedProjects = ref<ProjectOverview[]>([])

const loadProjects = async () => {
  try {
    const [projects] = await fetchProjects({ limit: 4, page: 1, basin: id })
    relatedProjects.value = projects
  } catch (error) {
    console.error('Failed to load related projects:', error)
  }
}

const loadBasin = async () => {
  isLoading.value = true
  loadError.value = null
  try {
    const data = await fetchBasin(id)
    basin.value = mapToBasinDetail(data)
  } catch (error) {
    console.error('Failed to load basin detail:', error)
    const isNotFound = isAxiosError(error) && error.response?.status === 404
    loadError.value = isNotFound ? 'not-found' : 'failed'
  } finally {
    isLoading.value = false
  }
}

/** Hydrology parameters */

interface ParameterRow {
  field: ProjectParameterField
  value: string
  /** Allowed range
   * empty when the parameter has no limits */
  range: string
}

const formatRange = (field: ProjectParameterField): string => {
  if (field.min !== undefined && field.max !== undefined) return `${field.min} – ${field.max}`
  if (field.min !== undefined) return `${field.minExclusive ? '>' : '≥'} ${field.min}`
  return ''
}

const parameterSections = computed(() => {
  if (!basin.value) return []
  const parameters = basin.value.parameters

  return BASIN_PARAMETER_SECTIONS.map((section) => {
    const rows: ParameterRow[] = []
    for (const key of section.keys) {
      const field = PROJECT_PARAMETER_FIELDS.find((item) => item.key === key)
      if (!field) continue

      const value = formatLocaleNumber(parameters[key], 4)
      rows.push({
        field,
        value: field.unit ? `${value} ${field.unit}` : value,
        range: formatRange(field),
      })
    }
    return { title: section.title, rows }
  })
})

/** Land use & soil type charts */

interface DistributionItem {
  name: string
  percentage: number
}

/** Largest share first, so the bar chart reads top to bottom */
const sortByPercentage = (items: DistributionItem[]) =>
  [...items].sort((a, b) => (b.percentage || 0) - (a.percentage || 0))

const sumPercentages = (items: DistributionItem[]) =>
  items.reduce((total, item) => total + (Number(item.percentage) || 0), 0)

/** Shown under a chart when the shares do not add up to 100% */
const getTotalWarning = (items: DistributionItem[]): string => {
  const total = sumPercentages(items)
  if (items.length === 0 || Math.abs(total - 100) < 0.01) return ''
  return `Percentages add up to ${formatLocaleNumber(total)}%, not 100%.`
}

/** Set each bar size */
const getChartHeight = (items: DistributionItem[]) => `${Math.max(160, items.length * 36 + 40)}px`

const landUseItems = computed(() => sortByPercentage(basin.value?.landUseDistributions || []))
const soilTypeItems = computed(() => sortByPercentage(basin.value?.soilTypeDistributions || []))

const landUseCanvas = ref<HTMLCanvasElement | null>(null)
let landUseChart: Chart | null = null

const soilTypeCanvas = ref<HTMLCanvasElement | null>(null)
let soilTypeChart: Chart | null = null

/** Draws a horizontal bar chart of name/percentage items */
const createDistributionChart = (
  canvas: HTMLCanvasElement,
  items: DistributionItem[],
  color: string,
) => {
  const labels = items.map((item) => `${item.name || 'Unknown'} (${item.percentage || 0}%)`)
  const values = items.map((item) => item.percentage || 0)

  return new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: color,
          borderRadius: 4,
          maxBarThickness: 24,
        },
      ],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          min: 0,
          max: 100,
          ticks: { callback: (value) => `${value}%` },
        },
        y: { grid: { display: false } },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => `${context.parsed.x}%`,
          },
        },
      },
    },
  })
}

const renderLandUseChart = () => {
  landUseChart?.destroy()
  landUseChart = null
  if (!landUseCanvas.value) return
  landUseChart = createDistributionChart(landUseCanvas.value, landUseItems.value, '#4F46E5')
}

const renderSoilTypeChart = () => {
  soilTypeChart?.destroy()
  soilTypeChart = null
  if (!soilTypeCanvas.value) return
  soilTypeChart = createDistributionChart(soilTypeCanvas.value, soilTypeItems.value, '#B45309')
}

/** Boundary map */

const mapContainer = ref<HTMLElement | null>(null)
let mapInstance: L.Map | null = null

const initMap = () => {
  mapInstance?.remove()
  mapInstance = null
  if (!mapContainer.value || !basin.value) return

  const centerLatitude = toNumber(basin.value.centerCoordinate.centerLatitude)
  const centerLongitude = toNumber(basin.value.centerCoordinate.centerLongitude)
  const hasCenter = centerLatitude !== null && centerLongitude !== null

  /** Scroll wheel zoom stays off until the map is clicked
   * prevent page scrolling from getting stuck on map */
  const map = L.map(mapContainer.value, { scrollWheelZoom: false })
  if (hasCenter) {
    map.setView([centerLatitude, centerLongitude], 13)
  } else {
    map.setView([0, 0], 2)
  }
  map.on('click', () => map.scrollWheelZoom.enable())
  map.on('mouseout', () => map.scrollWheelZoom.disable())

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors',
  }).addTo(map)

  if (basin.value.polygons.length > 0) {
    const latlngs = basin.value.polygons.map(
      (point) => [Number(point.latitude), Number(point.longitude)] as [number, number],
    )
    const polygon = L.polygon(latlngs, {
      color: '#4F46E5',
      fillColor: '#4F46E5',
      fillOpacity: 0.2,
    }).addTo(map)
    map.fitBounds(polygon.getBounds())
  }

  if (hasCenter) {
    L.circleMarker([centerLatitude, centerLongitude], {
      radius: 7,
      color: '#ffffff',
      weight: 2,
      fillColor: '#DC2626',
      fillOpacity: 1,
    })
      .bindTooltip(
        `Center: ${formatCoordinate(centerLatitude)}, ${formatCoordinate(centerLongitude)}`,
      )
      .addTo(map)
  }

  mapInstance = map
}

const copyCenterCoordinates = async () => {
  if (!basin.value) return
  const { centerLatitude, centerLongitude } = basin.value.centerCoordinate
  try {
    await navigator.clipboard.writeText(
      `${formatCoordinate(centerLatitude)}, ${formatCoordinate(centerLongitude)}`,
    )
    addToast('Center coordinates copied.', 'success')
  } catch (error) {
    console.error('Failed to copy coordinates:', error)
    addToast('Could not copy the coordinates.', 'danger')
  }
}

const downloadBoundary = () => {
  if (!basin.value) return
  downloadPolygonGeoJson(basin.value.name, basin.value.polygons)
}

/** Limit preview polygons points */
const POINT_PREVIEW_LIMIT = 10
const previewPoints = computed(() => basin.value?.polygons.slice(0, POINT_PREVIEW_LIMIT) || [])

const isPointsModalOpen = ref(false)

const closeOnEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape') closePointsModal()
}

const openPointsModal = () => {
  isPointsModalOpen.value = true
  window.addEventListener('keydown', closeOnEscape)
}

const closePointsModal = () => {
  isPointsModalOpen.value = false
  window.removeEventListener('keydown', closeOnEscape)
}

/** Map and charts live inside v-if blocks
 * so draw them after the DOM for a new basin exists */
watch(basin, () => {
  nextTick(() => {
    initMap()
    renderLandUseChart()
    renderSoilTypeChart()
  })
})

onMounted(() => {
  loadBasin()
  loadProjects()
})

onBeforeUnmount(() => {
  landUseChart?.destroy()
  soilTypeChart?.destroy()
  mapInstance?.remove()
  window.removeEventListener('keydown', closeOnEscape)
})
</script>

<template>
  <div class="dashboard-content">
    <BasinNavigation />

    <!-- Loading -->
    <div v-if="isLoading" class="flex flex-col gap-5 animate-pulse" aria-busy="true">
      <span class="sr-only">Loading basin details...</span>
      <div class="flex items-center gap-4">
        <div class="h-20 w-20 rounded bg-gray-200"></div>
        <div class="flex flex-col gap-2">
          <div class="h-6 w-64 rounded bg-gray-200"></div>
          <div class="h-4 w-40 rounded bg-gray-200"></div>
        </div>
      </div>
      <div class="h-40 rounded-lg bg-gray-200"></div>
      <div class="h-96 rounded-lg bg-gray-200"></div>
    </div>

    <!-- Error -->
    <Card v-else-if="loadError">
      <template #body>
        <div class="p-8 flex flex-col items-center gap-3 text-center">
          <BaseIcon name="info-circle" :size="40" class="text-gray-400" />
          <template v-if="loadError === 'not-found'">
            <h3>Basin not found</h3>
            <p class="text-sm text-gray-500">It may have been deleted, or the link is wrong.</p>
            <BaseButton label="Back to Basins" :as-link="true" to="/basins" />
          </template>
          <template v-else>
            <h3>Could not load this basin</h3>
            <p class="text-sm text-gray-500">Check your connection and try again.</p>
            <BaseButton label="Retry" @click="loadBasin" />
          </template>
        </div>
      </template>
    </Card>

    <template v-else-if="basin">
      <PageHeader :title="basin.name" :description="basin.description" page-title-class="gap-1">
        <template #icon>
          <div class="bg-accent text-primary rounded p-2 flex items-center justify-center">
            <BaseIcon name="location" :size="60" />
          </div>
        </template>

        <template #meta>
          <p>
            {{ basin.region }}<template v-if="basin.country">, {{ basin.country }}</template>
          </p>
          <div class="flex flex-wrap items-center gap-2">
            <BaseBadge :variant="getBasinStatusVariant(basin.status)" :text="basin.status" />
            <p class="text-sm text-gray-500">
              Last updated {{ formatDateTime(basin.lastUpdatedAt) }}
            </p>
          </div>
        </template>

        <template v-if="canEditBasin" #actions>
          <BaseButton label="Edit" icon="pencil" :as-link="true" :to="`/basins/${id}/edit`" />
        </template>
      </PageHeader>

      <!-- Section : Basin General Information -->
      <section>
        <Card>
          <template #body>
            <div class="p-5">
              <h3 class="mb-3">Basic Information</h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div class="flex flex-col gap-2">
                  <p class="text-gray-500 text-sm">Basin Area</p>
                  <h2 class="font-bold text-2xl">{{ formatAreaKm2(basin.area) }} km²</h2>
                </div>

                <div class="flex flex-col gap-2">
                  <p class="text-gray-500 text-sm">Average Elevation</p>
                  <h2 class="font-bold text-2xl">
                    {{ formatLocaleNumber(toNumber(basin.averageElevation)) }} m
                  </h2>
                </div>

                <div class="flex flex-col gap-2">
                  <p class="text-gray-500 text-sm">River Name</p>
                  <h2 class="font-bold text-2xl">{{ basin.river || '—' }}</h2>
                </div>

                <div class="flex flex-col gap-2">
                  <p class="text-gray-500 text-sm">River Length</p>
                  <h2 class="font-bold text-2xl">
                    {{ formatLocaleNumber(toNumber(basin.riverLength)) }} m
                  </h2>
                </div>

                <div class="flex flex-col gap-2">
                  <p class="text-gray-500 text-sm">Slope Percentage</p>
                  <h2 class="font-bold text-2xl">
                    {{ formatLocaleNumber(toNumber(basin.slopePercentage)) }} %
                  </h2>
                </div>

                <div class="flex flex-col gap-2">
                  <p class="text-gray-500 text-sm">Created</p>
                  <h2 class="font-bold text-2xl">{{ formatDateTime(basin.createdAt) }}</h2>
                </div>
              </div>
            </div>
          </template>
        </Card>
      </section>

      <!-- Section : Basin Boundary -->
      <section>
        <Card>
          <template #body>
            <div class="p-5">
              <div class="flex flex-wrap justify-between gap-2 mb-4">
                <h3>Basin Boundary</h3>
                <router-link
                  :to="{ path: '/maps', query: { basin: id } }"
                  class="flex items-center gap-1 italic hover:underline text-primary text-sm"
                >
                  Open in GIS Map
                  <BaseIcon name="chevrons-right" :size="16" />
                </router-link>
              </div>
              <div class="flex flex-col lg:flex-row gap-4">
                <!-- GIS Map -->
                <div
                  class="w-full lg:w-1/2 border-1 border-secondary/30 rounded-lg p-4 flex flex-col"
                >
                  <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div class="flex items-center gap-2">
                      <BaseIcon name="location" :size="16" class="text-primary" />
                      <p class="text-sm font-semibold text-gray-700">Map View</p>
                    </div>
                    <p class="text-xs text-gray-400">Click the map to zoom with the scroll wheel</p>
                  </div>
                  <div
                    ref="mapContainer"
                    class="flex-1 min-h-96 w-full rounded-md border border-gray-200"
                    style="z-index: 1"
                  ></div>
                </div>

                <!-- Coordinates -->
                <div
                  class="w-full lg:w-1/2 border-1 border-secondary/30 rounded-lg p-4 flex flex-col gap-4"
                >
                  <div>
                    <div class="flex items-center justify-between gap-2 mb-2">
                      <div class="flex items-center gap-2">
                        <BaseIcon name="location" :size="16" class="text-primary" />
                        <p class="text-sm font-semibold text-gray-700">Center Coordinates</p>
                      </div>
                      <button
                        type="button"
                        class="text-xs text-primary hover:underline cursor-pointer"
                        @click="copyCenterCoordinates"
                      >
                        Copy
                      </button>
                    </div>
                    <!-- Same columns as BasinPolygonPointList, so both tables line up -->
                    <div class="grid grid-cols-[2.5rem_1fr_1fr] gap-2 px-2 text-xs text-gray-400">
                      <span></span>
                      <span>Latitude</span>
                      <span>Longitude</span>
                    </div>
                    <div
                      class="grid grid-cols-[2.5rem_1fr_1fr] gap-2 items-center bg-red-50 p-2 rounded-lg border border-red-100 text-sm mt-1"
                    >
                      <span
                        class="h-3 w-3 rounded-full bg-red-600 ring-2 ring-white"
                        title="Shown as the red dot on the map"
                      ></span>
                      <p
                        class="font-medium text-gray-800 truncate"
                        :title="formatCoordinate(basin.centerCoordinate.centerLatitude)"
                      >
                        {{ formatCoordinate(basin.centerCoordinate.centerLatitude) }}
                      </p>
                      <p
                        class="font-medium text-gray-800 truncate"
                        :title="formatCoordinate(basin.centerCoordinate.centerLongitude)"
                      >
                        {{ formatCoordinate(basin.centerCoordinate.centerLongitude) }}
                      </p>
                    </div>
                  </div>

                  <div class="flex flex-col gap-2">
                    <div class="flex items-center justify-between gap-2">
                      <div class="flex items-center gap-2">
                        <BaseIcon name="map" :size="16" class="text-primary" />
                        <p class="text-sm font-semibold text-gray-700">
                          Boundary Polygons ({{ basin.polygons.length }} points)
                        </p>
                      </div>
                      <button
                        v-if="basin.polygons.length > 0"
                        type="button"
                        class="flex items-center gap-1 text-xs text-primary hover:underline cursor-pointer"
                        @click="downloadBoundary"
                      >
                        <BaseIcon name="download" :size="14" />
                        GeoJSON
                      </button>
                    </div>

                    <p v-if="basin.polygons.length === 0" class="text-sm text-gray-500">
                      No boundary points.
                    </p>
                    <template v-else>
                      <BasinPolygonPointList :points="previewPoints" />
                      <button
                        v-if="basin.polygons.length > POINT_PREVIEW_LIMIT"
                        type="button"
                        class="mt-1 text-sm text-primary hover:underline cursor-pointer self-start"
                        @click="openPointsModal"
                      >
                        Show all {{ basin.polygons.length }} points
                      </button>
                    </template>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </Card>
      </section>

      <!-- Section : Default Hydrology Parameters -->
      <section>
        <Card>
          <template #body>
            <div class="p-5">
              <h3 class="mb-4">Default Hydrology Parameters</h3>
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-6">
                <div
                  v-for="section in parameterSections"
                  :key="section.title"
                  class="flex flex-col gap-2"
                >
                  <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    {{ section.title }}
                  </p>
                  <div
                    v-for="row in section.rows"
                    :key="row.field.key"
                    class="flex justify-between gap-4 border-b border-secondary/30 pb-2"
                  >
                    <div class="flex items-center gap-1">
                      <p>{{ row.field.label }}</p>
                      <!-- Tooltip: opens on hover and on keyboard focus -->
                      <span
                        v-if="row.field.description"
                        class="relative group inline-flex"
                        tabindex="0"
                        :aria-label="`About ${row.field.label}`"
                      >
                        <BaseIcon name="info-circle" :size="14" class="text-gray-400" />
                        <span
                          role="tooltip"
                          class="pointer-events-none absolute left-0 bottom-full mb-2 z-10 w-64 rounded bg-gray-800 p-2 text-xs text-white hidden group-hover:block group-focus:block"
                        >
                          {{ row.field.description }}
                          <span v-if="row.range" class="block mt-1 text-gray-300">
                            Allowed range: {{ row.range }}
                          </span>
                        </span>
                      </span>
                    </div>
                    <p class="font-semibold text-sm whitespace-nowrap">{{ row.value }}</p>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </Card>
      </section>

      <!-- Section : Land Use & Soil Type Distribution -->
      <section class="flex flex-col lg:flex-row gap-5">
        <Card :class-name="'w-full lg:w-1/2'">
          <template #body>
            <div class="p-5">
              <h3 class="mb-4">Land Use Distribution</h3>
              <div
                v-if="landUseItems.length === 0"
                class="text-center text-sm font-light text-gray-500 py-4 border border-dashed border-gray-300 rounded-lg"
              >
                No land use data.
              </div>
              <template v-else>
                <div class="w-full" :style="{ height: getChartHeight(landUseItems) }">
                  <canvas ref="landUseCanvas"></canvas>
                </div>
                <p v-if="getTotalWarning(landUseItems)" class="mt-3 text-sm text-yellow-700">
                  {{ getTotalWarning(landUseItems) }}
                </p>
              </template>
            </div>
          </template>
        </Card>

        <Card :class-name="'w-full lg:w-1/2'">
          <template #body>
            <div class="p-5">
              <h3 class="mb-4">Soil Type Distribution</h3>
              <div
                v-if="soilTypeItems.length === 0"
                class="text-center text-sm font-light text-gray-500 py-4 border border-dashed border-gray-300 rounded-lg"
              >
                No soil type data.
              </div>
              <template v-else>
                <div class="w-full" :style="{ height: getChartHeight(soilTypeItems) }">
                  <canvas ref="soilTypeCanvas"></canvas>
                </div>
                <p v-if="getTotalWarning(soilTypeItems)" class="mt-3 text-sm text-yellow-700">
                  {{ getTotalWarning(soilTypeItems) }}
                </p>
              </template>
            </div>
          </template>
        </Card>
      </section>

      <!-- Section : Related Projects -->
      <section>
        <Card>
          <template #body>
            <div class="p-5">
              <div class="flex flex-wrap justify-between gap-2">
                <h3 class="mb-4">Related Projects</h3>
                <router-link
                  v-if="relatedProjects.length > 0"
                  :to="{ path: '/projects', query: { basin: id } }"
                  class="flex items-center gap-1 italic hover:underline text-primary text-sm"
                >
                  Show all projects
                  <BaseIcon name="chevrons-right" :size="16" />
                </router-link>
                <template v-else>
                  <router-link
                    v-if="basin.status === 'active'"
                    to="/projects/create"
                    class="flex items-center gap-1 italic hover:underline text-primary text-sm"
                  >
                    Add project
                    <BaseIcon name="chevrons-right" :size="16" />
                  </router-link>
                  <div
                    v-else
                    class="flex items-center gap-1 italic text-gray-400 text-sm cursor-not-allowed"
                    title="Activate the basin to add a project"
                  >
                    Add project
                    <BaseIcon name="chevrons-right" :size="16" />
                  </div>
                </template>
              </div>
              <div class="flex flex-col gap-3">
                <div
                  v-if="relatedProjects.length === 0"
                  class="text-center text-sm font-light text-gray-500 py-4 border border-dashed border-gray-300 rounded-lg"
                >
                  No related projects found.
                </div>
                <div
                  v-else
                  class="border-1 border-secondary/30 py-2 px-4 rounded-lg hover:bg-gray-100/70"
                  v-for="project in relatedProjects"
                  :key="project.uid"
                >
                  <div class="flex flex-wrap justify-between gap-2">
                    <div>
                      <p class="font-light">
                        <b>{{ project.name }}</b>
                      </p>
                      <p class="text-sm font-light">
                        {{ project.methods?.join(', ') || project.resolution }}
                      </p>
                    </div>
                    <div class="flex gap-3 items-center pr-3">
                      <BaseBadge
                        :variant="getProjectStatusVariant(project.status)"
                        :text="project.status"
                        class-name="h-fit"
                      />
                      <router-link :to="`/projects/${project.uid}`">
                        <p class="text-success text-sm cursor-pointer hover:text-primary">View</p>
                      </router-link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </Card>
      </section>
    </template>
  </div>

  <Teleport to="body">
    <div
      v-if="isPointsModalOpen && basin"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
      @click.self="closePointsModal"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="points-modal-title"
        class="bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh]"
      >
        <div class="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <div>
            <h3 id="points-modal-title" class="text-base font-semibold text-gray-900">
              Boundary Points
            </h3>
            <p class="text-xs text-gray-500 mt-0.5">
              {{ basin.polygons.length }} points of {{ basin.name }}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            class="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            @click="closePointsModal"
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
        <div class="overflow-y-auto custom-scrollbar px-5 py-4">
          <BasinPolygonPointList :points="basin.polygons" />
        </div>
        <div class="flex justify-end px-5 py-3 border-t border-gray-200">
          <button
            type="button"
            class="flex items-center gap-1 text-sm text-primary hover:underline cursor-pointer"
            @click="downloadBoundary"
          >
            <BaseIcon name="download" :size="14" />
            Download GeoJSON
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
