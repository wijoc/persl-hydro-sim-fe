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
  width?: string
  headerClass?: string
  class?: string
}

export interface SummaryWidgetCardItem {
  title: string
  variant: 'primary' | 'secondary' | 'accent' | 'info' | 'warning' | 'danger'
  class?: string
  icon?: string
  value: number | string
}
