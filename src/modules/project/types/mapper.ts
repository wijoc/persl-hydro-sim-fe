import type { ProjectOverviewResponse } from '@/modules/project/types/api'
import type { ProjectOverview } from '@/modules/project/types/project'

export const mapToProjectOverview = (data: ProjectOverviewResponse[] = []): ProjectOverview[] => {
  if (!Array.isArray(data)) return []

  return data.map((item) => ({
    uid: item.uid || '',
    name: item.name || '',
    basin: {
      uid: item.basin?.uid || '',
      name: item.basin?.name || '',
    },
    dataset: item.dataset
      ? {
          uid: item.dataset.uid || '',
          name: item.dataset.name || '',
          input_resolution: item.dataset.input_resolution,
          startDate: item.dataset.startDate,
          endDate: item.dataset.endDate,
        }
      : undefined,
    methods: Array.isArray(item.methods) ? item.methods : [],
    resolution: item.resolution || '',
    status: item.status || '',
    lastSimulationRun: item.lastSimulationRun || '',
  }))
}
