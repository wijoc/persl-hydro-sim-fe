<script setup lang="ts">
import { ref, reactive, onMounted, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import Chart from 'chart.js/auto'

import type { BasinDetail } from '@/modules/basin/types/basin'
import { fetchBasin } from '@/modules/basin/types/api'
import { mapToBasinDetail } from '@/modules/basin/types/mapper'

import BasinNavigation from '@/modules/basin/components/organism/BasinNavigation.vue'

import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'

import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'

const route = useRoute()
const id = (route.params.id as string) || '1'

// const basin = reactive<BasinDetail>({
//   polygons: [],
//   landUseDistributions: [],
// } as unknown as BasinDetail)
const basin = ref<BasinDetail | null>(null)

const relatedProjects = [
  {
    id: 'string-uuid-1',
    name: 'Project 1',
    resolution: ['fj-mock', 'nreca'],
    status: 'completed',
  },
  {
    id: 'string-uuid-2',
    name: 'Project 2',
    resolution: ['fj-mock'],
    status: 'running',
  },
  {
    id: 'string-uuid-3',
    name: 'Project 3',
    resolution: ['nreca'],
    status: 'archived',
  },
  {
    id: 'string-uuid-4',
    name: 'Project 4',
    resolution: ['fj-mock'],
    status: 'archived',
  },
]

const loadBasin = async () => {
  try {
    const data = await fetchBasin(id)
    if (data) {
      // Object.assign(basin, mapToBasinDetail(data))
      basin.value = mapToBasinDetail(data)
      console.log(basin)
    }
  } catch (error) {
    console.error('Failed to load basin detail:', error)
  }
}

const chartCanvas = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null

const renderChart = () => {
  if (!chartCanvas.value || !basin.value?.landUseDistributions) return

  if (chartInstance) {
    chartInstance.destroy()
  }

  const data = basin.value.landUseDistributions
  const labels = data.map((d: any) => d.label || d.soilType || 'Unknown')
  const values = data.map((d: any) => d.percentage || 0)

  chartInstance = new Chart(chartCanvas.value, {
    type: 'pie',
    data: {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: [
            '#4F46E5',
            '#10B981',
            '#F59E0B',
            '#EF4444',
            '#8B5CF6',
            '#EC4899',
            '#06B6D4',
          ],
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
    },
  })
}

watch(
  () => basin.value?.landUseDistributions,
  () => {
    nextTick(() => {
      renderChart()
    })
  },
  { deep: true },
)

onMounted(() => {
  if (id) {
    loadBasin()
  }
})
</script>

<template>
  <div class="dashboard-content">
    <BasinNavigation />

    <template v-if="basin">
      <PageHeader :title="basin.name" page-title-class="gap-1">
        <!-- Optional: icon accent box -->
        <template #icon>
          <div class="bg-accent text-primary rounded p-2 flex items-center justify-center">
            <BaseIcon name="location" :size="60" />
          </div>
        </template>

        <!-- Optional: extra metadata below the description -->
        <template #meta>
          <p>Basin Location</p>
          <div class="flex gap-1">
            <BaseBadge variant="primary" :text="basin.status" />
            <p>Last Updated : {{ basin.lastUpdatedAt }}</p>
          </div>
        </template>

        <!-- Actions slot -->
        <template #actions>
          <BaseButton label="Edit" icon="pencil" :as-link="true" :to="`/basins/${id}/edit`" />
        </template>
      </PageHeader>

      <!-- Section : Basin General Information -->
      <section>
        <Card>
          <template #body>
            <div class="p-5">
              <h3 class="mb-3">Basic Information</h3>
              <div class="grid grid-cols-3 gap-4">
                <div class="flex flex-col gap-2">
                  <p class="text-gray-500 text-sm">Basin Area</p>
                  <h2 class="font-bold text-2xl">{{ basin.area }} m²</h2>
                </div>

                <div class="flex flex-col gap-2">
                  <p class="text-gray-500 text-sm">Average Elevation</p>
                  <h2 class="font-bold text-2xl">{{ basin.averageElevation }} m</h2>
                </div>

                <div class="flex flex-col gap-2">
                  <p class="text-gray-500 text-sm">River Name</p>
                  <h2 class="font-bold text-2xl">{{ basin.river }}</h2>
                </div>

                <div class="flex flex-col gap-2">
                  <p class="text-gray-500 text-sm">River Length</p>
                  <h2 class="font-bold text-2xl">{{ basin.riverLength }} m</h2>
                </div>

                <div class="flex flex-col gap-2">
                  <p class="text-gray-500 text-sm">Slope Percentage</p>
                  <h2 class="font-bold text-2xl">{{ basin.slopePercentage }} %</h2>
                </div>
              </div>
            </div>
          </template>
        </Card>
      </section>

      <!-- Section : Default Hydrology Parameters -->
      <section class="flex gap-5">
        <Card :class-name="'w-5/12'">
          <template #body>
            <div class="p-5">
              <h3 class="mb-4">Default Hydrology Parameters</h3>
              <div class="flex flex-col gap-2">
                <div class="flex justify-between border-b border-secondary/30 pb-2">
                  <p>Soil Moisture Capacity</p>
                  <p class="font-semibold text-sm">
                    {{ basin.parameters.soilMoistureCapacity }} mm
                  </p>
                </div>

                <div class="flex justify-between border-b border-secondary/30 pb-2">
                  <p>Infiltration Coefficient</p>
                  <p class="font-semibold text-sm">
                    {{ basin.parameters.infiltrationCoefficient }}
                  </p>
                </div>

                <div class="flex justify-between border-b border-secondary/30 pb-2">
                  <p>Exposed Surface Factor</p>
                  <p class="font-semibold text-sm">{{ basin.parameters.exposedSurfaceFactor }}</p>
                </div>

                <div class="flex justify-between border-b border-secondary/30 pb-2">
                  <p>Runoff Coefficient</p>
                  <p class="font-semibold text-sm">{{ basin.parameters.runoffCoefficient }}</p>
                </div>

                <div class="flex justify-between border-b border-secondary/30 pb-2">
                  <p>Baseflow Factor</p>
                  <p class="font-semibold text-sm">{{ basin.parameters.baseflowFactor }}</p>
                </div>

                <div class="flex justify-between border-b border-secondary/30 pb-2">
                  <p>Soil Heat Flux Density</p>
                  <p class="font-semibold text-sm">{{ basin.parameters.soilHeatFluxDensity }}</p>
                </div>

                <div class="flex justify-between border-b border-secondary/30 pb-2">
                  <p>Shortcut Constant</p>
                  <p class="font-semibold text-sm">{{ basin.parameters.shortcutConstant }}</p>
                </div>

                <div class="flex justify-between border-b border-secondary/30 pb-2">
                  <p>Correction Factor</p>
                  <p class="font-semibold text-sm">{{ basin.parameters.correctionFactor }}</p>
                </div>

                <div class="flex justify-between border-b border-secondary/30 pb-2">
                  <p>Aerodynamic Roughness Multiplier</p>
                  <p class="font-semibold text-sm">
                    {{ basin.parameters.aerodynamicRoughnessMultiplier }}
                  </p>
                </div>

                <div class="flex justify-between border-b border-secondary/30 pb-2">
                  <p>Static Buoyancy Constant</p>
                  <p class="font-semibold text-sm">{{ basin.parameters.staticBuoyancyConstant }}</p>
                </div>

                <div class="flex justify-between border-b border-secondary/30 pb-2">
                  <p>Wind Sensitivity Scaling Factor</p>
                  <p class="font-semibold text-sm">
                    {{ basin.parameters.windSensitivityScalingFactor }}
                  </p>
                </div>

                <div class="flex justify-between border-b border-secondary/30 pb-2">
                  <p>Angstrom Regression Constant</p>
                  <p class="font-semibold text-sm">
                    {{ basin.parameters.angstromRegressionConstant }}
                  </p>
                </div>

                <div class="flex justify-between border-b border-secondary/30 pb-2">
                  <p>Albedo</p>
                  <p class="font-semibold text-sm">{{ basin.parameters.albedo }}</p>
                </div>
              </div>
            </div>
          </template>
        </Card>

        <Card :class-name="'w-7/12'">
          <template #body>
            <div class="p-5">
              <h3 class="mb-4">Land Use Distribution</h3>
              <div class="flex h-120 w-full justify-center items-center">
                <canvas ref="chartCanvas"></canvas>
              </div>
            </div>
          </template>
        </Card>
      </section>

      <!-- Section : Polygons -->
      <section>
        <Card>
          <template #body>
            <div class="p-5">
              <h3 class="mb-4">Polygons Maps</h3>
              <div class="flex gap-4">
                <!-- GIS Map -->
                <div class="w-8/12 border-1 border-secondary/30 rounded-lg p-4">
                  <div class="flex items-center gap-2 mb-2">
                    <BaseIcon name="location" :size="16" class="text-primary" />
                    <p class="text-sm font-semibold text-gray-700">Center Coordinates</p>
                  </div>
                </div>

                <!-- Polygon List -->
                <div class="w-4/12 border-1 border-secondary/30 rounded-lg p-4 flex flex-col gap-4">
                  <div>
                    <div class="flex items-center gap-2 mb-2">
                      <BaseIcon name="location" :size="16" class="text-primary" />
                      <p class="text-sm font-semibold text-gray-700">Center Coordinates</p>
                    </div>
                    <div
                      class="grid grid-cols-2 gap-2 text-sm bg-gray-50 p-2 rounded-lg border border-gray-100"
                    >
                      <div class="flex flex-col overflow-hidden">
                        <p class="text-xs text-gray-400">Latitude</p>
                        <p
                          class="font-medium text-gray-800 truncate"
                          :title="String(basin.centerCoordinate.centerLatitude)"
                        >
                          {{ basin.centerCoordinate.centerLatitude }}
                        </p>
                      </div>
                      <div class="flex flex-col overflow-hidden">
                        <p class="text-xs text-gray-400">Longitude</p>
                        <p
                          class="font-medium text-gray-800 truncate"
                          :title="String(basin.centerCoordinate.centerLongitude)"
                        >
                          {{ basin.centerCoordinate.centerLongitude }}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div class="flex flex-col flex-1 min-h-0">
                    <div class="flex items-center gap-2 mb-2">
                      <BaseIcon name="map" :size="16" class="text-primary" />
                      <p class="text-sm font-semibold text-gray-700">
                        Polygon Points ({{ basin.polygons.length }})
                      </p>
                    </div>
                    <div class="flex-1 overflow-y-auto pr-2 custom-scrollbar max-h-60 space-y-2">
                      <div
                        v-for="(point, idx) in basin.polygons"
                        :key="idx"
                        class="flex items-center gap-3 bg-gray-50 p-2 rounded-lg border border-gray-100 text-sm"
                      >
                        <span class="text-xs font-bold text-gray-400 w-4">{{ idx + 1 }}.</span>
                        <div class="grid grid-cols-2 gap-2 flex-1 overflow-hidden">
                          <p class="text-gray-800 truncate" :title="String(point.latitude)">
                            {{ String(point.latitude) }}
                          </p>
                          <p class="text-gray-800 truncate" :title="String(point.longitude)">
                            {{ String(point.longitude) }}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </Card>
      </section>
    </template>

    <!-- Section : Related Project -->
    <section>
      <Card>
        <template #body>
          <div class="p-5">
            <h3 class="mb-4">Related Project</h3>
            <div class="flex flex-col gap-3">
              <div
                class="border-1 border-secondary/30 py-2 px-4 rounded-lg hover:bg-gray-100/70"
                v-for="(project, index) in relatedProjects"
                :key="index"
              >
                <div class="flex justify-between">
                  <div class="">
                    <p class="font-light">
                      <b>{{ project.name }}</b>
                    </p>
                    <p class="text-sm font-light">{{ project.resolution.join(', ') }}</p>
                  </div>
                  <div class="flex gap-3 items-center pr-3">
                    <BaseBadge variant="primary" text="completed" class-name="h-fit" />
                    <router-link :to="`/projects/${id}`">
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
  </div>
</template>
