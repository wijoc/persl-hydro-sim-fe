import { validateValue, validators } from '@/core/utils/validators'
import {
  REPORT_FORMATS,
  REPORT_FORMATS_REQUIRING_MAP_IMAGE,
  REPORT_MAP_IMAGE_MAX_BYTES,
  REPORT_SECTIONS,
} from '@/modules/report/types/constants'
import type { ReportConfiguration } from '@/modules/report/types/report'

/** Fields the report form validates */
export interface ReportForm extends ReportConfiguration {
  projectId: string
  mapImage: Blob | null
}

/** One message per field,
 * map by the field name. */
export type ReportFormErrors = Partial<Record<keyof ReportForm, string>>

/** Image types the API accepts for the map */
const MAP_IMAGE_TYPES = ['image/png', 'image/jpeg']

/** PNG or JPEG file, at most 5 MB. Returns the error message or null */
export const validateMapImage = (mapImage: Blob): string | null => {
  if (!MAP_IMAGE_TYPES.includes(mapImage.type)) {
    return 'Map image must be a PNG or JPEG'
  }

  if (mapImage.size > REPORT_MAP_IMAGE_MAX_BYTES) {
    const maxMegabytes = REPORT_MAP_IMAGE_MAX_BYTES / 1024 / 1024
    return `Map image must be ${maxMegabytes} MB or smaller`
  }

  return null
}

/** Project, sections, format and map image.*/
export const validateReportForm = (form: ReportForm): ReportFormErrors => {
  const errors: ReportFormErrors = {}

  const projectError = validateValue(form.projectId, [validators.required('Project is required')])
  if (projectError) {
    errors.projectId = projectError
  }

  const hasSection = REPORT_SECTIONS.some((section) => form.sections[section.key])
  if (!hasSection) {
    errors.sections = 'Choose at least one section'
  }

  const isKnownFormat = REPORT_FORMATS.some((format) => format.value === form.format)
  if (!isKnownFormat) {
    errors.format = 'Choose a report format'
  }

  if (form.mapImage) {
    const mapImageError = validateMapImage(form.mapImage)
    if (mapImageError) {
      errors.mapImage = mapImageError
    }
  } else if (REPORT_FORMATS_REQUIRING_MAP_IMAGE.includes(form.format)) {
    errors.mapImage = 'Map image is required for PDF reports'
  }

  return errors
}
