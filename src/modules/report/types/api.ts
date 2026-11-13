import type { SuccessResponse } from '@/core/types/api_common'
import { api as apiConfig } from '@/api/config'
import { REPORT_ENDPOINTS } from '@/api/endpoints'
import type { ReportFormat, ReportSectionKey } from '@/modules/report/types/report'

export interface ReportGenerateRequest {
  projectId: string
  /** null lets the backend name the report */
  reportName: string | null
  /** Checked sections, in report order */
  sections: ReportSectionKey[]
  format: ReportFormat
  /** Rendered basin map (PNG or JPEG file), null when there is none */
  mapImage: Blob | null
}

export interface ReportGenerateResponse {
  uid: string
  projectUid: string
  simulationUid: string
  name: string
  format: ReportFormat
  sections: ReportSectionKey[]
  fileSize: number
  createdAt: string
  expiresAt: string
}

export interface ReportOverviewRequest {
  projectId: string
}

export interface ReportOverview {
  uid: string
  projectUid: string
  simulationUid: string
  name: string
  format: string
  sections: string
  fileSize: string
}

export interface ReportOverviewResponse {
  reports: ReportOverview[]
}

export interface ReportDownloadRequest {
  reportId: string
}

/** Request Timeout (2 minutes) */
const REPORT_TIMEOUT_MS = 2 * 60 * 1000

export const fetchGenerateReport = async (
  request: ReportGenerateRequest,
): Promise<SuccessResponse<ReportGenerateResponse>> => {
  const formData = new FormData()
  formData.append('projectId', request.projectId)
  formData.append('format', request.format)

  request.sections.forEach((section, index) => {
    formData.append(`sections[${index}]`, section)
  })

  if (request.reportName) {
    formData.append('reportName', request.reportName)
  }

  if (request.mapImage) {
    const extension = request.mapImage.type === 'image/png' ? 'png' : 'jpg'
    formData.append('mapImage', request.mapImage, `map.${extension}`)
  }

  const response = await apiConfig.post<SuccessResponse<ReportGenerateResponse>>(
    REPORT_ENDPOINTS.GENERATE(),
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: REPORT_TIMEOUT_MS,
    },
  )

  return response.data
}

export const fetchReportOverview = async (
  request: ReportOverviewRequest,
): Promise<ReportOverview[]> => {
  const response = await apiConfig.get<SuccessResponse<ReportOverview[] | ReportOverviewResponse>>(
    REPORT_ENDPOINTS.OVERVIEW(),
    {
      params: { projectId: request.projectId },
    },
  )

  const responseData = response.data?.data
  if (Array.isArray(responseData)) return responseData
  return responseData?.reports || []
}

export const fetchDownloadReport = async (request: ReportDownloadRequest): Promise<Blob> => {
  const response = await apiConfig.get<Blob>(REPORT_ENDPOINTS.DOWNLOAD(request.reportId), {
    responseType: 'blob',
    timeout: REPORT_TIMEOUT_MS,
  })

  return response.data
}
