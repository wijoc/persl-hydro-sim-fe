import type { DatasetDetail, DatasetOverview } from '@/modules/dataset/types/dataset'
import type { DatasetDetailResponse, DatasetOverviewResponse } from '@/modules/dataset/types/api'

export const mapToDatasetOverview = (data: DatasetOverviewResponse[] = []): DatasetOverview[] => {
  if (!Array.isArray(data)) return []
  return data.map((item) => ({
    uid: item.uid,
    name: item.name,
    etSource: item.etSource,
    dateRange: {
      start: item.dateRange?.start || '-',
      end: item.dateRange?.end || '-',
    },
    normalizationMode: item.normalizationMode,
    resolution: item.resolution,
    status: item.status,
    basin: item.basin,
    projectCount: item.projectCount ?? 0,
  }))
}

export const mapToDatasetDetail = (data: DatasetDetailResponse): DatasetDetail => {
  return {
    uid: data.uid,
    name: data.name,
    etSource: data.etSource,
    dateRange: {
      start: data.dateRange?.start || '-',
      end: data.dateRange?.end || '-',
      year: data.dateRange?.start && data.dateRange?.end ? `${new Date(data.dateRange.start).getFullYear()} - ${new Date(data.dateRange.end).getFullYear()}` : data.dateRange?.year || '-',
    },
    resolution: data.resolution,
    status: data.status,
    basin: data.basin,
    timeseries: data.timeseries,
    normalized: data.normalized,
  }
}
