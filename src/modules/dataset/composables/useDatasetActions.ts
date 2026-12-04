import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { isAxiosError } from 'axios'
import Swal from 'sweetalert2'

import { useToast } from '@/core/composables/useToast'
import type { DatasetStatus } from '@/modules/dataset/types/dataset'
import {
  fetchDuplicateDataset,
  fetchNormalizeDataset,
  fetchValidateDataset,
} from '@/modules/dataset/types/api'

type DatasetAction = '' | 'duplicate' | 'validate' | 'normalize'

interface DatasetRef {
  uid: string
  name: string
}

/** Reloads the page's data and returns the dataset's new status (undefined if not found).
 * The action endpoints don't return the status, so the toast is chosen from the reloaded one */
type ReloadDataset = () => Promise<DatasetStatus | undefined>

/**
 * Dataset actions shared by the overview table and the detail page :
 * - duplicate : any status, opens the copy
 * - validate  : draft / invalid. Ends valid, invalid, or queued for normalization
 *               when the normalization mode is automatic
 * - normalize : valid. Starts the background normalization; the dataset is locked from then on
 */
export const useDatasetActions = () => {
  const router = useRouter()
  const { addToast } = useToast()

  /** One action at a time; the buttons are disabled while one runs */
  const busyAction = ref<DatasetAction>('')

  /** Prefer the backend's own message */
  const getApiErrorMessage = (error: unknown, fallback: string): string => {
    if (isAxiosError(error) && error.response?.data?.message) {
      return error.response.data.message
    }
    return `${fallback} Please try again.`
  }

  const duplicateDataset = async (dataset: { uid: string; name: string }) => {
    const result = await Swal.fire({
      title: 'Duplicate dataset',
      /** Only static markup here : the dataset name is set in didOpen, so it is never parsed as HTML */
      html: `
        <div class="flex flex-col gap-4 text-left">
          <label class="flex flex-col gap-1 text-sm font-medium text-gray-700">
            New dataset name
            <input id="duplicate-dataset-name" type="text" class="form-control w-full" />
          </label>
          <label class="flex items-center gap-2 text-sm text-gray-700">
            <input id="duplicate-dataset-timeseries" type="checkbox" />
            Copy time-series data
          </label>
          <div class="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-700">
            The new dataset is saved as a <strong>Draft</strong>, so you can review and change its
            data before normalizing. If you don't copy the time-series data, it starts empty and
            you can add rows or upload a CSV later.
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Duplicate',
      cancelButtonText: 'Cancel',
      customClass: {
        confirmButton: 'btn btn-primary mx-1',
        cancelButton: 'btn btn-secondary mx-1',
      },
      buttonsStyling: false,
      didOpen: (popup) => {
        const nameInput = popup.querySelector<HTMLInputElement>('#duplicate-dataset-name')
        if (nameInput) {
          nameInput.value = `${dataset.name} (copy)`
          nameInput.focus()
          nameInput.select()
        }
      },
      preConfirm: () => {
        const popup = Swal.getPopup()
        const name = popup?.querySelector<HTMLInputElement>('#duplicate-dataset-name')?.value.trim()
        const includeTimeseries =
          popup?.querySelector<HTMLInputElement>('#duplicate-dataset-timeseries')?.checked ?? false

        if (!name) {
          Swal.showValidationMessage('Name is required')
          return false
        }
        return { name, includeTimeseries }
      },
    })

    if (!result.isConfirmed || !result.value) {
      return
    }

    try {
      busyAction.value = 'duplicate'
      const copy = await fetchDuplicateDataset(dataset.uid, result.value)
      /** The toast container lives in App.vue, so the toast stays visible after navigating */
      addToast(`Dataset "${copy.name}" created from "${dataset.name}".`, 'success')
      router.push(`/datasets/${copy.uid}`)
    } catch (error) {
      console.error('Failed to duplicate dataset:', error)
      addToast(getApiErrorMessage(error, 'Failed to duplicate the dataset.'), 'danger', 5000)
    } finally {
      busyAction.value = ''
    }
  }

  const toastValidationResult = (name: string, status: DatasetStatus | undefined) => {
    if (status === 'valid') {
      addToast(`"${name}" is valid. You can normalize it now.`, 'success', 5000)
    } else if (status === 'invalid') {
      addToast(
        `"${name}" has missing or invalid rows. Fix the rows marked Missing or Invalid, then validate again.`,
        'danger',
        6000,
      )
    } else if (status === 'on-queue-normalization' || status === 'normalizing') {
      addToast(`"${name}" is valid and queued for normalization.`, 'success', 5000)
    } else {
      addToast(`Validation of "${name}" finished.`, 'success')
    }
  }

  const validateDataset = async (dataset: DatasetRef, reload: ReloadDataset) => {
    try {
      busyAction.value = 'validate'
      await fetchValidateDataset(dataset.uid)
      const status = await reload()
      toastValidationResult(dataset.name, status)
    } catch (error) {
      console.error('Failed to validate dataset:', error)
      addToast(getApiErrorMessage(error, 'Failed to validate the dataset.'), 'danger', 5000)
      /** The status may have changed elsewhere (e.g. a 409); show the current one */
      await reload()
    } finally {
      busyAction.value = ''
    }
  }

  const normalizeDataset = async (dataset: DatasetRef, reload: ReloadDataset) => {
    /** Normalizing locks the time-series, so ask first */
    const result = await Swal.fire({
      title: 'Normalize dataset?',
      text: `Once normalization starts, the time-series of "${dataset.name}" can no longer be changed. To change data later, duplicate the dataset.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Start normalization',
      cancelButtonText: 'Cancel',
      customClass: {
        confirmButton: 'btn btn-primary mx-1',
        cancelButton: 'btn btn-secondary mx-1',
      },
      buttonsStyling: false,
    })
    if (!result.isConfirmed) {
      return
    }

    try {
      busyAction.value = 'normalize'
      await fetchNormalizeDataset(dataset.uid)
      addToast(
        `Normalization of "${dataset.name}" started. It runs in the background.`,
        'success',
        5000,
      )
    } catch (error) {
      console.error('Failed to normalize dataset:', error)
      addToast(getApiErrorMessage(error, 'Failed to start normalization.'), 'danger', 5000)
    } finally {
      await reload()
      busyAction.value = ''
    }
  }

  return { busyAction, duplicateDataset, validateDataset, normalizeDataset }
}
