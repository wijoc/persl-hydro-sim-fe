export interface ChartSeries {
  key: string
  label: string
  data: (number | null)[]
  /** Hex color, e.g. '#009689' */
  color: string
  /** Fill area under the line with a vertical gradient of `color` */
  fill?: boolean
  /** `true` uses the default dash pattern, or pass a custom one */
  dashed?: boolean | number[]
  borderWidth?: number
  pointRadius?: number
}
