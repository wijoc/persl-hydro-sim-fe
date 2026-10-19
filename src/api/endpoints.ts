// Basin API Endpoints
const API_VERSION = '/v1'

export const BASIN_ENDPOINTS = {
  LIST: `${API_VERSION}/basins`,
  DETAIL: (id: string | number) => `${API_VERSION}/basins/${id}`,
  CREATE: `${API_VERSION}/basins`,
  UPDATE: (id: string | number) => `${API_VERSION}/basins/${id}`,
  DELETE: (id: string | number) => `${API_VERSION}/basins/${id}`,
}

export const PROJECT_ENDPOINTS = {
  /** Project Endpoints */
  LIST: `${API_VERSION}/projects`,
  DETAIL: (id: string | number) => `${API_VERSION}/projects/${id}`,
  CREATE: `${API_VERSION}/projects`,
  UPDATE: (id: string | number) => `${API_VERSION}/projects/${id}`,
  DELETE: (id: string | number) => `${API_VERSION}/projects/${id}`,
  DETAIL_STRUCTURED: (id: string | number) => `${API_VERSION}/projects/${id}/structured`,
  DETAIL_METRICS: (id: string | number) => `${API_VERSION}/projects/${id}/metrics`,
  DETAIL_SIMULATION: (id: string | number) => `${API_VERSION}/projects/${id}/simulation`,

  /** Calibration Endpoints */
  CALIBRATION_CREATE: (projectId: string | number) =>
    `${API_VERSION}/projects/${projectId}/calibrations`,
  CALIBRATION_LIST: (projectId: string | number) =>
    `${API_VERSION}/projects/${projectId}/calibrations`,
  CALIBRATION_SIMULATION: (projectId: string | number, calibrationId: string | number) =>
    `${API_VERSION}/projects/${projectId}/calibrations/${calibrationId}/simulation`,
}

export const SOIL_TYPE_ENDPOINTS = {
  LIST: `${API_VERSION}/soil-types`,
}

export const LAND_USAGE_ENDPOINTS = {
  LIST: `${API_VERSION}/land-usages`,
}

export const DATASET_ENDPOINTS = {
  LIST: `${API_VERSION}/datasets`,
  DETAIL: (id: string | number) => `${API_VERSION}/datasets/${id}`,
  CREATE: `${API_VERSION}/datasets`,
  UPDATE: (id: string | number) => `${API_VERSION}/datasets/${id}`,
  DELETE: (id: string | number) => `${API_VERSION}/datasets/${id}`,
}

export const SIMULATION_ENDPOINTS = {
  DETAIL: (id: string | number) => `${API_VERSION}/simulations/${id}`,
  RESULT: (id: string | number) => `${API_VERSION}/simulations/${id}/result`,
  COMPARE: `${API_VERSION}/simulations/compare`,
}
