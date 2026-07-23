import type { SelectOption } from '@/core/types/api_common'
import type { BasinStatus } from '@/modules/basin/types/basin'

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
