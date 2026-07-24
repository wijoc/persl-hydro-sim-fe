import type { ProjectStatus, ProjectOverview } from '@/modules/project/types/project'
import type { MetaResponse, SuccessResponse } from '@/core/types/api_common'
import { PROJECT_ENDPOINTS } from '@/api/endpoints'
import { api as apiConfig } from '@/api/config'
import type { OutputResolution } from '@/core/types/type_common'
import { mapToProjectOverview } from '@/modules/project/types/mapper'

export interface ProjectOverviewRequest {
  page: number
  limit: number
  search?: string
  order?: 'asc' | 'desc' | 'ASC' | 'DESC'
  orderBy?: string
  status?: ProjectStatus
  basin?: string
  view?: 'overview' | 'option'
  methods?: string[]
}

export interface ProjectOverviewResponse {
  uid: string
  name: string
  basin: {
    uid: string
    name: string
  }
  methods: string[]
  resolution: OutputResolution
  status: ProjectStatus
  lastSimulationRun: string
}

export const fetchProjects = async (
  request: ProjectOverviewRequest = {
    page: 1,
    limit: 10,
  },
): Promise<[ProjectOverview[], MetaResponse | undefined]> => {
  const rawParams: Record<string, any> = {
    page: request.page,
    limit: request.limit,
    search: request.search,
    status: request.status,
    basin: request.basin,
    order: request.order,
    orderBy: request.orderBy,
    view: request.view,
  }

  const params = Object.fromEntries(
    Object.entries(rawParams).filter(
      ([_, value]) => value !== undefined && value !== null && value !== '',
    ),
  )

  const response = await apiConfig.get<SuccessResponse<ProjectOverviewResponse[]>>(
    PROJECT_ENDPOINTS.LIST,
    {
      params,
    },
  )

  const responseData = response.data?.data || (Array.isArray(response.data) ? response.data : [])
  const meta = response.data?.meta || undefined

  return [mapToProjectOverview(responseData), meta]
}
