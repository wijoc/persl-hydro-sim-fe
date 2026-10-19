<script setup lang="ts">
import { useRouter } from 'vue-router'
import SidebarMenuItem from '@/core/partials/SidebarMenuItem.vue'
import UserNavAvatar from '@/core/partials/UserNavAvatar.vue'

const router = useRouter()

const navigations = [
  {
    label: 'Dashboard',
    path: '/',
    icon: 'dashboard',
  },
  {
    label: 'Basins',
    path: '/basins',
    icon: 'layer',
  },
  {
    label: 'Datasets',
    path: '/datasets',
    icon: 'database',
  },
  {
    label: 'Projects',
    path: '/projects',
    icon: 'folder',
  },
  // {
  //   label: 'Time-Series Data',
  //   path: '/projects/time-series',
  //   icon: 'database',
  // },
  {
    label: 'Comparison',
    path: '/comparisons',
    icon: 'compare',
  },
  // {
  //   label: 'Calibration',
  //   path: '/projects/calibration',
  //   icon: 'scan',
  // },
  {
    label: 'GIS Maps',
    path: '/maps',
    icon: 'map',
  },
  {
    label: 'Reports',
    path: '/reports',
    icon: 'file-report',
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: 'cog',
  },
  {
    label: 'Admin Settings',
    path: '/admin-settings',
    icon: 'joystick-button-alt',
  },
]
</script>

<template>
  <div class="dashboard-brand">
    <h2 class="brand">HydroSim</h2>
    <span class="sidebar-toggle">H</span>
  </div>
  <aside class="relative flex flex-col justify-between h-full">
    <div class="sidebar overflow-y-auto">
      <SidebarMenuItem
        v-for="navigation in navigations"
        :key="navigation.path"
        :navigation="navigation"
        @click="router.push(navigation.path)"
      />
    </div>
    <div class="sidebar-user-nav">
      <!-- Avatar -->
      <UserNavAvatar />

      <div class="flex flex-col">
        <span class="text-sm">John Doe</span>
        <span class="text-xs text-gray-500 font-light">Administrator</span>
      </div>
    </div>
  </aside>
</template>
