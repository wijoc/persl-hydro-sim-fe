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
  LIST: `${API_VERSION}/projects`,
  DETAIL: (id: string | number) => `${API_VERSION}/projects/${id}`,
  CREATE: `${API_VERSION}/projects`,
  UPDATE: (id: string | number) => `${API_VERSION}/projects/${id}`,
  DELETE: (id: string | number) => `${API_VERSION}/projects/${id}`,
}
