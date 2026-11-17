import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { START_LOCATION } from 'vue-router'
import App from '@/App.vue'
import router from '@/router'
import { setSessionExpiredHandler } from '@/api/config'
import { useAuthStore } from '@/modules/auth/stores/AuthStore'

import '@/assets/css/main.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

/** Sesesion handling */
setSessionExpiredHandler(() => {
  useAuthStore().clearSession()

  const currentRoute = router.currentRoute.value
  if (currentRoute === START_LOCATION) return

  if (currentRoute.name !== 'login') {
    router.push({ name: 'login', query: { redirect: currentRoute.fullPath } })
  }
})

app.mount('#app')
