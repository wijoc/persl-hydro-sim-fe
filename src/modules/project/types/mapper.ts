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
    methods: Array.isArray(item.methods) ? item.methods : [],
    resolution: item.resolution || '',
    status: item.status || '',
    lastSimulationRun: item.lastSimulationRun || '',
  }))
}
