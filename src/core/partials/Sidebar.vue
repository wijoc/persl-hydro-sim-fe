<script setup lang="ts">
import { useRouter } from 'vue-router'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import SidebarMenuItem from '@/core/partials/SidebarMenuItem.vue'
import UserNavAvatar from '@/core/partials/UserNavAvatar.vue'

interface Props {
  /** Icons only when true */
  collapsed?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  collapsed: false,
})

const emit = defineEmits<{
  toggle: []
}>()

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
    <h2 v-if="!props.collapsed" class="brand">HydroSim</h2>
    <button
      type="button"
      class="sidebar-toggle"
      :aria-label="props.collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
      :aria-expanded="!props.collapsed"
      :title="props.collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
      @click="emit('toggle')"
    >
      <BaseIcon name="menu" :size="20" />
    </button>
  </div>
  <aside class="relative flex flex-col justify-between flex-1 min-h-0">
    <div class="sidebar overflow-y-auto">
      <SidebarMenuItem
        v-for="navigation in navigations"
        :key="navigation.path"
        :navigation="navigation"
        :collapsed="props.collapsed"
        @click="router.push(navigation.path)"
      />
    </div>
    <div class="sidebar-user-nav" :title="props.collapsed ? 'John Doe' : undefined">
      <!-- Avatar -->
      <UserNavAvatar />

      <div v-if="!props.collapsed" class="flex flex-col">
        <span class="text-sm">John Doe</span>
        <span class="text-xs text-gray-500 font-light">Administrator</span>
      </div>
    </div>
  </aside>
</template>
