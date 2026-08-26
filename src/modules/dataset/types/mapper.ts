import type { DatasetOverview } from '@/modules/dataset/types/dataset'
import type { DatasetOverviewResponse } from '@/modules/dataset/types/api'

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
    resolution: item.resolution,
    status: item.status,
    basin: item.basin,
  }))
}
