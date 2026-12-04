// Basin API Endpoints
const API_VERSION = '/v1'

export const AUTH_ENDPOINTS = {
  LOGIN: `${API_VERSION}/auth/login`,
  REFRESH: `${API_VERSION}/auth/refresh`,
  LOGOUT: `${API_VERSION}/auth/logout`,
  SWITCH_ORGANIZATION: `${API_VERSION}/auth/switch-organization`,
  ME: `${API_VERSION}/auth/me`,
  ME_PICTURE: `${API_VERSION}/auth/me/picture`,
  CHANGE_PASSWORD: `${API_VERSION}/auth/change-password`,
  FORGOT_PASSWORD: `${API_VERSION}/auth/forgot-password`,
  RESET_PASSWORD: `${API_VERSION}/auth/reset-password`,
}

export const BASIN_ENDPOINTS = {
  LIST: `${API_VERSION}/basins`,
  DETAIL: (id: string | number) => `${API_VERSION}/basins/${id}`,
  CREATE: `${API_VERSION}/basins`,
  UPDATE: (id: string | number) => `${API_VERSION}/basins/${id}`,
  DELETE: (id: string | number) => `${API_VERSION}/basins/${id}`,
  SUMMARY: `${API_VERSION}/basins/summary`,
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
  SIMULATE: (id: string | number) => `${API_VERSION}/projects/${id}/simulate`,
  SUMMARY: `${API_VERSION}/projects/summary`,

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
  SUMMARY: `${API_VERSION}/datasets/summary`,
  DUPLICATE: (id: string | number) => `${API_VERSION}/datasets/${id}/duplicate`,
  VALIDATE: (id: string | number) => `${API_VERSION}/datasets/${id}/validate`, // Validate dataset
  NORMALIZE: (id: string | number) => `${API_VERSION}/datasets/${id}/normalize`, // Normalize dataset for normalizating process
  INPUT_TIMESERIES: (id: string | number) => `${API_VERSION}/datasets/${id}/input-timeseries`,
  UPLOAD_TIMESERIES: (id: string | number) => `${API_VERSION}/datasets/${id}/upload-timeseries`,
  DELETE_TIMESERIES: (id: string | number, timeseriesId: string | number) =>
    `${API_VERSION}/datasets/${id}/timeseries/${timeseriesId}`,
}

export const SIMULATION_ENDPOINTS = {
  DETAIL: (id: string | number) => `${API_VERSION}/simulations/${id}`,
  RESULT: (id: string | number) => `${API_VERSION}/simulations/${id}/result`,
  COMPARE: `${API_VERSION}/simulations/compare`,
}

export const SETTING_ENDPOINTS = {
  /** Soil Type Endpoints */
  SOIL_TYPE_LIST: `${API_VERSION}/soil-types`,
  SOIL_TYPE_CREATE: `${API_VERSION}/soil-types`,
  SOIL_TYPE_UPDATE: (id: string) => `${API_VERSION}/soil-types/${id}`,
  SOIL_TYPE_DELETE: (id: string) => `${API_VERSION}/soil-types/${id}`,

  /** Land Usage Endpoints */
  LAND_USAGE_LIST: `${API_VERSION}/land-usages`,
  LAND_USAGE_CREATE: `${API_VERSION}/land-usages`,
  LAND_USAGE_UPDATE: (id: string) => `${API_VERSION}/land-usages/${id}`,
  LAND_USAGE_DELETE: (id: string) => `${API_VERSION}/land-usages/${id}`,

  /** Infiltration Coefficient Matrix Endpoints */
  INFILTRATION_COEFFICIENT_MATRIX_LIST: `${API_VERSION}/settings/infiltration-coefficients`,
  // PUT replaces the whole matrix : pairs missing from the request are deleted
  INFILTRATION_COEFFICIENT_MATRIX_UPDATE: `${API_VERSION}/settings/infiltration-coefficients`,

  /** Default Parameters Endpoints */
  DEFAULT_PARAMETERS_LIST: `${API_VERSION}/settings`,
  DEFAULT_PARAMETERS_UPDATE: `${API_VERSION}/settings`,
}

export const REPORT_ENDPOINTS = {
  GENERATE: () => `${API_VERSION}/reports`,
  OVERVIEW: () => `${API_VERSION}/reports`,
  DOWNLOAD: (id: string) => `${API_VERSION}/reports/${id}/download`,
}

/**
 * Organization-scoped user and role endpoints act on the active organization.
 * A superadmin can pass `organizationUid` as query param to act on another one.
 */
export const USER_ENDPOINTS = {
  LIST: `${API_VERSION}/users/`,
  CREATE: `${API_VERSION}/users/`,
  CHANGE_ROLE: (id: string) => `${API_VERSION}/users/${id}/role`,
  REMOVE_MEMBERSHIP: (id: string) => `${API_VERSION}/users/${id}/membership`,

  /** Superadmin only */
  UPDATE_PROFILE: (id: string) => `${API_VERSION}/users/${id}`,
  DELETE_ACCOUNT: (id: string) => `${API_VERSION}/users/${id}`,
  ASSIGN_ORGANIZATION: (id: string) => `${API_VERSION}/users/${id}/organizations`,
}

export const ROLE_ENDPOINTS = {
  PERMISSION_LIST: `${API_VERSION}/permissions`,
  LIST: `${API_VERSION}/roles`,
  CREATE: `${API_VERSION}/roles`,
  UPDATE: (id: string) => `${API_VERSION}/roles/${id}`,
  DELETE: (id: string) => `${API_VERSION}/roles/${id}`,
}

/** Superadmin only */
export const ORGANIZATION_ENDPOINTS = {
  LIST: `${API_VERSION}/organizations/`,
  DETAIL: (id: string) => `${API_VERSION}/organizations/${id}`,
  CREATE: `${API_VERSION}/organizations/`,
  UPDATE: (id: string) => `${API_VERSION}/organizations/${id}`,
  DELETE: (id: string) => `${API_VERSION}/organizations/${id}`,
}
