// Basin API Endpoints
const API_VERSION = '/v1'

export const BASIN_ENDPOINTS = {
  LIST: `${API_VERSION}/basins`,
  DETAIL: (id: string | number) => `${API_VERSION}/basins/${id}`,
  CREATE: `${API_VERSION}/basins`,
  UPDATE: (id: string | number) => `${API_VERSION}/basins/${id}`,
  DELETE: (id: string | number) => `${API_VERSION}/basins/${id}`,
}
