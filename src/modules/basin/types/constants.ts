import type { SelectOption } from '@/core/types/api_common'
import type { BasinStatus } from '@/modules/basin/types/basin'

export interface BasinViewProps {
  title: string
  description?: string
}

export interface ButtonGroupItem {
  label: string
  color: string
  size: string
  icon: string
  iconPosition: string
  type: string
  asLink: boolean
  to: string
}

export interface TableHeader {
  text: string
  key: string
}

export interface SummaryWidgetCardItem {
  title: string
  variant: 'primary' | 'secondary' | 'accent' | 'info' | 'warning' | 'danger'
  class?: string
  icon?: string
  value: number | string
}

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
