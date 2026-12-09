import type { IconName } from '@/core/icons'

export type color =
  | 'primary'
  | 'secondary'
  | 'danger'
  | 'warning'
  | 'info'
  | 'success'
  | 'accent'
  | 'muted'
  | 'outline-primary'
  | 'outline-secondary'
  | 'outline-danger'
  | 'outline-warning'
  | 'outline-info'
  | 'outline-success'

export type variant =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'queue'
  | 'validation'
  | 'review'
  | 'draft'
  | 'archived'
  | 'category-1'
  | 'category-2'
  | 'category-3'
  | 'category-4'
  | 'category-5'
  | 'category-6'
  | 'category-7'

export interface ButtonGroupItem {
  label: string
  color: color | null
  size: 'sm' | 'md' | 'lg' | null
  icon: IconName
  iconPosition: 'start' | 'end' | null
  type: 'button' | 'reset' | 'submit'
  asLink: boolean
  to: string
  className?: string
  disabled?: boolean
  title?: string
}

export interface TableHeader {
  text: string
  key: string
  width?: string
  headerClass?: string
  class?: string
}

export interface SummaryWidgetCardItem {
  title: string
  variant: 'primary' | 'secondary' | 'accent' | 'info' | 'success' | 'warning' | 'danger'
  class?: string
  icon?: IconName
  value: number | string
}
