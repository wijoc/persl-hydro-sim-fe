<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import GlobalSearch from '@/core/partials/GlobalSearch.vue'
import UserNavAvatar from '@/core/partials/UserNavAvatar.vue'

import { useAuthStore } from '@/modules/auth/stores/AuthStore'

const authStore = useAuthStore()
const router = useRouter()

const userName = computed(() => {
  const user = authStore.session?.user
  if (!user) return ''
  return user.fullName || user.username
})

/** User menu (avatar dropdown) */
const isUserMenuOpen = ref(false)
const userMenuRef = ref<HTMLElement | null>(null)

const toggleUserMenu = () => {
  isUserMenuOpen.value = !isUserMenuOpen.value
}

const closeUserMenu = () => {
  isUserMenuOpen.value = false
}

const handleClickOutside = (event: MouseEvent) => {
  const menu = userMenuRef.value
  if (menu && !menu.contains(event.target as Node)) {
    closeUserMenu()
  }
}

const handleEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    closeUserMenu()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleEscape)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleEscape)
})

const handleLogout = async () => {
  closeUserMenu()
  await authStore.logout()
  await router.push({ name: 'login' })
}
</script>

<template>
  <nav class="dashboard-navbar">
    <!-- Left Side -->
    <div class="flex gap-2 w-6/12">
      <GlobalSearch />
    </div>

    <!-- Right Side -->
    <div class="flex gap-4 w-4/12 justify-end items-center">
      <!-- Notification: hidden until the notification module exists
      <div class="relative">
        <button
          id="notification-btn"
          class="relative p-1 rounded-full hover:bg-accent hover:text-accent-foreground"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            fill="currentColor"
            viewBox="0 0 24 24"
          >

            <path
              d="M19 12.59V10c0-3.22-2.18-5.93-5.14-6.74C13.57 2.52 12.85 2 12 2s-1.56.52-1.86 1.26C7.18 4.08 5 6.79 5 10v2.59L3.29 14.3a1 1 0 0 0-.29.71v2c0 .55.45 1 1 1h16c.55 0 1-.45 1-1v-2c0-.27-.11-.52-.29-.71zM19 16H5v-.59l1.71-1.71a1 1 0 0 0 .29-.71v-3c0-2.76 2.24-5 5-5s5 2.24 5 5v3c0 .27.11.52.29.71L19 15.41zM5.64 3.3 4.23 1.89A10.9 10.9 0 0 0 1 9.67h2c0-2.4.94-4.66 2.64-6.36Zm12.72 0C20.06 5 21 7.26 21 9.66h2c0-2.94-1.14-5.7-3.22-7.78l-1.41 1.41ZM12 22c1.31 0 2.41-.83 2.82-2H9.18c.41 1.17 1.51 2 2.82 2"
            ></path>
          </svg>
        </button>

        <div
          id="notification-dropdown"
          class="hidden absolute -right-5 top-full mt-5 w-72 max-w-[90vw] bg-white shadow-lg rounded-lg p-4 z-50"
        >
          <div class="flex flex-col gap-3 p-2">
            <span class="">Notification 1</span>
            <span class=""
              >Lorem ipsum dolor sit amet consectetur adipisicing elit. Vitae delectus placeat nemo
              velit necessitatibus illum provident qui expedita, libero neque?</span
            >
          </div>
        </div>
      </div>
      -->

      <!-- Avatar + user menu -->
      <div ref="userMenuRef" class="relative">
        <button
          type="button"
          class="flex rounded-full"
          aria-haspopup="menu"
          :aria-expanded="isUserMenuOpen"
          aria-controls="user-menu"
          title="Account menu"
          @click="toggleUserMenu"
        >
          <UserNavAvatar :name="userName" :picture-url="authStore.session?.user.pictureUrl" />
        </button>

        <div
          v-if="isUserMenuOpen"
          id="user-menu"
          role="menu"
          class="absolute right-0 top-full mt-2 w-48 bg-white shadow-lg rounded-lg py-1 z-50 border border-gray-200"
        >
          <div class="px-4 py-2 border-b border-gray-200">
            <span class="block text-sm font-medium truncate">{{ userName }}</span>
          </div>

          <router-link
            :to="{ name: 'settings' }"
            role="menuitem"
            class="flex items-center gap-2 px-4 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
            @click="closeUserMenu"
          >
            <BaseIcon name="cog" :size="18" />
            Settings
          </router-link>

          <button
            type="button"
            role="menuitem"
            class="flex w-full items-center gap-2 px-4 py-2 text-sm text-destructive hover:bg-accent"
            @click="handleLogout"
          >
            <BaseIcon name="user" :size="18" />
            Log out
          </button>
        </div>
      </div>
    </div>
  </nav>
</template>
