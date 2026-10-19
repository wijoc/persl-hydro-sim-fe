import type { SuccessResponse } from '@/core/types/api_common'

import { SIMULATION_ENDPOINTS } from '@/api/endpoints'
import { api as apiConfig } from '@/api/config'
import type { ProjectDetailSimulationResponse } from '@/modules/project/types/api'

export type SimulationCompareMethod =
  | 'betweensimulations'
  | 'betweenmethod'
  | 'betweenprojects'
  | 'betweenprojectcalibration'

/**
 * Required fields depend on comparisonMethod:
 *  - empty / betweensimulations : simulationUids
 *  - betweenmethod              : projectUid
 *  - betweenprojects            : projectUids
 *  - betweenprojectcalibration  : projectUid, calibrationUid
 */
export type SimulationCompareRequest =
  | {
      comparisonMethod?: '' | 'betweensimulations'
      simulationUids: string[]
    }
  | {
      comparisonMethod: 'betweenmethod'
      projectUid: string
    }
  | {
      comparisonMethod: 'betweenprojects'
      projectUids: string[]
    }
  | {
      comparisonMethod: 'betweenprojectcalibration'
      projectUid: string
      calibrationUid: string
    }

/** One entry per compared simulation, same shape as a project's simulation detail */
export type SimulationCompareResponse = ProjectDetailSimulationResponse[]

/** API Fetch */
export const fetchSimulationCompare = async (
  request: SimulationCompareRequest,
): Promise<SimulationCompareResponse> => {
  const rawParams: Record<string, any> = {
    comparisonMethod: request.comparisonMethod,
    simulationUids: 'simulationUids' in request ? request.simulationUids.join(',') : undefined,
    projectUids: 'projectUids' in request ? request.projectUids.join(',') : undefined,
    projectUid: 'projectUid' in request ? request.projectUid : undefined,
    calibration_uid: 'calibrationUid' in request ? request.calibrationUid : undefined,
  }

  const params = Object.fromEntries(
    Object.entries(rawParams).filter(
      ([_, value]) => value !== undefined && value !== null && value !== '',
    ),
  )

  const response = await apiConfig.get<SuccessResponse<SimulationCompareResponse>>(
    SIMULATION_ENDPOINTS.COMPARE,
    { params },
  )

  return response.data?.data ?? []
}
