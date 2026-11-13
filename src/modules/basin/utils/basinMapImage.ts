import L from 'leaflet'
import type { BasinDetail } from '@/modules/basin/types/basin'

/** Same base map as the basin maps in the app.
 * OpenStreet Map tiles allow CORS, so the canvas can be exported */
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const TILE_SIZE = 256
const MAX_ZOOM = 16
const TILE_TIMEOUT_MS = 10000
const ATTRIBUTION = '© OpenStreetMap contributors'

/** Same colors as the basin layer in BasinGisMap */
const POLYGON_COLOR = '#4F46E5'
const POLYGON_FILL = 'rgba(79, 70, 229, 0.25)'
const CENTER_COLOR = '#2563EB'

export interface BasinMapImageOptions {
  width?: number
  height?: number
  padding?: number
  quality?: number // JPEG quality, 0 to 1
}

/** Loads one tile;
 * resolves null when it fails, so one missing tile does not stop the image */
const loadTile = (url: string): Promise<HTMLImageElement | null> => {
  return new Promise((resolve) => {
    const image = new Image()
    const timer = setTimeout(() => resolve(null), TILE_TIMEOUT_MS)
    image.crossOrigin = 'anonymous' // Without this the canvas becomes "tainted" and cannot be exported
    image.onload = () => {
      clearTimeout(timer)
      resolve(image)
    }
    image.onerror = () => {
      clearTimeout(timer)
      resolve(null)
    }
    image.src = url
  })
}

/** Basin polygons and its center,
 * skip values that are not numbers */
const getBasinLatLngs = (basin: BasinDetail) => {
  const polygon: L.LatLng[] = []
  for (const point of basin.polygons || []) {
    const latitude = Number(point.latitude)
    const longitude = Number(point.longitude)
    if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
      polygon.push(L.latLng(latitude, longitude))
    }
  }

  let center: L.LatLng | null = null
  const centerLatitude = Number(basin.centerCoordinate?.centerLatitude)
  const centerLongitude = Number(basin.centerCoordinate?.centerLongitude)
  if (
    basin.centerCoordinate?.centerLatitude &&
    basin.centerCoordinate?.centerLongitude &&
    Number.isFinite(centerLatitude) &&
    Number.isFinite(centerLongitude)
  ) {
    center = L.latLng(centerLatitude, centerLongitude)
  }

  return { polygon, center }
}

/** Highest zoom where the whole basin still fits inside the image */
const getFittingZoom = (bounds: L.LatLngBounds, width: number, height: number): number => {
  for (let zoom = MAX_ZOOM; zoom > 0; zoom--) {
    const topLeft = L.CRS.EPSG3857.latLngToPoint(bounds.getNorthWest(), zoom)
    const bottomRight = L.CRS.EPSG3857.latLngToPoint(bounds.getSouthEast(), zoom)
    if (bottomRight.x - topLeft.x <= width && bottomRight.y - topLeft.y <= height) {
      return zoom
    }
  }
  return 0
}

/**
 * Draws the basin boundary over the base map and returns it as a JPEG file (Blob).
 * Returns null when the basin has no boundary or center to draw.
 */
export const renderBasinMapImage = async (
  basin: BasinDetail,
  options: BasinMapImageOptions = {},
): Promise<Blob | null> => {
  const width = options.width ?? 1200
  const height = options.height ?? 800
  const padding = options.padding ?? 60
  const quality = options.quality ?? 0.9

  const { polygon, center } = getBasinLatLngs(basin)
  const allPoints = center ? [...polygon, center] : polygon
  if (allPoints.length === 0) return null

  /** A basin with only a center point gets a fixed zoom instead of fitting a boundary */
  const bounds = L.latLngBounds(allPoints)
  const zoom =
    polygon.length >= 3 ? getFittingZoom(bounds, width - padding * 2, height - padding * 2) : 12

  /** Pixel position of the image's top-left corner on the whole world map at this zoom */
  const middle = L.CRS.EPSG3857.latLngToPoint(bounds.getCenter(), zoom)
  const originX = middle.x - width / 2
  const originY = middle.y - height / 2

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) return null

  /** JPEG has no transparency, so missing tiles show as light gray */
  context.fillStyle = '#E5E7EB'
  context.fillRect(0, 0, width, height)

  /** Base map tiles covering the image */
  const tileCount = Math.pow(2, zoom)
  const firstTileX = Math.floor(originX / TILE_SIZE)
  const lastTileX = Math.floor((originX + width) / TILE_SIZE)
  const firstTileY = Math.max(0, Math.floor(originY / TILE_SIZE))
  const lastTileY = Math.min(tileCount - 1, Math.floor((originY + height) / TILE_SIZE))

  const tiles: Promise<void>[] = []
  for (let tileX = firstTileX; tileX <= lastTileX; tileX++) {
    for (let tileY = firstTileY; tileY <= lastTileY; tileY++) {
      /** Wrap around the date line */
      const wrappedX = ((tileX % tileCount) + tileCount) % tileCount
      const url = TILE_URL.replace('{z}', String(zoom))
        .replace('{x}', String(wrappedX))
        .replace('{y}', String(tileY))

      const drawX = tileX * TILE_SIZE - originX
      const drawY = tileY * TILE_SIZE - originY
      tiles.push(
        loadTile(url).then((image) => {
          if (image) context.drawImage(image, drawX, drawY, TILE_SIZE, TILE_SIZE)
        }),
      )
    }
  }
  await Promise.all(tiles)

  /** Turn a coordinate into a pixel on this image */
  const toPixel = (latLng: L.LatLng) => {
    const point = L.CRS.EPSG3857.latLngToPoint(latLng, zoom)
    return { x: point.x - originX, y: point.y - originY }
  }

  /** Basin boundary */
  if (polygon.length >= 3) {
    context.beginPath()
    polygon.forEach((latLng, index) => {
      const pixel = toPixel(latLng)
      if (index === 0) {
        context.moveTo(pixel.x, pixel.y)
      } else {
        context.lineTo(pixel.x, pixel.y)
      }
    })
    context.closePath()
    context.fillStyle = POLYGON_FILL
    context.fill()
    context.lineWidth = 3
    context.lineJoin = 'round'
    context.strokeStyle = POLYGON_COLOR
    context.stroke()
  }

  /** Basin center */
  if (center) {
    const pixel = toPixel(center)
    context.beginPath()
    context.arc(pixel.x, pixel.y, 8, 0, Math.PI * 2)
    context.fillStyle = CENTER_COLOR
    context.fill()
    context.lineWidth = 3
    context.strokeStyle = '#FFFFFF'
    context.stroke()
  }

  /** Attribution is required by the OpenStreetMap tile license */
  context.font = '14px sans-serif'
  const textWidth = context.measureText(ATTRIBUTION).width
  context.fillStyle = 'rgba(255, 255, 255, 0.8)'
  context.fillRect(width - textWidth - 16, height - 26, textWidth + 16, 26)
  context.fillStyle = '#374151'
  context.textBaseline = 'middle'
  context.fillText(ATTRIBUTION, width - textWidth - 8, height - 13)

  /** toBlob gives the binary image directly, so it can be uploaded without base64 */
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/jpeg', quality)
  })
}
