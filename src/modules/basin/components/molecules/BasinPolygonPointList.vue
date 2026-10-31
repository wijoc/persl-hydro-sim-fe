<script setup lang="ts">
import type { Coordinate } from '@/modules/basin/types/basin'
import { formatCoordinate } from '@/core/utils/number'

defineProps<{
  points: Coordinate[]
}>()
</script>

<template>
  <div>
    <div class="grid grid-cols-[2.5rem_1fr_1fr] gap-2 px-2 text-xs text-gray-400">
      <span>#</span>
      <span>Latitude</span>
      <span>Longitude</span>
    </div>
    <div class="space-y-2 mt-1">
      <div
        v-for="(point, idx) in points"
        :key="idx"
        class="grid grid-cols-[2.5rem_1fr_1fr] gap-2 items-center bg-gray-50 p-2 rounded-lg border border-gray-100 text-sm"
      >
        <span class="text-xs font-bold text-gray-400">{{ idx + 1 }}</span>
        <p class="text-gray-800 truncate" :title="formatCoordinate(point.latitude)">
          {{ formatCoordinate(point.latitude) }}
        </p>
        <p class="text-gray-800 truncate" :title="formatCoordinate(point.longitude)">
          {{ formatCoordinate(point.longitude) }}
        </p>
      </div>
    </div>
  </div>
</template>
