<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { Coordinate } from '@/modules/basin/types/basin'

const props = defineProps<{
  polygons: Coordinate[]
}>()

const mapContainer = ref<HTMLElement | null>(null)
let mapInstance: L.Map | null = null
let polygonLayer: L.FeatureGroup | null = null

/** Rows being typed in can be empty or half-written, so only draw real numbers */
const getValidLatLngs = (): [number, number][] => {
  const latLngs: [number, number][] = []
  for (const point of props.polygons) {
    const latitude = Number(point.latitude)
    const longitude = Number(point.longitude)
    if (String(point.latitude) === '' || String(point.longitude) === '') continue
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) continue
    latLngs.push([latitude, longitude])
  }
  return latLngs
}

const drawPolygon = () => {
  if (!mapInstance || !polygonLayer) return

  polygonLayer.clearLayers()

  const latLngs = getValidLatLngs()
  if (latLngs.length === 0) return

  if (latLngs.length >= 3) {
    const polygon = L.polygon(latLngs, {
      color: '#4F46E5',
      fillColor: '#4F46E5',
      fillOpacity: 0.25,
      weight: 2,
    })
    polygonLayer.addLayer(polygon)
  } else {
    // Not a polygon yet: show the points so the user sees where they are
    for (const latLng of latLngs) {
      polygonLayer.addLayer(L.circleMarker(latLng, { radius: 5, color: '#4F46E5' }))
    }
  }

  mapInstance.fitBounds(polygonLayer.getBounds(), { padding: [20, 20], maxZoom: 14 })
}

onMounted(() => {
  if (!mapContainer.value) return

  mapInstance = L.map(mapContainer.value, {
    center: [-6.2, 106.8],
    zoom: 9,
    scrollWheelZoom: false, // Prevent the maps from hijacking page scrolling inside the form, so no scroll for map zoom
  })

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors',
  }).addTo(mapInstance)

  polygonLayer = L.featureGroup().addTo(mapInstance)
  drawPolygon()
})

watch(
  () => props.polygons,
  () => {
    drawPolygon()
  },
  { deep: true },
)

onBeforeUnmount(() => {
  if (mapInstance) {
    mapInstance.remove()
    mapInstance = null
  }
})
</script>

<template>
  <div
    ref="mapContainer"
    class="h-64 w-full rounded-lg border border-slate-200 z-0"
    aria-label="Basin boundary preview map"
  ></div>
</template>
