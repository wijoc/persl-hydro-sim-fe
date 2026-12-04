import type { SelectOption } from '@/core/types/api_common'
import type { variant } from '@/core/types/type_common'
import type { BasinStatus, BasinParameters } from '@/modules/basin/types/basin'

export interface BasinViewProps {
  title: string
  description?: string
}

// export type { ButtonGroupItem, TableHeader, SummaryWidgetCardItem } from '@/core/types/constant'

export const BASIN_STATUS_OPTIONS: SelectOption<BasinStatus>[] = [
  {
    value: 'active',
    label: 'Active',
  },
  {
    value: 'inactive',
    label: 'Inactive',
  },
  {
    value: 'draft',
    label: 'Draft',
  },
]

/** Badge colour for a basin status */
export const getBasinStatusVariant = (status: string): variant => {
  const statusMap: Record<string, variant> = {
    active: 'success',
    inactive: 'danger',
    draft: 'secondary',
  }
  return statusMap[status] || 'secondary'
}

/** Sections of the basin detail "Default Hydrology Parameters" card.
 * Labels, units and descriptions come from PROJECT_PARAMETER_FIELDS */
export const BASIN_PARAMETER_SECTIONS: { title: string; keys: (keyof BasinParameters)[] }[] = [
  {
    title: 'Water Balance',
    keys: [
      'soilMoistureCapacity',
      'infiltrationCoefficient',
      'runoffCoefficient',
      'baseflowFactor',
    ],
  },
  {
    title: 'Evapotranspiration',
    keys: [
      'exposedSurfaceFactor',
      'soilHeatFluxDensity',
      'shortcutConstant',
      'correctionFactor',
      'aerodynamicRoughnessMultiplier',
      'staticBuoyancyConstant',
      'windSensitivityScalingFactor',
      'angstromRegressionConstant',
      'albedo',
    ],
  },
]
