import { createRouter, createWebHistory } from 'vue-router'
// import HomeView from '../views/HomeView.vue'
import DashboardLayout from '@/core/layouts/DashboardLayout.vue'
import DashboardView from '@/modules/dashboard/views/DashboardView.vue'
import BasinView from '@/modules/basin/views/BasinView.vue'
import BasinCreateView from '@/modules/basin/views/BasinCreateView.vue'
import BasinEditView from '@/modules/basin/views/BasinEditView.vue'
import ProjectView from '@/modules/project/views/ProjectView.vue'
import ProjectCalibrationView from '@/modules/project/views/ProjectCalibrationView.vue'
import ProjectCreateView from '@/modules/project/views/ProjectCreateView.vue'
import ProjectEditView from '@/modules/project/views/ProjectEditView.vue'
import ComponentTestView from '@/modules/component-test/ComponentTestView.vue'
import BasinMapView from '@/modules/basin/views/BasinMapView.vue'
import ReportView from '@/modules/report/views/ReportView.vue'
import DatasetView from '@/modules/dataset/views/DatasetView.vue'
import DatasetDetailView from '@/modules/dataset/views/DatasetDetailView.vue'
import DatasetCreateView from '@/modules/dataset/views/DatasetCreateView.vue'
import DatasetInputView from '@/modules/dataset/views/DatasetInputView.vue'
import DatasetEditView from '@/modules/dataset/views/DatasetEditView.vue'
import BasinDetailView from '@/modules/basin/views/BasinDetailView.vue'
import ProjectDetailView from '@/modules/project/views/ProjectDetailView.vue'
import DatasetUploadView from '@/modules/dataset/views/DatasetUploadView.vue'
import ComparisonView from '@/modules/comparison/views/ComparisonView.vue'
import SettingView from '@/modules/setting/views/SettingView.vue'
import ChangePasswordView from '@/modules/setting/views/ChangePasswordView.vue'
import AdminSettingView from '@/modules/setting/views/AdminSettingView.vue'
import AuthLayout from '@/core/layouts/AuthLayout.vue'
import LoginView from '@/modules/auth/views/LoginView.vue'
import SelectOrganizationView from '@/modules/auth/views/SelectOrganizationView.vue'
import ForgotPasswordView from '@/modules/auth/views/ForgotPasswordView.vue'
import ResetPasswordView from '@/modules/auth/views/ResetPasswordView.vue'
import UserView from '@/modules/user/views/UserView.vue'
import RoleView from '@/modules/role/views/RoleView.vue'
import OrganizationView from '@/modules/organization/views/OrganizationView.vue'
import { getAccessToken } from '@/api/tokenStorage'
import { useAuthStore } from '@/modules/auth/stores/AuthStore'
import { PERMISSIONS, type Permission } from '@/modules/auth/types/permissions'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    /**
     * Auth pages
     * guestOnly : only when logged out, public : always reachable,
     * every other route needs a login and an organization,
     * permission : the route also needs that permission,
     * superadminOnly : only a superadmin may open the route,
     * requiresActiveOrganization : the page creates organization data, so a superadmin picks
     *   the organization every time (see ActiveOrganizationGate), and goes back when leaving
     */
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { layout: AuthLayout, guestOnly: true },
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: ForgotPasswordView,
      meta: { layout: AuthLayout, guestOnly: true },
    },
    {
      path: '/reset-password',
      name: 'reset-password',
      component: ResetPasswordView,
      meta: { layout: AuthLayout, public: true },
    },
    {
      path: '/select-organization',
      name: 'select-organization',
      component: SelectOrganizationView,
      meta: { layout: AuthLayout },
    },
    {
      path: '/',
      name: 'dashboard',
      component: DashboardView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/basins',
      name: 'basins',
      component: BasinView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.basinRead },
    },
    {
      path: '/basins/create',
      name: 'basin-create',
      component: BasinCreateView,
      meta: {
        layout: DashboardLayout,
        permission: PERMISSIONS.basinCreate,
        requiresActiveOrganization: true,
      },
    },
    {
      path: '/basins/:id',
      name: 'basin-detail',
      component: BasinDetailView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.basinRead },
    },
    {
      path: '/basins/:id/edit',
      name: 'basin-edit',
      component: BasinEditView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.basinEdit },
    },
    {
      path: '/projects',
      name: 'projects',
      component: ProjectView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.projectRead },
    },
    {
      path: '/projects/create',
      name: 'project-create',
      component: ProjectCreateView,
      meta: {
        layout: DashboardLayout,
        permission: PERMISSIONS.projectCreate,
        requiresActiveOrganization: true,
      },
    },
    {
      path: '/projects/:id',
      name: 'project-detail',
      component: ProjectDetailView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.projectRead },
    },
    {
      path: '/projects/:id/edit',
      name: 'project-edit',
      component: ProjectEditView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.projectEdit },
    },
    {
      path: '/projects/:id/calibrate',
      name: 'project-calibration',
      component: ProjectCalibrationView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.simulationRun },
    },
    {
      path: '/projects/:id/scenarios/create',
      name: 'project-scenario-create',
      component: ProjectCreateView,
      meta: {
        layout: DashboardLayout,
        permission: PERMISSIONS.projectCreate,
        requiresActiveOrganization: true,
      },
    },
    {
      path: '/datasets',
      name: 'datasets',
      component: DatasetView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.datasetRead },
    },
    {
      path: '/datasets/create',
      name: 'dataset-create',
      component: DatasetCreateView,
      meta: {
        layout: DashboardLayout,
        permission: PERMISSIONS.datasetCreate,
        requiresActiveOrganization: true,
      },
    },
    {
      path: '/datasets/:id',
      name: 'dataset-detail',
      component: DatasetDetailView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.datasetRead },
    },
    {
      path: '/datasets/:id/edit',
      name: 'dataset-edit',
      component: DatasetEditView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.datasetEdit },
    },
    {
      path: '/datasets/:id/input',
      name: 'dataset-input',
      component: DatasetInputView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.datasetEdit },
    },
    {
      path: '/datasets/:id/upload',
      name: 'dataset-upload',
      component: DatasetUploadView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.datasetEdit },
    },
    {
      path: '/comparisons',
      name: 'comparisons',
      component: ComparisonView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.projectRead },
    },
    {
      path: '/maps',
      name: 'maps',
      component: BasinMapView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.basinRead },
    },
    {
      path: '/reports',
      name: 'reports',
      component: ReportView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.reportRead },
    },
    {
      path: '/settings',
      name: 'settings',
      component: SettingView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/settings/change-password',
      name: 'change-password',
      component: ChangePasswordView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/admin-settings',
      name: 'admin-settings',
      component: AdminSettingView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.masterDataEdit },
    },
    {
      path: '/users',
      name: 'users',
      component: UserView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.userRead },
    },
    {
      path: '/roles',
      name: 'roles',
      component: RoleView,
      meta: { layout: DashboardLayout, permission: PERMISSIONS.roleRead },
    },
    {
      path: '/organizations',
      name: 'organizations',
      component: OrganizationView,
      meta: { layout: DashboardLayout, superadminOnly: true },
    },
    {
      // Same page as /users, for the members of one organization
      path: '/organizations/:id/members',
      name: 'organization-members',
      component: UserView,
      props: true,
      meta: { layout: DashboardLayout, superadminOnly: true },
    },
    {
      path: '/component-test',
      name: 'component-test',
      component: ComponentTestView,
      meta: { layout: DashboardLayout },
    },
  ],
})

router.beforeEach(async (to, from) => {
  const authStore = useAuthStore()

  // After a page reload : restore the session from the stored token
  if (!authStore.isLoggedIn && getAccessToken()) {
    await authStore.loadSession()
  }

  if (to.meta.public) {
    return true
  }

  if (to.meta.guestOnly) {
    if (authStore.isLoggedIn) {
      return { name: 'dashboard' }
    }
    return true
  }

  if (!authStore.isLoggedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  /**
   * Leaving a create page : a superadmin goes back to the organization they were in.
   * Not on a reload of that page (no previous route), the organization was already picked for it
   */
  const isFirstNavigation = from.matched.length === 0
  const isStayingOnCreatePage =
    to.meta.requiresActiveOrganization === true && (to.path === from.path || isFirstNavigation)
  if (!isStayingOnCreatePage) {
    try {
      await authStore.restoreOrganizationAfterCreate()
    } catch (error) {
      console.error('Failed to restore the organization after create:', error)
    }
  }

  if (to.name !== 'select-organization' && !authStore.hasOrganization) {
    return { name: 'select-organization', query: { redirect: to.fullPath } }
  }

  if (to.meta.superadminOnly && !authStore.isSuperadmin) {
    return { name: 'dashboard' }
  }

  const permission = to.meta.permission as Permission | undefined
  if (permission && !authStore.hasPermission(permission)) {
    return { name: 'dashboard' }
  }

  return true
})

export default router
