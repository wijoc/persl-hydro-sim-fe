<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'

import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import type { BasinDetail } from '@/modules/basin/types/basin'
import { formatAreaKm2 } from '@/modules/basin/utils/basinArea'

interface Props {
  basin: BasinDetail | null
  activeLayers: Record<string, boolean>
  isLoading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isLoading: false,
})

const mapContainer = ref<HTMLElement | null>(null)
let mapInstance: L.Map | null = null

// Layer groups
let basinLayerGroup: L.FeatureGroup | null = null
let dischargeLayerGroup: L.LayerGroup | null = null
let reservoirLayerGroup: L.LayerGroup | null = null

// UI States
const isLegendOpen = ref(true)
const isPointsPanelOpen = ref(false)

const createSvgIcon = (color: string, label: string) => {
  return L.divIcon({
    className: 'custom-div-icon',
    html: `
      <div style="background-color: ${color}; width: 14px; height: 14px; border-radius: 50%; border: 2px solid #ffffff; box-shadow: 0 1px 4px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center;">
      </div>
    `,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -10],
  })
}

const initMap = () => {
  if (!mapContainer.value) return

  if (mapInstance) {
    mapInstance.remove()
    mapInstance = null
  }

  // Default coordinate (fallback to Jakarta / Indonesia if no basin)
  const defaultLat = props.basin?.centerCoordinate?.centerLatitude
    ? Number(props.basin.centerCoordinate.centerLatitude)
    : -6.2
  const defaultLng = props.basin?.centerCoordinate?.centerLongitude
    ? Number(props.basin.centerCoordinate.centerLongitude)
    : 106.8

  mapInstance = L.map(mapContainer.value, {
    center: [defaultLat, defaultLng],
    zoom: 12,
    zoomControl: false, // We provide custom styled zoom controls
  })

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors',
  }).addTo(mapInstance)

  basinLayerGroup = L.featureGroup().addTo(mapInstance)
  dischargeLayerGroup = L.layerGroup().addTo(mapInstance)
  reservoirLayerGroup = L.layerGroup().addTo(mapInstance)

  renderAllLayers()
}

const renderAllLayers = () => {
  if (!mapInstance || !props.basin) return

  // 1. Basin Layer
  if (basinLayerGroup) {
    basinLayerGroup.clearLayers()

    if (props.activeLayers.basin !== false) {
      // Draw Polygon
      if (props.basin.polygons && props.basin.polygons.length > 0) {
        const latlngs = props.basin.polygons.map(
          (p: any) => [Number(p.latitude), Number(p.longitude)] as [number, number],
        )

        const polygon = L.polygon(latlngs, {
          color: '#4F46E5',
          fillColor: '#4F46E5',
          fillOpacity: 0.25,
          weight: 2.5,
        })

        polygon.bindPopup(`
          <div class="text-xs p-1">
            <p class="font-bold text-gray-900">${props.basin.name}</p>
            <p class="text-gray-600">${props.basin.region}, ${props.basin.country}</p>
            <p class="text-gray-500 mt-1">Area: ${formatAreaKm2(props.basin.area)} km²</p>
          </div>
        `)

        basinLayerGroup.addLayer(polygon)
      }

      // Draw Center Marker
      if (
        props.basin.centerCoordinate?.centerLatitude &&
        props.basin.centerCoordinate?.centerLongitude
      ) {
        const centerLat = Number(props.basin.centerCoordinate.centerLatitude)
        const centerLng = Number(props.basin.centerCoordinate.centerLongitude)

        const centerMarker = L.marker([centerLat, centerLng], {
          icon: createSvgIcon('#2563EB', 'C'),
        })

        centerMarker.bindPopup(`
          <div class="text-xs p-1">
            <p class="font-semibold text-gray-800">Center Coordinate</p>
            <p class="text-gray-500">Lat: ${centerLat.toFixed(6)}, Lng: ${centerLng.toFixed(6)}</p>
          </div>
        `)

        basinLayerGroup.addLayer(centerMarker)
      }

      // Fit bounds if layers exist
      if (basinLayerGroup.getLayers().length > 0) {
        mapInstance.fitBounds(basinLayerGroup.getBounds(), {
          padding: [40, 40],
          maxZoom: 14,
        })
      }
    }
  }

  // 2. Discharge Layer
  if (dischargeLayerGroup) {
    dischargeLayerGroup.clearLayers()

    if (props.activeLayers.discharge && props.basin.centerCoordinate) {
      const centerLat = Number(props.basin.centerCoordinate.centerLatitude)
      const centerLng = Number(props.basin.centerCoordinate.centerLongitude)

      // Add sample/representative discharge stations relative to center
      const dischargeOffset = [
        { lat: centerLat + 0.015, lng: centerLng - 0.01, name: 'Discharge Station North' },
        { lat: centerLat - 0.02, lng: centerLng + 0.015, name: 'Discharge Station South' },
      ]

      dischargeOffset.forEach((st) => {
        const marker = L.marker([st.lat, st.lng], {
          icon: createSvgIcon('#06B6D4', 'D'),
        }).bindPopup(`
          <div class="text-xs p-1">
            <p class="font-semibold text-cyan-800">${st.name}</p>
            <p class="text-gray-500">Status: Active</p>
          </div>
        `)
        dischargeLayerGroup?.addLayer(marker)
      })
    }
  }

  // 3. Reservoir Layer
  if (reservoirLayerGroup) {
    reservoirLayerGroup.clearLayers()

    if (props.activeLayers.reservoir && props.basin.centerCoordinate) {
      const centerLat = Number(props.basin.centerCoordinate.centerLatitude)
      const centerLng = Number(props.basin.centerCoordinate.centerLongitude)

      const resOffset = [
        {
          lat: centerLat - 0.01,
          lng: centerLng - 0.02,
          name: 'Upstream Reservoir',
          cap: '1.2M m³',
        },
      ]

      resOffset.forEach((res) => {
        const marker = L.marker([res.lat, res.lng], {
          icon: createSvgIcon('#10B981', 'R'),
        }).bindPopup(`
          <div class="text-xs p-1">
            <p class="font-semibold text-emerald-800">${res.name}</p>
            <p class="text-gray-500">Storage Capacity: ${res.cap}</p>
          </div>
        `)
        reservoirLayerGroup?.addLayer(marker)
      })
    }
  }
}

// Custom Zoom Controls
const handleZoomIn = () => {
  mapInstance?.zoomIn()
}

const handleZoomOut = () => {
  mapInstance?.zoomOut()
}

const handleFitBounds = () => {
  if (mapInstance && basinLayerGroup && basinLayerGroup.getLayers().length > 0) {
    mapInstance.fitBounds(basinLayerGroup.getBounds(), {
      padding: [40, 40],
      maxZoom: 14,
    })
  }
}

watch(
  () => props.basin,
  () => {
    nextTick(() => {
      renderAllLayers()
    })
  },
  { deep: true },
)

watch(
  () => props.activeLayers,
  () => {
    nextTick(() => {
      renderAllLayers()
    })
  },
  { deep: true },
)

onMounted(() => {
  nextTick(() => {
    initMap()
  })
})

onBeforeUnmount(() => {
  if (mapInstance) {
    mapInstance.remove()
    mapInstance = null
  }
})
</script>

<template>
  <div class="relative w-full h-full min-h-[500px] overflow-hidden bg-gray-100 flex">
    <!-- Map Canvas -->
    <div ref="mapContainer" class="w-full h-full" style="z-index: 1"></div>

    <!-- Loading Indicator -->
    <div
      v-if="isLoading"
      class="absolute inset-0 z-[1001] bg-white/60 backdrop-blur-xs flex items-center justify-center pointer-events-none transition-opacity"
    >
      <div
        class="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-md border border-gray-200"
      >
        <span class="w-2 h-2 rounded-full bg-primary animate-ping"></span>
        <span class="text-xs font-medium text-gray-700">Updating Map View...</span>
      </div>
    </div>

    <!-- Top Floating Toolbar -->
    <div class="absolute top-4 left-4 z-[1000] flex items-center gap-2 pointer-events-auto">
      <div
        v-if="basin"
        class="bg-white/95 backdrop-blur-sm border border-gray-200/90 shadow-sm rounded-lg px-3 py-1.5 flex items-center gap-2"
      >
        <BaseIcon name="location" :width="14" :height="14" class="text-primary" />
        <span class="text-xs font-semibold text-gray-800">{{ basin.name }}</span>
        <span
          v-if="basin.centerCoordinate?.centerLatitude"
          class="text-[11px] text-gray-500 border-l border-gray-200 pl-2 font-mono"
        >
          {{ Number(basin.centerCoordinate.centerLatitude).toFixed(4) }},
          {{ Number(basin.centerCoordinate.centerLongitude).toFixed(4) }}
        </span>
      </div>

      <!-- Toggle Polygon Coordinates & Points -->
      <button
        v-if="basin"
        type="button"
        class="bg-white/95 backdrop-blur-sm border border-gray-200/90 shadow-sm rounded-lg px-3 py-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-700 hover:text-primary hover:border-primary/40 transition-colors cursor-pointer"
        :class="{ 'border-primary text-primary bg-primary/5': isPointsPanelOpen }"
        @click="isPointsPanelOpen = !isPointsPanelOpen"
      >
        <BaseIcon name="map" :width="14" :height="14" />
        <span>Polygon Points ({{ basin.polygons?.length || 0 }})</span>
      </button>
    </div>

    <!-- Custom Zoom Controls -->
    <div
      class="absolute top-4 right-4 z-[1000] flex flex-col gap-1.5 pointer-events-auto shadow-md rounded-lg overflow-hidden bg-white border border-gray-200"
    >
      <button
        type="button"
        title="Zoom In"
        class="w-8 h-8 flex items-center justify-center text-gray-700 hover:bg-gray-100 hover:text-primary transition-colors cursor-pointer border-b border-gray-200"
        @click="handleZoomIn"
      >
        <BaseIcon name="plus" :width="16" :height="16" />
      </button>

      <button
        type="button"
        title="Zoom Out"
        class="w-8 h-8 flex items-center justify-center text-gray-700 hover:bg-gray-100 hover:text-primary transition-colors cursor-pointer border-b border-gray-200"
        @click="handleZoomOut"
      >
        <BaseIcon name="minus" :width="16" :height="16" />
      </button>

      <button
        type="button"
        title="Fit Basin Bounds"
        class="w-8 h-8 flex items-center justify-center text-gray-700 hover:bg-gray-100 hover:text-primary transition-colors cursor-pointer"
        @click="handleFitBounds"
      >
        <BaseIcon name="scan" :width="16" :height="16" />
      </button>
    </div>

    <!-- Map Legend -->
    <div class="absolute bottom-4 right-4 z-[1000] pointer-events-auto">
      <div
        class="bg-white/95 backdrop-blur-sm border border-gray-200/90 shadow-lg rounded-xl overflow-hidden min-w-[210px] transition-all"
      >
        <!-- Legend Header -->
        <button
          type="button"
          class="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50 transition-colors cursor-pointer"
          @click="isLegendOpen = !isLegendOpen"
        >
          <div class="flex items-center gap-1.5">
            <BaseIcon name="layer" :width="14" :height="14" class="text-primary" />
            <span>Map Legend</span>
          </div>
          <BaseIcon
            name="chevron-right"
            :width="12"
            :height="12"
            class="text-gray-400 transition-transform duration-200"
            :class="{ 'rotate-90': isLegendOpen }"
          />
        </button>

        <!-- Legend Items -->
        <div
          v-show="isLegendOpen"
          class="px-3.5 pb-3 pt-1 border-t border-gray-100 flex flex-col gap-2"
        >
          <!-- Basin Boundary -->
          <div
            class="flex items-center justify-between text-xs transition-opacity"
            :class="activeLayers.basin !== false ? 'opacity-100' : 'opacity-40'"
          >
            <div class="flex items-center gap-2">
              <span
                class="w-4 h-3.5 rounded-xs border-2 border-[#4F46E5] bg-[#4F46E5]/25 shrink-0"
              ></span>
              <span class="text-gray-700 font-medium">Basin Boundary</span>
            </div>
            <span class="text-[10px] text-gray-400">
              {{ activeLayers.basin !== false ? 'Active' : 'Off' }}
            </span>
          </div>

          <!-- Center Coordinate -->
          <div
            class="flex items-center justify-between text-xs transition-opacity"
            :class="activeLayers.basin !== false ? 'opacity-100' : 'opacity-40'"
          >
            <div class="flex items-center gap-2">
              <span
                class="w-3.5 h-3.5 rounded-full border-2 border-white bg-blue-600 shadow-xs shrink-0"
              ></span>
              <span class="text-gray-700 font-medium">Center Coordinate</span>
            </div>
            <span class="text-[10px] text-gray-400">
              {{ activeLayers.basin !== false ? 'Active' : 'Off' }}
            </span>
          </div>

          <!-- Discharge -->
          <div
            class="flex items-center justify-between text-xs transition-opacity"
            :class="activeLayers.discharge ? 'opacity-100' : 'opacity-40'"
          >
            <div class="flex items-center gap-2">
              <span
                class="w-3.5 h-3.5 rounded-full border-2 border-white bg-cyan-500 shadow-xs shrink-0"
              ></span>
              <span class="text-gray-700 font-medium">Discharge</span>
            </div>
            <span class="text-[10px] text-gray-400">
              {{ activeLayers.discharge ? 'Active' : 'Off' }}
            </span>
          </div>

          <!-- Reservoir -->
          <div
            class="flex items-center justify-between text-xs transition-opacity"
            :class="activeLayers.reservoir ? 'opacity-100' : 'opacity-40'"
          >
            <div class="flex items-center gap-2">
              <span
                class="w-3.5 h-3.5 rounded-full border-2 border-white bg-emerald-500 shadow-xs shrink-0"
              ></span>
              <span class="text-gray-700 font-medium">Reservoir</span>
            </div>
            <span class="text-[10px] text-gray-400">
              {{ activeLayers.reservoir ? 'Active' : 'Off' }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Slide-over Polygon Points & Center Coordinates (from BasinDetailView reference) -->
    <Transition
      enter-active-class="transition-transform duration-200 ease-out"
      enter-from-class="translate-x-full"
      enter-to-class="translate-x-0"
      leave-active-class="transition-transform duration-150 ease-in"
      leave-from-class="translate-x-0"
      leave-to-class="translate-x-full"
    >
      <div
        v-if="isPointsPanelOpen && basin"
        class="absolute top-0 right-0 bottom-0 z-[1002] w-80 bg-white/95 backdrop-blur-md border-l border-gray-200 shadow-2xl p-4 flex flex-col gap-4 overflow-hidden"
      >
        <div class="flex items-center justify-between pb-2 border-b border-gray-200">
          <div class="flex items-center gap-2">
            <BaseIcon name="map" :size="16" class="text-primary" />
            <h4 class="text-sm font-semibold text-gray-800">Polygon & Coordinates</h4>
          </div>
          <button
            type="button"
            class="text-gray-400 hover:text-gray-600 p-1 rounded-md hover:bg-gray-100 transition-colors"
            @click="isPointsPanelOpen = false"
          >
            <BaseIcon name="chevron-right" :width="14" :height="14" />
          </button>
        </div>

        <!-- Center Coordinates -->
        <div>
          <div class="flex items-center gap-1.5 mb-1.5">
            <BaseIcon name="location" :size="14" class="text-primary" />
            <p class="text-xs font-semibold text-gray-700">Center Coordinates</p>
          </div>
          <div
            class="grid grid-cols-2 gap-2 text-xs bg-gray-50 p-2.5 rounded-lg border border-gray-200"
          >
            <div class="flex flex-col overflow-hidden">
              <p class="text-[10px] text-gray-400">Latitude</p>
              <p
                class="font-medium text-gray-800 truncate"
                :title="String(basin.centerCoordinate?.centerLatitude)"
              >
                {{ basin.centerCoordinate?.centerLatitude || '-' }}
              </p>
            </div>
            <div class="flex flex-col overflow-hidden">
              <p class="text-[10px] text-gray-400">Longitude</p>
              <p
                class="font-medium text-gray-800 truncate"
                :title="String(basin.centerCoordinate?.centerLongitude)"
              >
                {{ basin.centerCoordinate?.centerLongitude || '-' }}
              </p>
            </div>
          </div>
        </div>

        <!-- Polygon Points -->
        <div class="flex flex-col flex-1 min-h-0">
          <div class="flex items-center justify-between mb-1.5">
            <div class="flex items-center gap-1.5">
              <BaseIcon name="map" :size="14" class="text-primary" />
              <p class="text-xs font-semibold text-gray-700">
                Polygon Points ({{ basin.polygons?.length || 0 }})
              </p>
            </div>
          </div>
          <div class="flex-1 overflow-y-auto space-y-1.5 pr-1">
            <div
              v-for="(point, idx) in basin.polygons"
              :key="idx"
              class="flex items-center gap-2 bg-gray-50 p-2 rounded-lg border border-gray-200 text-xs font-mono"
            >
              <span class="text-[10px] font-bold text-gray-400 w-5 text-right">{{ idx + 1 }}.</span>
              <div class="grid grid-cols-2 gap-2 flex-1 overflow-hidden">
                <p class="text-gray-700 truncate" :title="String(point.latitude)">
                  {{ String(point.latitude) }}
                </p>
                <p class="text-gray-700 truncate" :title="String(point.longitude)">
                  {{ String(point.longitude) }}
                </p>
              </div>
            </div>

            <div
              v-if="!basin.polygons || basin.polygons.length === 0"
              class="py-6 text-center text-xs text-gray-400"
            >
              No polygon points defined for this basin.
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
