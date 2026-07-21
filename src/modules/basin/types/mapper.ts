import type { BasinOverview } from '@/modules/basin/types/basin'
import type { BasinOverviewResponse } from '@/modules/basin/types/api'

export const mapToBasinOverview = (data: BasinOverviewResponse[] = []): BasinOverview[] => {
  if (!Array.isArray(data)) return []
  return data.map((item) => ({
    id: item.id,
    name: item.name,
    area: item.area ? item.area.toString() : '0',
    location: item.region + ', ' + item.country || '-',
    // avgRainfall: 'N/A',
    project: item.projectCount ? item.projectCount.toString() : '0',
    status: item.status === 'active' ? 'Active' : 'Inactive',
    lastUpdated: item.lastUpdatedAt || '-',
  }))
}
