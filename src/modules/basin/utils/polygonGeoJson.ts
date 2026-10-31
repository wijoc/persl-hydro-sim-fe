import type { Coordinate } from '@/modules/basin/types/basin'

/** Basin boundary as a GeoJSON FeatureCollection with one Polygon,
 * the same shape polygonFileParser imports (.geojson) */
export const polygonToGeoJson = (name: string, points: Coordinate[]) => {
  /** GeoJSON positions are [longitude, latitude] */
  const ring = points.map((point) => [Number(point.longitude), Number(point.latitude)])

  /** A GeoJSON ring must end on its first point */
  const first = ring[0]
  const last = ring[ring.length - 1]
  if (first && last && (first[0] !== last[0] || first[1] !== last[1])) {
    ring.push([...first])
  }

  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { name },
        geometry: { type: 'Polygon', coordinates: [ring] },
      },
    ],
  }
}

/** Saves the boundary as "<name>.geojson" in the browser */
export const downloadPolygonGeoJson = (name: string, points: Coordinate[]) => {
  const json = JSON.stringify(polygonToGeoJson(name, points), null, 2)
  const blob = new Blob([json], { type: 'application/geo+json' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = `${name.replace(/[^a-z0-9-_]+/gi, '_') || 'basin'}.geojson`
  link.click()

  URL.revokeObjectURL(url)
}
