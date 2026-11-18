<script setup lang="ts">
import { computed } from 'vue'

import { getApiAssetUrl } from '@/api/config'

interface Props {
  pictureUrl?: string | null
  name?: string
  role?: string
}

const props = withDefaults(defineProps<Props>(), {
  pictureUrl: null,
  name: 'John Doe',
  role: 'Administrator',
})

const avatarUrl = computed<string>(() => {
  if (props.pictureUrl) return getApiAssetUrl(props.pictureUrl)
  return 'https://ui-avatars.com/api/?name=' + encodeURIComponent(props.name)
})
</script>

<template>
  <!-- Avatar -->
  <div class="flex justify-center items-center">
    <img :src="avatarUrl" :alt="name" id="avatar-btn" class="navbar-user object-cover" />
  </div>
</template>
