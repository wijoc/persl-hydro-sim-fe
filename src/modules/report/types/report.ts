export type ReportSectionKey =
  | 'summary'
  | 'parameter'
  | 'projectStructure'
  | 'dischargeChart'
  | 'dependableFlowChart'
  | 'regressionMetric'
  | 'periodicFlowBreakdownTable'
  | 'gisMap'
  | 'rawTimeseriesData'

export type ReportFormat = 'pdf' | 'csv' | 'xlsx' | 'json'

export interface ReportSectionOption {
  key: ReportSectionKey
  label: string
  description: string
}

export interface ReportFormatOption {
  value: ReportFormat
  label: string
  description: string
}

export interface ReportConfiguration {
  reportName: string
  sections: Record<ReportSectionKey, boolean>
  format: ReportFormat
}
