<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  name:
    | 'plus'
    | 'minus'
    | 'search'
    | 'show'
    | 'edit'
    | 'pencil'
    | 'delete'
    | 'trash'
    | 'location'
    | 'project'
    | 'water'
    | 'horizontal-distribute-center'
    | 'eye'
    | 'detail'
    | 'caret-left'
    | 'caret-right'
    | 'filter'
    | 'save'
    | 'slider'
    | 'dashboard'
    | 'layer'
    | 'folder'
    | 'database'
    | 'compare'
    | 'scan'
    | 'gear'
    | 'polar-chart'
    | 'workflow'
    | 'analyze'
    | 'report'
    | 'file-report'
    | 'map'
    | 'chevron-right'
    | 'chevron-left'
    | 'check'
    | 'download'
  className?: string
  width?: string | number
  height?: string | number
}

const props = withDefaults(defineProps<Props>(), {
  width: 24,
  height: 24,
})

const tagClasses = computed(() => `${props.className}`)
</script>

<template>
  <svg
    v-if="name === 'plus'"
    xmlns="http://www.w3.org/2000/svg"
    :class="tagClasses"
    :width="width"
    :height="height"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
  </svg>

  <svg
    v-else-if="name === 'minus'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path d="M3 11h18v2H3z"></path>
  </svg>

  <svg
    v-else-if="name === 'search'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M18 10c0-4.41-3.59-8-8-8s-8 3.59-8 8 3.59 8 8 8c1.85 0 3.54-.63 4.9-1.69l5.1 5.1L21.41 20l-5.1-5.1A8 8 0 0 0 18 10M4 10c0-3.31 2.69-6 6-6s6 2.69 6 6-2.69 6-6 6-6-2.69-6-6"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'show'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path d="M11 11h2v6h-2zm0-4h2v2h-2z"></path>
    <path
      d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2m0 16H5V5h14z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'edit' || name === 'pencil'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="m17.71 7.29-3-3a.996.996 0 0 0-1.41 0l-11.01 11A1 1 0 0 0 2 16v3c0 .55.45 1 1 1h3c.27 0 .52-.11.71-.29l11-11a.996.996 0 0 0 0-1.41ZM5.59 18H4v-1.59l7.5-7.5 1.59 1.59zm8.91-8.91L12.91 7.5 14 6.41 15.59 8zM11 18h11v2H11z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'delete' || name === 'trash'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M17 6V4c0-1.1-.9-2-2-2H9c-1.1 0-2 .9-2 2v2H2v2h2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8h2V6zM9 4h6v2H9zM6 20V8h12v12z"
    ></path>
    <path d="M9 10h2v8H9zm4 0h2v8h-2z"></path>
  </svg>

  <svg
    v-else-if="name === 'location'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M16 10c0-2.21-1.79-4-4-4s-4 1.79-4 4 1.79 4 4 4 4-1.79 4-4m-6 0c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2"
    ></path>
    <path
      d="M11.42 21.81c.17.12.38.19.58.19s.41-.06.58-.19c.3-.22 7.45-5.37 7.42-11.82 0-4.41-3.59-8-8-8s-8 3.59-8 8c-.03 6.44 7.12 11.6 7.42 11.82M12 4c3.31 0 6 2.69 6 6 .02 4.44-4.39 8.43-6 9.74-1.61-1.31-6.02-5.29-6-9.74 0-3.31 2.69-6 6-6"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'project'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M20 4h-8.59L10 2.59C9.62 2.21 9.12 2 8.59 2H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2m0 14H4V6h10v2h2V6h4z"
    ></path>
    <path d="M14 10v6h4V8h-2v2zm3 3v2h-2v-2z"></path>
  </svg>

  <svg
    v-else-if="name === 'water'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M18 5c-1.42 0-2.16.75-2.71 1.29-.49.49-.73.71-1.3.71s-.8-.22-1.29-.71C12.15 5.74 11.41 5 9.99 5s-2.16.75-2.71 1.29c-.49.49-.73.71-1.29.71s-.8-.22-1.29-.71C4.15 5.74 3.41 5 1.99 5v2c.56 0 .8.22 1.29.71C3.83 8.26 4.57 9 5.99 9s2.16-.75 2.71-1.29c.49-.49.73-.71 1.29-.71s.8.22 1.29.71c.55.55 1.29 1.29 2.71 1.29s2.16-.75 2.71-1.29c.49-.49.73-.71 1.3-.71s.8.22 1.3.71c.55.55 1.29 1.29 2.71 1.29V7c-.56 0-.8-.22-1.3-.71C20.16 5.74 19.42 5 18 5m0 5c-1.42 0-2.16.75-2.71 1.29-.49.49-.73.71-1.3.71s-.8-.22-1.29-.71c-.55-.55-1.29-1.29-2.71-1.29s-2.16.75-2.71 1.29c-.49.49-.73.71-1.29.71s-.8-.22-1.29-.71C4.15 10.74 3.41 10 1.99 10v2c.56 0 .8.22 1.29.71.55.55 1.29 1.29 2.71 1.29s2.16-.75 2.71-1.29c.49-.49.73-.71 1.29-.71s.8.22 1.29.71c.55.55 1.29 1.29 2.71 1.29s2.16-.75 2.71-1.29c.49-.49.73-.71 1.3-.71s.8.22 1.3.71c.55.55 1.29 1.29 2.71 1.29v-2c-.56 0-.8-.22-1.3-.71C20.16 10.74 19.42 10 18 10m0 5c-1.42 0-2.16.75-2.71 1.29-.49.49-.73.71-1.3.71s-.8-.22-1.29-.71c-.55-.55-1.29-1.29-2.71-1.29s-2.16.75-2.71 1.29c-.49.49-.73.71-1.29.71s-.8-.22-1.29-.71C4.15 15.74 3.41 15 1.99 15v2c.56 0 .8.22 1.29.71.55.55 1.29 1.29 2.71 1.29s2.16-.75 2.71-1.29c.49-.49.73-.71 1.29-.71s.8.22 1.29.71c.55.55 1.29 1.29 2.71 1.29s2.16-.75 2.71-1.29c.49-.49.73-.71 1.3-.71s.8.22 1.3.71c.55.54 1.29 1.29 2.71 1.29v-2c-.56 0-.8-.22-1.3-.71C20.16 15.74 19.42 15 18 15"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'horizontal-distribute-center'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M11 8c0-.55-.45-1-1-1H9V2H7v5H6c-.55 0-1 .45-1 1v8c0 .55.45 1 1 1h1v5h2v-5h1c.55 0 1-.45 1-1zm-2 7H7V9h2zM19 5c0-.55-.45-1-1-1h-1V2h-2v2h-1c-.55 0-1 .45-1 1v14c0 .55.45 1 1 1h1v2h2v-2h1c.55 0 1-.45 1-1zm-2 13h-2V6h2z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'eye' || name === 'detail'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path d="M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6"></path>
    <path
      d="M12 19c7.63 0 9.93-6.62 9.95-6.68.07-.21.07-.43 0-.63-.02-.07-2.32-6.68-9.95-6.68s-9.93 6.61-9.95 6.67c-.07.21-.07.43 0 .63.02.07 2.32 6.68 9.95 6.68Zm0-12c5.35 0 7.42 3.85 7.93 5-.5 1.16-2.58 5-7.93 5s-7.42-3.84-7.93-5c.5-1.16 2.58-5 7.93-5"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'caret-right'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M8 6.65v10.69c0 .64.76.99 1.24.56l6.11-5.35c.34-.3.34-.83 0-1.13L9.24 6.07C8.76 5.65 8 5.99 8 6.63Z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'caret-left'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="m14.76 6.09-6.11 5.35c-.34.3-.34.83 0 1.13l6.11 5.35c.48.42 1.24.08 1.24-.56V6.65c0-.64-.76-.99-1.24-.56"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'filter'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M20 2H4c-.55 0-1 .45-1 1v2c0 .22.07.43.2.6L9 13.33V21a1 1 0 0 0 1 1c.15 0 .31-.04.45-.11l4-2A1 1 0 0 0 15 19v-5.67l5.8-7.73c.13-.17.2-.38.2-.6V3c0-.55-.45-1-1-1m-1 2.67-5.8 7.73c-.13.17-.2.38-.2.6v5.38l-2 1V13c0-.22-.07-.43-.2-.6L5 4.67V4h14z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'save'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M5 21h14c1.1 0 2-.9 2-2V8c0-.27-.11-.52-.29-.71l-4-4A1 1 0 0 0 16 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2m10-2H9v-5h6zM11 5h2v2h-2zM5 5h2v4h8V5h.59L19 8.41V19h-2v-5c0-1.1-.9-2-2-2H9c-1.1 0-2 .9-2 2v5H5z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'dashboard'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="m10.94,15.5c.71.46,1.65.27,2.12-.44,0,0,0,0,0,0l3.96-6.04s0-.02,0-.03c0-.02-.03-.02-.04-.01l-6.04,3.96c-.71.46-.91,1.41-.44,2.12.12.18.27.33.44.44Z"
    ></path>
    <path
      d="m5.08,20h13.85c.71,0,1.37-.37,1.72-.97,0,0,0,0,0,0,1.09-1.87,1.54-4.02,1.29-6.2-.52-4.58-4.23-8.26-8.81-8.77-2.84-.31-5.69.6-7.8,2.49-2.11,1.9-3.33,4.61-3.33,7.45,0,1.77.47,3.51,1.36,5.03.35.6,1.01.97,1.72.97Zm1.58-11.96c1.49-1.33,3.35-2.04,5.33-2.04.3,0,.61.02.92.05,3.66.4,6.62,3.35,7.04,7.01.2,1.74-.15,3.45-1.02,4.95h0s-13.84.02-13.84.02c-.71-1.22-1.08-2.61-1.08-4.02,0-2.27.97-4.44,2.66-5.96Z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'layer'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M22 10a1 1 0 0 0-.51-.87L12.98 4.4c-.61-.34-1.33-.34-1.94 0L2.51 9.13c-.32.18-.51.51-.51.87s.2.7.51.87l2.93 1.63-2.93 1.63c-.32.18-.51.51-.51.87s.2.7.51.87l8.51 4.73c.3.17.64.25.97.25s.67-.08.97-.25l8.51-4.73c.32-.18.51-.51.51-.87s-.2-.7-.51-.87l-2.93-1.63 2.93-1.63c.32-.18.51-.51.51-.87Zm-3.06 5L12 18.86 5.06 15l2.44-1.36 3.53 1.96c.3.17.64.25.97.25s.67-.08.97-.25l3.53-1.96zm-2.93-3.37L12 13.86l-4.01-2.23L5.06 10 12 6.14 18.94 10z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'folder'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M20 4h-8.59L10 2.59C9.62 2.21 9.12 2 8.59 2H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2m0 2v3H4V6zM4 18v-7h16v7z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'database'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M12 3C7.66 3 4 4.83 4 7v10c0 2.17 3.66 4 8 4s8-1.83 8-4V7c0-2.17-3.66-4-8-4m0 2c3.68 0 5.91 1.49 6 2-.09.51-2.32 2-6 2S6.07 7.49 6 7.01C6.07 6.51 8.31 5 12 5M6 9.61c1.48.85 3.64 1.39 6 1.39s4.52-.55 6-1.39V12c-.07.5-2.31 2-6 2s-5.93-1.51-6-2zM12 19c-3.69 0-5.93-1.51-6-2v-2.39c1.48.85 3.64 1.39 6 1.39s4.52-.55 6-1.39V17c-.07.5-2.31 2-6 2"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'compare'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M9 2H4c-1.1 0-2 .9-2 2v5c0 1.1.9 2 2 2h5c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2M4 9V4h5v5zm13.5 4c-2.48 0-4.5 2.02-4.5 4.5s2.02 4.5 4.5 4.5 4.5-2.02 4.5-4.5-2.02-4.5-4.5-4.5m0 7a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5M7 18H4v-5H2v5c0 1.1.9 2 2 2h3v2l4-3-4-3zM20 4h-3V2l-4 3 4 3V6h3v5h2V6c0-1.1-.9-2-2-2"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'scan'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path d="M7 11h10v2H7zm0-4h10v2H7zm0 10h5v-2H7z"></path>
    <path
      d="M5 5h4V3H5c-1.1 0-2 .9-2 2v4h2zm0 16h4v-2H5v-4H3v4c0 1.1.9 2 2 2m16-6h-2v4h-4v2h4c1.1 0 2-.9 2-2zm0-10c0-1.1-.9-2-2-2h-4v2h4v4h2z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'gear'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M22 12.5v-1h-1.03c-.04-.78-.18-1.54-.41-2.26l.95-.37-.36-.93-.95.37c-.38-.85-.89-1.62-1.5-2.3l.73-.73-.71-.71-.73.73c-.57-.51-1.2-.95-1.89-1.3l.42-.93-.91-.41-.42.94a8.9 8.9 0 0 0-2.69-.57V2h-1v1.03c-.78.04-1.54.18-2.26.41l-.37-.95-.93.36.37.95c-.85.38-1.62.89-2.3 1.5l-.73-.73-.71.71.73.73c-.51.57-.95 1.2-1.3 1.89l-.93-.42-.41.91.94.42a8.9 8.9 0 0 0-.57 2.69H2v1h1.03c.04.78.18 1.54.41 2.26l-.95.37.36.93.95-.37c.38.85.89 1.62 1.5 2.3l-.73.73.71.71.73-.73c.57.51 1.2.95 1.89 1.3l-.42.93.91.41.42-.94a8.9 8.9 0 0 0 2.69.57V22h1v-1.03c.78-.04 1.54-.18 2.26-.41l.37.95.93-.36-.37-.95c.85-.38 1.62-.89 2.3-1.5l.73.73.71-.71-.73-.73c.51-.57.95-1.2 1.3-1.89l.93.42.41-.91-.94-.42a8.9 8.9 0 0 0 .57-2.69zM12 5c3.1 0 5.72 2.02 6.65 4.81l-4.05.71c-.52-.91-1.48-1.53-2.6-1.53-.37 0-.72.08-1.05.2L8.31 6.05a6.9 6.9 0 0 1 3.68-1.06Zm1 7c0 .55-.45 1-1 1s-1-.45-1-1 .45-1 1-1 1 .45 1 1m-4.31 6.17a6.99 6.99 0 0 1-1.9-10.83l2.64 3.14c-.26.45-.42.96-.42 1.51 0 .93.43 1.75 1.1 2.3L8.7 18.15ZM12 19c-.49 0-.97-.05-1.43-.15l1.4-3.85H12a2.99 2.99 0 0 0 2.95-2.5l4.04-.71c0 .07.01.14.01.22 0 3.86-3.14 7-7 7Z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'polar-chart'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M20.27 17.61c.19-.28.37-.58.54-.88.06-.11.11-.23.17-.34a8 8 0 0 0 .44-1.06c.08-.23.15-.46.22-.69.04-.13.07-.26.1-.39.06-.25.1-.51.14-.77.02-.11.04-.23.05-.34.04-.37.07-.75.07-1.14 0-5.51-4.49-10-10-10S2 6.49 2 12s4.49 10 10 10c2.48 0 4.75-.92 6.5-2.42.1-.08.19-.17.29-.26.17-.16.33-.32.49-.48.11-.12.22-.23.32-.35.14-.16.27-.33.4-.5.09-.12.19-.24.27-.36Zm-.4-4.24c-.02.1-.03.19-.05.29q-.06.285-.15.57c-.02.05-.03.11-.04.16q-.225.735-.6 1.41c-.02.03-.03.06-.05.09-.11.19-.22.38-.34.56-.03.04-.06.08-.08.12q-.165.24-.36.48c-.04.05-.09.11-.14.16-.11.13-.23.26-.35.38l-.22.22c-.06.06-.13.12-.19.18l-3.41-4.97h6.03c-.02.13-.04.25-.06.37ZM8 12c0-1.86 1.28-3.41 3-3.86v3.4l-2.58 2.21A3.96 3.96 0 0 1 8 12m5-3.86A4 4 0 0 1 15.86 11H13zm-1.2 5.34 1.55 2.27c-.43.16-.89.25-1.36.25-.85 0-1.64-.27-2.28-.72l2.09-1.79ZM19.93 11h-2.02A5.99 5.99 0 0 0 13 6.09V4.07c3.61.45 6.48 3.32 6.93 6.93M11 4.07v2.02C8.17 6.57 6 9.03 6 12c0 1.13.32 2.18.86 3.09l-1.54 1.32a7.9 7.9 0 0 1-1.33-4.4c0-4.07 3.06-7.44 7-7.93ZM6.63 17.92l1.53-1.31C9.2 17.48 10.54 18 12 18c.88 0 1.73-.19 2.52-.56l1.14 1.66a7.96 7.96 0 0 1-9.02-1.19Z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'workflow'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M21 14h-6c-.55 0-1 .45-1 1v2H7v-7h2c.55 0 1-.45 1-1V3c0-.55-.45-1-1-1H3c-.55 0-1 .45-1 1v6c0 .55.45 1 1 1h2v7c0 1.1.9 2 2 2h7v2c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-6c0-.55-.45-1-1-1M4 8V4h4v4zm16 12h-4v-4h4z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'analyze'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5m0 8c-1.65 0-3-1.35-3-3s1.35-3 3-3 3 1.35 3 3-1.35 3-3 3"
    ></path>
    <path
      d="M19.37 15.11c-.4.95-.98 1.81-1.72 2.54-.73.74-1.59 1.31-2.54 1.71-1.94.82-4.17.83-6.12.04-.05-1.34-1.14-2.41-2.49-2.41S4 18.1 4 19.49s1.11 2.5 2.5 2.5c.69 0 1.31-.28 1.77-.73 1.19.48 2.44.73 3.73.73s2.66-.26 3.89-.79c1.19-.5 2.26-1.23 3.18-2.14s1.64-1.99 2.14-3.18c.52-1.23.79-2.54.79-3.89h-2c0 1.08-.21 2.13-.63 3.11ZM4.63 8.89c.4-.95.98-1.81 1.72-2.54.73-.74 1.59-1.31 2.54-1.71 1.94-.82 4.17-.83 6.12-.04.05 1.34 1.14 2.41 2.49 2.41S20 5.9 20 4.51s-1.11-2.5-2.5-2.5c-.69 0-1.32.28-1.77.73-2.43-.98-5.21-.96-7.63.06-1.19.5-2.26 1.23-3.18 2.14S3.28 6.93 2.78 8.12a9.95 9.95 0 0 0-.79 3.89h2c0-1.08.21-2.13.63-3.11Z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'report'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M19 2c-1.65 0-3 1.35-3 3 0 1 .49 1.87 1.24 2.42l-1.92 4.61c-.11-.01-.21-.03-.32-.03-.46 0-.89.11-1.29.3l-2.02-2.02c.19-.39.3-.82.3-1.29 0-1.65-1.35-3-3-3s-3 1.35-3 3c0 .82.33 1.57.87 2.11l-2.04 4.91c-1.57.09-2.83 1.39-2.83 2.98s1.35 3 3 3 3-1.35 3-3c0-1-.49-1.87-1.24-2.42l1.92-4.61c.11.01.21.03.32.03.46 0 .89-.11 1.29-.3l2.02 2.02c-.19.39-.3.82-.3 1.29 0 1.65 1.35 3 3 3s3-1.35 3-3c0-.82-.33-1.57-.87-2.11l2.04-4.91C20.74 7.89 22 6.59 22 5s-1.35-3-3-3M5 20c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1M8 9c0-.55.45-1 1-1s1 .45 1 1-.45 1-1 1-1-.45-1-1m7 7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1m4-10c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'file-report'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="m19.94 7.68-.03-.09a.8.8 0 0 0-.2-.29l-5-5a1 1 0 0 0-.3-.2l-.09-.03a.9.9 0 0 0-.27-.05c-.02 0-.04-.01-.05-.01H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-12s-.01-.04-.01-.06c0-.09-.02-.17-.05-.26ZM6 20V4h7v4c0 .55.45 1 1 1h4v11z"
    ></path>
    <path d="M8 12h2v6H8zm3-2h2v8h-2zm3 4h2v4h-2z"></path>
  </svg>

  <svg
    v-else-if="name === 'map'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="m21.51 6.14-5-3a.99.99 0 0 0-.87-.08L8.09 5.89 3.51 3.14a.99.99 0 0 0-1.01-.01c-.31.18-.51.51-.51.87v13c0 .35.18.68.49.86l5 3c.26.16.58.19.87.08l7.55-2.83 4.59 2.75c.16.1.34.14.51.14s.34-.04.49-.13c.31-.18.51-.51.51-.87V7a.99.99 0 0 0-.49-.86M7 18.23l-3-1.8V5.77l3 1.8v10.67Zm8-1.93-6 2.25V7.69l6-2.25zm5 1.93-3-1.8V5.77l3 1.8v10.67Z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'chevron-right'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path d="m9.71 17.71 5.7-5.71-5.7-5.71-1.42 1.42 4.3 4.29-4.3 4.29z"></path>
  </svg>

  <svg
    v-else-if="name === 'chevron-left'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path d="M14.29 6.29 8.59 12l5.7 5.71 1.42-1.42-4.3-4.29 4.3-4.29z"></path>
  </svg>

  <svg
    v-else-if="name === 'check'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M9 15.59 4.71 11.3 3.3 12.71l5 5c.2.2.45.29.71.29s.51-.1.71-.29l11-11-1.41-1.41L9.02 15.59Z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'download'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path d="M4 18h16v2H4zm7-15v7H7l5 6 5-6h-4V3z"></path>
  </svg>
</template>
