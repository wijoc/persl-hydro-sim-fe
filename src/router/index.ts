import { createRouter, createWebHistory } from 'vue-router'
// import HomeView from '../views/HomeView.vue'
import DashboardLayout from '@/core/layouts/DashboardLayout.vue'
import DashboardView from '@/modules/dashboard/views/DashboardView.vue'
import BasinView from '@/modules/basin/views/BasinView.vue'
import BasinCreateView from '@/modules/basin/views/BasinCreateView.vue'
import BasinEditView from '@/modules/basin/views/BasinEditView.vue'
import ProjectView from '@/modules/project/views/ProjectView.vue'
import ProjectTimeSeriesView from '@/modules/project/views/ProjectTimeSeriesView.vue'
import ProjectCalibrationView from '@/modules/project/views/ProjectCalibrationView.vue'
import ProjectCreateView from '@/modules/project/views/ProjectCreateView.vue'
import ComponentTestView from '@/modules/component-test/ComponentTestView.vue'
import BasinMapView from '@/modules/basin/views/BasinMapView.vue'
import ReportView from '@/modules/report/views/ReportView.vue'
import DatasetView from '@/modules/dataset/views/DatasetView.vue'
import DatasetDetailView from '@/modules/dataset/views/DatasetDetailView.vue'
import DatasetCreateView from '@/modules/dataset/views/DatasetCreateView.vue'
import DatasetInputView from '@/modules/dataset/views/DatasetInputView.vue'
import BasinDetailView from '@/modules/basin/views/BasinDetailView.vue'
import ProjectDetailView from '@/modules/project/views/ProjectDetailView.vue'
import DatasetUploadView from '@/modules/dataset/views/DatasetUploadView.vue'
import ComparisonView from '@/modules/comparison/views/ComparisonView.vue'
import SettingView from '@/modules/setting/views/SettingView.vue'
import ChangePasswordView from '@/modules/setting/views/ChangePasswordView.vue'
import AdminSettingView from '@/modules/setting/views/AdminSettingView.vue'
import AdminCreateLandUsageView from '@/modules/setting/views/AdminCreateLandUsageView.vue'
import AdminCreateSoilTypeView from '@/modules/setting/views/AdminCreateSoilTypeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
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
      meta: { layout: DashboardLayout },
    },
    {
      path: '/basins/create',
      name: 'basin-create',
      component: BasinCreateView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/basins/:id',
      name: 'basin-detail',
      component: BasinDetailView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/basins/:id/edit',
      name: 'basin-edit',
      component: BasinEditView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/projects',
      name: 'projects',
      component: ProjectView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/projects/create',
      name: 'project-create',
      component: ProjectCreateView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/projects/:id',
      name: 'project-detail',
      component: ProjectDetailView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/projects/:id/calibrate',
      name: 'project-calibration',
      component: ProjectCalibrationView,
      meta: { layout: DashboardLayout },
    },
    // {
    //   path: '/projects/time-series',
    //   name: 'project-time-series',
    //   component: ProjectTimeSeriesView,
    //   meta: { layout: DashboardLayout },
    // },
    {
      path: '/datasets',
      name: 'datasets',
      component: DatasetView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/datasets/create',
      name: 'dataset-create',
      component: DatasetCreateView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/datasets/:id',
      name: 'dataset-detail',
      component: DatasetDetailView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/datasets/:id/input',
      name: 'dataset-input',
      component: DatasetInputView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/datasets/:id/upload',
      name: 'dataset-upload',
      component: DatasetUploadView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/comparisons',
      name: 'comparisons',
      component: ComparisonView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/maps',
      name: 'maps',
      component: BasinMapView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/reports',
      name: 'reports',
      component: ReportView,
      meta: { layout: DashboardLayout },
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
      meta: { layout: DashboardLayout },
    },
    {
      path: '/admin-settings/create-soil-type',
      name: 'admin-settings-soil-type',
      component: AdminCreateSoilTypeView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/admin-settings/create-land-usage',
      name: 'admin-settings-land-usage',
      component: AdminCreateLandUsageView,
      meta: { layout: DashboardLayout },
    },
    {
      path: '/component-test',
      name: 'component-test',
      component: ComponentTestView,
      meta: { layout: DashboardLayout },
    },
  ],
})

export default router
