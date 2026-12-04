import {
  validateForm,
  validateValue,
  validators,
  type ValidationRule,
} from '@/core/utils/validators'
import type { Methods } from '@/core/types/constant'
import type { ProjectParameters } from '@/modules/project/types/project'
import {
  PROJECT_PARAMETER_FIELDS,
  PROJECT_PARAMETER_GROUPS,
  type ProjectParameterField,
} from '@/modules/project/types/constants'

/** One message per field, keyed by the field name. Empty object when valid */
export type ProjectFormErrors = Record<string, string>

export const projectNameRules: ValidationRule[] = [validators.required('Project name is required')]

/** Fields Create Project step 1 */
export interface ProjectGeneralForm {
  name: string
  isScenario: boolean
  basinId?: string
  parentProjectId?: string
}

/** Name, parent project, or basin for */
export const validateProjectGeneral = (form: ProjectGeneralForm): ProjectFormErrors => {
  const errors: ProjectFormErrors = {}

  const nameError = validateValue(form.name, projectNameRules)
  if (nameError) {
    errors.name = nameError
  }

  if (form.isScenario) {
    const parentError = validateValue(form.parentProjectId, [
      validators.required('Parent project is required'),
    ])
    if (parentError) {
      errors.parentProjectId = parentError
    }
  } else {
    const basinError = validateValue(form.basinId, [validators.required('Basin is required')])
    if (basinError) {
      errors.basinId = basinError
    }
  }

  return errors
}

/** Rules of one parameter, built from its limits in PROJECT_PARAMETER_FIELDS
 * so the limits are only written once */
const getParameterRules = (field: ProjectParameterField): ValidationRule[] => {
  const rules: ValidationRule[] = [
    validators.required(`${field.label} is required`),
    validators.numeric(),
  ]

  if (field.min !== undefined && field.max !== undefined) {
    rules.push(validators.between(field.min, field.max))
  } else if (field.min !== undefined && field.minExclusive) {
    rules.push(validators.greaterThan(field.min))
  } else if (field.min !== undefined) {
    rules.push(validators.min(field.min))
  } else if (field.max !== undefined) {
    rules.push(validators.max(field.max))
  }

  rules.push(validators.maxDecimals(field.decimals ?? 4))
  return rules
}

/** Parameters the form show : catchment ones always, method ones only when that method is used */
export const getVisibleParameterFields = (methods: Methods[]): ProjectParameterField[] => {
  const visibleGroups = PROJECT_PARAMETER_GROUPS.filter(
    (group) => group.method === null || methods.includes(group.method),
  ).map((group) => group.key)

  return PROJECT_PARAMETER_FIELDS.filter((field) => visibleGroups.includes(field.group))
}

/** Parameters of Create Project, Edit Project and Calibration.
 * Only the fields shown for the selected methods are checked */
export const validateProjectParameters = (
  parameters: ProjectParameters,
  methods: Methods[],
): ProjectFormErrors => {
  const schema: Partial<Record<keyof ProjectParameters, ValidationRule[]>> = {}
  for (const field of getVisibleParameterFields(methods)) {
    schema[field.key] = getParameterRules(field)
  }

  const { errors } = validateForm(parameters, schema)
  const result: ProjectFormErrors = {}
  for (const [key, message] of Object.entries(errors)) {
    if (message) {
      result[key] = message
    }
  }

  /** initial soil moisture cannot > soil moisture capacity */
  if (
    schema.initialSoilMoisture &&
    !result.initialSoilMoisture &&
    Number(parameters.initialSoilMoisture) > Number(parameters.soilMoistureCapacity)
  ) {
    result.initialSoilMoisture = 'Cannot be more than Soil Moisture Capacity'
  }

  return result
}

/** Labels of the fields that aren't parameters, used in error messages */
const FIELD_LABELS: Record<string, string> = {
  name: 'Project Name',
  basinId: 'Basin',
  parentProjectId: 'Parent Project',
  cParameter: 'cParameter',
  datasetId: 'Dataset',
}

/** Order of the fields on the page, so the first invalid one is the highest on screen */
const FIELD_ORDER: string[] = [
  'name',
  'basinId',
  'parentProjectId',
  ...PROJECT_PARAMETER_FIELDS.map((field) => field.key),
  'cParameter',
  'datasetId',
]

const getFieldLabel = (key: string): string => {
  const parameterField = PROJECT_PARAMETER_FIELDS.find((field) => field.key === key)
  return parameterField?.label || FIELD_LABELS[key] || key
}

/** Element id of a field, so an error can scroll to it. Put it on the input, or on the
 * wrapper of a custom select */
export const getFieldElementId = (key: string): string => `project-field-${key}`

/** Keys that have an error, in the order they appear on the page */
export const getInvalidFieldKeys = (errors: ProjectFormErrors): string[] => {
  const getPosition = (key: string) => {
    const position = FIELD_ORDER.indexOf(key)
    return position === -1 ? FIELD_ORDER.length : position
  }
  return Object.keys(errors)
    .filter((key) => errors[key])
    .sort((a, b) => getPosition(a) - getPosition(b))
}

/** Get invalid message */
export const getInvalidFieldsMessage = (errors: ProjectFormErrors): string => {
  const labels = getInvalidFieldKeys(errors).map(getFieldLabel)
  if (labels.length === 1) return `${labels[0]} is invalid`
  return `${labels.length} fields are invalid: ${labels.join(', ')}`
}

/** Bring the first invalid field into view and put the cursor in it */
export const scrollToFirstInvalidField = (errors: ProjectFormErrors) => {
  const firstKey = getInvalidFieldKeys(errors)[0]
  if (!firstKey) return

  const element = document.getElementById(getFieldElementId(firstKey))
  element?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  element?.focus({ preventScroll: true })
}
