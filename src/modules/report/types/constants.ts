import type { ReportFormat, ReportFormatOption, ReportSectionOption } from './report'

/** Report sections */
export const REPORT_SECTIONS: ReportSectionOption[] = [
  {
    key: 'summary',
    label: 'Summary',
    description: 'Executive summary and key metrics',
  },
  {
    key: 'parameter',
    label: 'Parameter',
    description: 'Simulation parameters and configuration',
  },
  {
    key: 'projectStructure',
    label: 'Project Structure',
    description: 'Basin, dataset and method used by the project',
  },
  {
    key: 'dischargeChart',
    label: 'Discharge Chart',
    description: 'Main discharge time series chart',
  },
  {
    key: 'dependableFlowChart',
    label: 'Dependable Flow Chart',
    description: 'Flow duration and dependable flow curve',
  },
  {
    key: 'regressionMetric',
    label: 'Regression Metric',
    description: 'Calibration and validation metrics (NSE, R², RMSE, PBIAS)',
  },
  {
    key: 'periodicFlowBreakdownTable',
    label: 'Periodic Flow Breakdown',
    description: 'Flow summary table per period',
  },
  {
    key: 'gisMap',
    label: 'GIS Map',
    description: 'GIS map and spatial analysis',
  },
  {
    key: 'rawTimeseriesData',
    label: 'Raw Timeseries Data',
    description: 'Raw simulation time series data',
  },
]

export const REPORT_FORMATS: ReportFormatOption[] = [
  {
    value: 'pdf',
    label: 'PDF',
    description: 'Portable Document Format',
  },
  {
    value: 'csv',
    label: 'CSV',
    description: 'Comma-Separated Values',
  },
  {
    value: 'xlsx',
    label: 'XLSX',
    description: 'Microsoft Excel Workbook',
  },
  {
    value: 'json',
    label: 'JSON',
    description: 'JavaScript Object Notation',
  },
]

export const REPORT_MAP_IMAGE_MAX_BYTES = 5 * 1024 * 1024

export const REPORT_FORMATS_REQUIRING_MAP_IMAGE: ReportFormat[] = ['pdf']
