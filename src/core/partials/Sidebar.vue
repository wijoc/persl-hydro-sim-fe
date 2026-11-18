<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import SidebarMenuItem from '@/core/partials/SidebarMenuItem.vue'
import UserNavAvatar from '@/core/partials/UserNavAvatar.vue'
import { useAuthStore } from '@/modules/auth/stores/AuthStore'
import { PERMISSIONS, type Permission } from '@/modules/auth/types/permissions'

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
const authStore = useAuthStore()

const userName = computed(() => {
  const user = authStore.session?.user
  if (!user) return ''
  return user.fullName || user.username
})

const roleName = computed(() => authStore.session?.user.role?.name || '')

const organizationName = computed(() => {
  const organization = authStore.session?.organization
  if (organization) return organization.name
  return authStore.isSuperadmin ? 'All Organizations' : ''
})

const handleLogout = async () => {
  await authStore.logout()
  await router.push({ name: 'login' })
}

interface SidebarNavigation {
  label: string
  path: string
  icon: string
  /** Hidden without this permission, always shown when empty */
  permission?: Permission
  /** Shown to a superadmin only */
  superadminOnly?: boolean
}

const navigations: SidebarNavigation[] = [
  {
    label: 'Dashboard',
    path: '/',
    icon: 'dashboard',
  },
  {
    label: 'Basins',
    path: '/basins',
    icon: 'layer',
    permission: PERMISSIONS.basinRead,
  },
  {
    label: 'Datasets',
    path: '/datasets',
    icon: 'database',
    permission: PERMISSIONS.datasetRead,
  },
  {
    label: 'Projects',
    path: '/projects',
    icon: 'folder',
    permission: PERMISSIONS.projectRead,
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
    permission: PERMISSIONS.projectRead,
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
    permission: PERMISSIONS.basinRead,
  },
  {
    label: 'Reports',
    path: '/reports',
    icon: 'file-report',
    permission: PERMISSIONS.reportRead,
  },
  {
    label: 'Users',
    path: '/users',
    icon: 'user',
    permission: PERMISSIONS.userRead,
  },
  {
    label: 'Roles',
    path: '/roles',
    icon: 'lock',
    permission: PERMISSIONS.roleRead,
  },
  {
    label: 'Organizations',
    path: '/organizations',
    icon: 'enterprise',
    superadminOnly: true,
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
    permission: PERMISSIONS.masterDataEdit,
  },
]

/** Only the menus the user is allowed to open */
const visibleNavigations = computed(() => {
  return navigations.filter((navigation) => {
    if (navigation.superadminOnly && !authStore.isSuperadmin) {
      return false
    }
    if (!navigation.permission) {
      return true
    }
    return authStore.hasPermission(navigation.permission)
  })
})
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
        v-for="navigation in visibleNavigations"
        :key="navigation.path"
        :navigation="navigation"
        :collapsed="props.collapsed"
        @click="router.push(navigation.path)"
      />
    </div>
    <div class="sidebar-user-nav" :title="props.collapsed ? userName : undefined">
      <!-- Avatar -->
      <UserNavAvatar :name="userName" :picture-url="authStore.session?.user.pictureUrl" />

      <div v-if="!props.collapsed" class="flex flex-col min-w-0">
        <span class="text-sm truncate">{{ userName }}</span>
        <span class="text-xs text-gray-500 font-light truncate">
          {{ roleName }}<template v-if="roleName && organizationName"> · </template
          >{{ organizationName }}
        </span>
        <div class="flex gap-3 pt-1 text-xs">
          <router-link
            v-if="authStore.canChooseOrganization"
            :to="{
              name: 'select-organization',
              query: { redirect: router.currentRoute.value.fullPath },
            }"
            class="text-primary hover:underline"
          >
            Switch organization
          </router-link>
          <button type="button" class="text-destructive hover:underline" @click="handleLogout">
            Log out
          </button>
        </div>
      </div>
    </div>
  </aside>
</template>
