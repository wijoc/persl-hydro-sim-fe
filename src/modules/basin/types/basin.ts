export type BasinStatus = 'active' | 'inactive' | 'draft'

export interface Coordinate {
  longitude: number
  latitude: number
}

export interface BasinOverview {
  id: string
  name: string
  area: string
  location: string
  // avgRainfall: string
  project: string
  status: string
  lastUpdated: string
}
