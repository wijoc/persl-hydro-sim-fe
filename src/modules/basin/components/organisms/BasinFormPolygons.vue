<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Swal from 'sweetalert2'
import type { Coordinate } from '@/modules/basin/types/basin'
import type { BasinCreateRequest } from '@/modules/basin/types/api'
import { parsePolygonFile, POLYGON_FILE_ACCEPT } from '@/modules/basin/utils/polygonFileParser'
import { useToast } from '@/core/composables/useToast'
import BaseInput from '@/core/components/atoms/BaseInput.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import Pagination from '@/core/components/molecules/page/Pagination.vue'
import BasinPolygonPreviewMap from '@/modules/basin/components/molecules/BasinPolygonPreviewMap.vue'

const props = defineProps<{
  form: BasinCreateRequest
  /** Key by "polygons" or "polygons.<index>.<field>", from validateBasinForm */
  errors: Record<string, string>
}>()

/** One message under the row is enough; latitude is shown first */
const pointError = (index: number): string => {
  const latitudeError = props.errors[`polygons.${index}.latitude`]
  const longitudeError = props.errors[`polygons.${index}.longitude`]
  return latitudeError || longitudeError || ''
}

const emit = defineEmits(['update:form'])

const { addToast } = useToast()

const fileInput = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const isImporting = ref(false)
const importingFileName = ref('')
const importError = ref<string | null>(null)

/** Name of the imported file; cleared once the points are edited by hand */
const sourceFileName = ref<string | null>(null)

const openFileDialog = () => {
  fileInput.value?.click()
}

/** Sample files :
 * public/samples/polygon
 * */
const sampleBaseUrl = `${import.meta.env.BASE_URL}samples/polygon/`
const sampleFiles = [
  { label: 'CSV', fileName: 'basin-polygon-sample.csv' },
  { label: 'Excel (XLSX)', fileName: 'basin-polygon-sample.xlsx' },
  { label: 'JSON', fileName: 'basin-polygon-sample.json' },
  { label: 'GeoJSON', fileName: 'basin-polygon-sample.geojson' },
  { label: 'KML', fileName: 'basin-polygon-sample.kml' },
  { label: 'Shapefile (ZIP)', fileName: 'basin-polygon-sample-shapefile.zip' },
]

/** Sample button */
const sampleMenu = ref<HTMLDetailsElement | null>(null)

const closeSampleMenu = () => {
  if (sampleMenu.value) {
    sampleMenu.value.open = false
  }
}

/** Close the sample menu when clicking anywhere outside it */
const handleDocumentClick = (event: MouseEvent) => {
  if (sampleMenu.value && !sampleMenu.value.contains(event.target as Node)) {
    closeSampleMenu()
  }
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick)
})

/** Pagination
 * - Only one page of inputs is rendered, so large imports stay fast
 * */
const PAGE_SIZE = 50
const currentPage = ref(1)

const totalPages = computed(() => {
  const pages = Math.ceil(props.form.polygons.length / PAGE_SIZE)
  if (pages < 1) {
    return 1
  }
  return pages
})

const pageStartIndex = computed(() => (currentPage.value - 1) * PAGE_SIZE)

/** Only count points where both latitude and longitude are filled in */
const filledPointCount = computed(() => {
  let count = 0
  for (const point of props.form.polygons) {
    if (String(point.latitude) !== '' && String(point.longitude) !== '') {
      count++
    }
  }
  return count
})

const pageRows = computed(() => {
  const rows: { index: number; coord: Coordinate }[] = []
  const end = Math.min(pageStartIndex.value + PAGE_SIZE, props.form.polygons.length)
  for (let i = pageStartIndex.value; i < end; i++) {
    rows.push({ index: i, coord: props.form.polygons[i] as Coordinate })
  }
  return rows
})

const goToPage = (page: number) => {
  currentPage.value = page
}

const updatePolygons = (polygons: Coordinate[]) => {
  emit('update:form', {
    ...props.form,
    polygons: polygons,
  })
}

/**
 * Parsing file
 * - happens in the browser
 * - check polygonFileParser.ts for reason and size limits
 * */
const importFile = async (file: File) => {
  importError.value = null
  importingFileName.value = file.name
  isImporting.value = true

  try {
    const coordinates = await parsePolygonFile(file)

    /** Confirmation on import
     * - Import will replace the inputted data
     */
    if (filledPointCount.value > 0) {
      const result = await Swal.fire({
        title: 'Replace existing coordinates?',
        text: `This will replace ${filledPointCount.value} existing coordinate(s) with ${coordinates.length} coordinate(s) from "${file.name}".`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, replace',
        cancelButtonText: 'Cancel',
        customClass: {
          confirmButton: 'btn btn-primary mx-1',
          cancelButton: 'btn btn-secondary mx-1',
        },
        buttonsStyling: false,
      })

      if (!result.isConfirmed) return
    }

    updatePolygons(coordinates)
    sourceFileName.value = file.name
    inputMode.value = 'imported'
    currentPage.value = 1
    addToast(`Imported ${coordinates.length} coordinates from ${file.name}.`, 'success')
  } catch (error) {
    if (error instanceof Error) {
      importError.value = error.message
    } else {
      importError.value = 'Failed to read the file.'
    }
  } finally {
    isImporting.value = false
  }
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  /** Reset target value for
   * allowing re-selecting the same file after fixing it
   * */
  target.value = ''

  if (file) {
    importFile(file)
  }
}

/** Drag & drop */
const handleDragOver = () => {
  isDragging.value = true
}

const handleDragLeave = () => {
  isDragging.value = false
}

const handleDrop = (event: DragEvent) => {
  isDragging.value = false
  const file = event.dataTransfer?.files[0]
  if (file && !isImporting.value) {
    importFile(file)
  }
}

const dropZoneClass = computed(() => [
  'border-2 border-dashed rounded-lg py-10 px-6 flex flex-col items-center justify-center gap-2 text-center transition-colors',
  isDragging.value ? 'border-primary bg-accent' : 'border-gray-300 bg-white hover:bg-gray-50',
  isImporting.value ? 'cursor-wait' : 'cursor-pointer',
])

/** Manual entry */
const emptyCoordinate = () => {
  return { latitude: '', longitude: '' } as unknown as Coordinate
}

/** Input mode
 * - "import"   : drop zone + "enter coordinates manually" link
 * - "imported" : a file was imported successfully; table + "Replace File"
 * - "manual"   : table + "Add Point" + "import from a file instead" link
 * All modes share the same coordinate list. Switching to "import" keeps the
 * typed points until a file actually replaces them.
 * */
type InputMode = 'import' | 'imported' | 'manual'
/** Edit page : the form mounts after the basin loads, so existing points open in manual mode */
const initialMode: InputMode = props.form.polygons.length > 0 ? 'manual' : 'import'
const inputMode = ref<InputMode>(initialMode)

/** Points added after mount, also switch to manual mode */
watch(
  () => props.form.polygons.length,
  (length) => {
    if (length > 0 && inputMode.value === 'import') {
      inputMode.value = 'manual'
    }
  },
)

/** A polygon needs at least 3 points, so manual entry starts with 3 empty rows */
const threeEmptyRows = () => {
  return [emptyCoordinate(), emptyCoordinate(), emptyCoordinate()]
}

const changeInputMode = (mode: InputMode) => {
  inputMode.value = mode
  importError.value = null

  if (mode === 'manual' && props.form.polygons.length === 0) {
    updatePolygons(threeEmptyRows())
  }

  /** Leftover empty rows have no data, so drop them to show the clean drop zone */
  if (mode === 'import' && filledPointCount.value === 0) {
    updatePolygons([])
  }
}

const addPolygon = () => {
  sourceFileName.value = null
  updatePolygons([...props.form.polygons, emptyCoordinate()])

  /** Jump to the page holding the new row */
  currentPage.value = Math.ceil((props.form.polygons.length + 1) / PAGE_SIZE)
}

const updatePolygon = (index: number, field: 'latitude' | 'longitude', value: string) => {
  sourceFileName.value = null
  const newPolygons = [...props.form.polygons]
  newPolygons[index] = {
    ...newPolygons[index],
    [field]: value === '' ? '' : Number(value),
  } as Coordinate
  updatePolygons(newPolygons)
}

const removePolygon = (index: number) => {
  sourceFileName.value = null
  const updated = props.form.polygons.filter((_, i) => i !== index)
  updatePolygons(updated)

  // Removing the last row of the last page: step back one page
  const pagesLeft = Math.max(1, Math.ceil(updated.length / PAGE_SIZE))
  if (currentPage.value > pagesLeft) {
    currentPage.value = pagesLeft
  }
}

const clearAll = async () => {
  const result = await Swal.fire({
    title: 'Clear all coordinates?',
    text: `This will remove all ${props.form.polygons.length} coordinate(s).`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, clear',
    cancelButtonText: 'Cancel',
    customClass: {
      confirmButton: 'btn btn-primary mx-1',
      cancelButton: 'btn btn-secondary mx-1',
    },
    buttonsStyling: false,
  })

  if (!result.isConfirmed) return

  sourceFileName.value = null
  importError.value = null
  currentPage.value = 1

  if (inputMode.value === 'manual') {
    updatePolygons(threeEmptyRows())
  } else {
    inputMode.value = 'import'
    updatePolygons([])
  }
}
</script>

<template>
  <div class="basin-form-dynamic">
    <input
      ref="fileInput"
      type="file"
      :accept="POLYGON_FILE_ACCEPT"
      class="hidden"
      @change="handleFileSelect"
    />

    <!-- Import mode: drop zone -->
    <div
      v-if="inputMode === 'import'"
      :class="dropZoneClass"
      @click="!isImporting && openFileDialog()"
      @dragover.prevent="handleDragOver"
      @dragleave="handleDragLeave"
      @drop.prevent="handleDrop"
    >
      <template v-if="isImporting">
        <div
          class="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-primary"
        ></div>
        <p class="text-sm text-gray-600">Reading {{ importingFileName }}...</p>
      </template>

      <template v-else>
        <BaseIcon name="map" class="text-gray-400" :size="40" />
        <p class="font-medium text-gray-900">Drop a boundary file here</p>
        <BaseButton
          label="Browse Files"
          icon="folder"
          color="outline-primary"
          size="sm"
          :attributes="{ id: 'btn-import-polygon' }"
          @click.stop="openFileDialog"
        />
        <p class="text-xs text-gray-400">CSV · XLSX · GeoJSON · KML · Shapefile (ZIP)</p>
        <p v-if="filledPointCount > 0" class="text-xs text-warning">
          Importing will replace your {{ filledPointCount }} entered point(s).
        </p>
      </template>
    </div>

    <!-- Import error (also used when "Replace File" fails) -->
    <div
      v-if="importError"
      class="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
      role="alert"
    >
      <BaseIcon name="info-circle" :size="20" class="shrink-0" />
      <div>
        <p class="font-medium">Could not import the file</p>
        <p>{{ importError }}</p>
        <p class="mt-1 text-xs text-gray-500">Check a sample file below for the expected format.</p>
      </div>
    </div>

    <p v-if="errors.polygons" class="text-sm text-destructive" role="alert">
      {{ errors.polygons }}
    </p>

    <!-- Secondary actions: sample download & switch between import / manual entry -->
    <div class="flex flex-wrap items-center justify-between gap-2 text-sm">
      <details v-if="inputMode !== 'manual'" ref="sampleMenu" class="relative">
        <summary
          id="btn-download-polygon-sample"
          class="flex w-fit cursor-pointer list-none items-center gap-1 text-gray-500 hover:text-primary"
        >
          <BaseIcon name="download" :size="18" />
          Not sure about the format? Download a sample
        </summary>
        <ul
          class="absolute left-0 z-10 mt-1 min-w-44 rounded-md border border-gray-200 bg-white py-1 shadow-md"
        >
          <li v-for="sample in sampleFiles" :key="sample.fileName">
            <a
              :href="sampleBaseUrl + sample.fileName"
              :download="sample.fileName"
              class="block px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
              @click="closeSampleMenu"
            >
              {{ sample.label }}
            </a>
          </li>
        </ul>
      </details>

      <!-- Hidden after a successful import; edit the table directly instead -->
      <button
        v-if="inputMode === 'import'"
        id="btn-manual-polygon"
        type="button"
        class="ml-auto cursor-pointer font-medium text-primary hover:underline"
        @click="changeInputMode('manual')"
      >
        Or enter coordinates manually →
      </button>
      <button
        v-else-if="inputMode === 'manual'"
        id="btn-import-mode-polygon"
        type="button"
        class="ml-auto cursor-pointer font-medium text-primary hover:underline"
        @click="changeInputMode('import')"
      >
        ← Import from a file instead
      </button>
    </div>

    <!-- Imported / manual: summary, map preview and coordinate table -->
    <template v-if="inputMode !== 'import' && form.polygons.length > 0">
      <div
        class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
      >
        <div class="flex items-center gap-2 text-sm">
          <BaseIcon name="check" class="text-green-600" :size="20" />
          <span class="font-medium text-gray-900">{{ filledPointCount }} points</span>
          <span v-if="sourceFileName" class="text-gray-500">from {{ sourceFileName }}</span>
        </div>
        <div class="flex items-center gap-2">
          <BaseButton
            v-if="inputMode === 'imported'"
            :label="isImporting ? 'Importing...' : 'Replace File'"
            icon="folder"
            color="outline-primary"
            size="sm"
            :attributes="{ id: 'btn-replace-polygon', disabled: isImporting }"
            @click.prevent="openFileDialog"
          />
          <BaseButton
            label="Clear All"
            icon="delete"
            color="outline-danger"
            size="sm"
            :attributes="{ id: 'btn-clear-polygon' }"
            @click.prevent="clearAll"
          />
        </div>
      </div>

      <BasinPolygonPreviewMap :polygons="form.polygons" />

      <div class="polygon-list">
        <div class="polygon-list-header">
          <span>#</span>
          <span>Latitude</span>
          <span>Longitude</span>
          <span></span>
        </div>
        <div v-for="row in pageRows" :key="row.index" class="polygon-list-item">
          <span class="text-xs text-gray-400">{{ row.index + 1 }}</span>
          <BaseInput
            :model-value="String(row.coord.latitude)"
            type="number"
            size="md"
            :class-name="`w-full ${errors[`polygons.${row.index}.latitude`] ? 'invalid' : ''}`"
            :attributes="{
              id: `polygon-lat-${row.index}`,
              placeholder: 'e.g. -6.2088',
              step: 'any',
              'aria-label': `Latitude of point ${row.index + 1}`,
            }"
            @update:model-value="updatePolygon(row.index, 'latitude', $event)"
          />
          <BaseInput
            :model-value="String(row.coord.longitude)"
            type="number"
            size="md"
            :class-name="`w-full ${errors[`polygons.${row.index}.longitude`] ? 'invalid' : ''}`"
            :attributes="{
              id: `polygon-long-${row.index}`,
              placeholder: 'e.g. 106.8456',
              step: 'any',
              'aria-label': `Longitude of point ${row.index + 1}`,
            }"
            @update:model-value="updatePolygon(row.index, 'longitude', $event)"
          />
          <BaseButton
            icon="delete"
            color="outline-danger"
            size="sm"
            :attributes="{ title: `Remove point ${row.index + 1}` }"
            @click.prevent="removePolygon(row.index)"
          />
          <p
            v-if="pointError(row.index)"
            class="col-span-2 col-start-2 text-[11px] leading-tight text-destructive"
          >
            {{ pointError(row.index) }}
          </p>
        </div>
      </div>

      <p v-if="filledPointCount < 3 && !errors.polygons" class="text-sm text-warning">
        A polygon needs at least 3 points.
      </p>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <BaseButton
          v-if="inputMode === 'manual'"
          label="Add Point"
          icon="plus"
          color="accent"
          size="sm"
          :attributes="{ id: 'btn-add-polygon' }"
          @click.prevent="addPolygon"
        />
        <div v-if="totalPages > 1" class="ml-auto flex items-center gap-3">
          <span class="text-xs text-gray-500">
            {{ pageStartIndex + 1 }}–{{ pageStartIndex + pageRows.length }} of
            {{ form.polygons.length }}
          </span>
          <Pagination
            :current-page="currentPage"
            :total-pages="totalPages"
            @page-change="goToPage"
          />
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
/* Hide the default <details> arrow in Safari */
summary::-webkit-details-marker {
  display: none;
}
</style>
