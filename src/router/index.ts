import { createRouter, createWebHistory } from 'vue-router'
// import HomeView from '../views/HomeView.vue'
import DashboardLayout from '@/core/layouts/DashboardLayout.vue'
import DashboardView from '@/modules/dashboard/views/DashboardView.vue'
import BasinView from '@/modules/basin/views/BasinView.vue'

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
      path: '/basin',
      name: 'basin',
      component: BasinView,
      meta: { layout: DashboardLayout },
    },
  ],
})

export default router
