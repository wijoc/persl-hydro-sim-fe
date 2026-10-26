/**
 * Polygon file import: turns an uploaded boundary file into the `Coordinate[]`
 * the basin API already accepts.
 *
 * Why parse on the client instead of uploading the file to the API?
 * - The payload stays small: one point is ~48 bytes of JSON,
 *   so 10,000 points is ~480 KB (~150 KB gzipped). Sending the raw file would not be smaller.
 * - API doens't change.
 *    It does not need to know about CSV, XLSX, KML or shapefiles, and adding a format here needs no backend change.
 * - Create and Edit both work with the same coordinate array, so there is no
 *   second source of truth (an uploaded file vs. stored coordinates).
 * - Users see parse errors (with row numbers) before submitting the form.
 * The backend must still validate the coordinates; this is for UX, not trust.
 *
 * How big can it get?
 * - Hand-drawn or simplified boundaries: 10 – 5,000 points.
 * - Raw DEM-delineated boundaries (e.g. 30 m SRTM in QGIS): 10,000 – 100,000+
 *   points, because the outline follows every raster cell edge.
 * - Parsing 100k points in the browser takes milliseconds. The real limits are
 *   rendering one input row per point in the form, and the server body size
 *   limit (nginx defaults to 1 MB, roughly 20,000 points).
 * - So imports are capped at MAX_POLYGON_POINTS. Larger boundaries should be
 *   simplified first (QGIS: Vector > Geometry Tools > Simplify, ~30-100 m
 *   tolerance), which usually removes 90%+ of points with no visible change.
 *
 * Supported files:
 * - .csv           latitude/longitude columns (comma, semicolon or tab)
 * - .xlsx          first sheet, same columns as CSV
 * - .json/.geojson GeoJSON Polygon/MultiPolygon, or [{ latitude, longitude }]
 * - .kml           first <Polygon> outer boundary
 * - .zip           zipped shapefile (.shp + .dbf + .prj), reprojected to WGS84
 */
import type { Coordinate } from '@/modules/basin/types/basin'

export const MAX_POLYGON_POINTS = 10000
export const MAX_POLYGON_FILE_SIZE_MB = 20
export const POLYGON_FILE_ACCEPT = '.csv,.xlsx,.json,.geojson,.kml,.zip'

const LATITUDE_HEADERS = ['latitude', 'lat', 'y']
const LONGITUDE_HEADERS = ['longitude', 'long', 'lng', 'lon', 'x']

type CellValue = string | number | boolean | null | undefined

/** GeoJSON positions are [longitude, latitude, (altitude)] */
type Position = number[]
type Ring = Position[]

export const parsePolygonFile = async (file: File): Promise<Coordinate[]> => {
  if (file.size > MAX_POLYGON_FILE_SIZE_MB * 1024 * 1024) {
    throw new Error(`File size cannot exceed ${MAX_POLYGON_FILE_SIZE_MB} MB.`)
  }

  const fileName = file.name.toLowerCase()
  let coordinates: Coordinate[] = []

  if (fileName.endsWith('.csv')) {
    const text = await file.text()
    coordinates = coordinatesFromRows(rowsFromCsv(text))
  } else if (fileName.endsWith('.xlsx')) {
    /** Loaded only when needed, so the library is not in the main bundle */
    const { readSheet } = await import('read-excel-file/browser')
    const rows = await readSheet(file)
    coordinates = coordinatesFromRows(rows as CellValue[][])
  } else if (fileName.endsWith('.json') || fileName.endsWith('.geojson')) {
    const text = await file.text()
    coordinates = coordinatesFromJson(text)
  } else if (fileName.endsWith('.kml')) {
    const text = await file.text()
    coordinates = coordinatesFromKml(text)
  } else if (fileName.endsWith('.zip')) {
    coordinates = await coordinatesFromShapefile(file)
  } else {
    throw new Error('Unsupported file type. Use CSV, XLSX, GeoJSON, KML or a zipped Shapefile.')
  }

  return validateCoordinates(coordinates)
}

// ---------- CSV / XLSX ----------

const rowsFromCsv = (text: string): CellValue[][] => {
  const lines = text.split(/\r?\n/)
  const firstLine = lines[0] || ''

  /** Excel in some locales (e.g. Indonesian) exports with ";" and decimal commas */
  let delimiter = ','
  if (firstLine.includes(';')) {
    delimiter = ';'
  } else if (firstLine.includes('\t')) {
    delimiter = '\t'
  }

  const rows: CellValue[][] = []
  for (const line of lines) {
    const cells: CellValue[] = []
    for (const cell of line.split(delimiter)) {
      let value = cell.trim().replace(/^"|"$/g, '')
      if (delimiter !== ',') {
        value = value.replace(',', '.')
      }
      cells.push(value)
    }
    rows.push(cells)
  }
  return rows
}

const findColumn = (headerRow: CellValue[], names: string[]): number => {
  for (let i = 0; i < headerRow.length; i++) {
    const header = String(headerRow[i] ?? '')
      .trim()
      .toLowerCase()
    if (names.includes(header)) {
      return i
    }
  }
  return -1
}

const isEmptyRow = (row: CellValue[]): boolean => {
  for (const cell of row) {
    if (cell !== null && cell !== undefined && String(cell).trim() !== '') {
      return false
    }
  }
  return true
}

const coordinatesFromRows = (rows: CellValue[][]): Coordinate[] => {
  if (rows.length === 0) {
    throw new Error('The file is empty.')
  }

  const headerRow = rows[0] || []
  let latitudeColumn = findColumn(headerRow, LATITUDE_HEADERS)
  let longitudeColumn = findColumn(headerRow, LONGITUDE_HEADERS)
  let firstDataRow = 1

  /** No header row: assume the first two columns are latitude, longitude */
  if (latitudeColumn === -1 || longitudeColumn === -1) {
    if (Number.isNaN(Number(headerRow[0]))) {
      throw new Error('Could not find "latitude" and "longitude" columns in the header row.')
    }
    latitudeColumn = 0
    longitudeColumn = 1
    firstDataRow = 0
  }

  const coordinates: Coordinate[] = []
  for (let i = firstDataRow; i < rows.length; i++) {
    const row = rows[i] || []
    if (isEmptyRow(row)) {
      continue
    }

    const latitude = Number(row[latitudeColumn])
    const longitude = Number(row[longitudeColumn])
    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      throw new Error(`Row ${i + 1}: latitude and longitude must be numbers.`)
    }
    coordinates.push({ latitude, longitude })
  }
  return coordinates
}

// ---------- GeoJSON / JSON ----------

const coordinatesFromJson = (text: string): Coordinate[] => {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('The file is not valid JSON.')
  }

  /** Same shape the API uses: [{ latitude, longitude }, ...] */
  if (Array.isArray(data)) {
    const coordinates: Coordinate[] = []
    for (let i = 0; i < data.length; i++) {
      const latitude = Number(data[i]?.latitude)
      const longitude = Number(data[i]?.longitude)
      if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
        throw new Error(`Item ${i + 1}: expected numeric "latitude" and "longitude".`)
      }
      coordinates.push({ latitude, longitude })
    }
    return coordinates
  }

  return coordinatesFromGeoJson(data)
}

/** Basins are stored as a single ring,
 * so for a MultiPolygon we keep the largest polygon's outer ring
 * (holes and small islands are dropped) */
const coordinatesFromGeoJson = (data: any): Coordinate[] => {
  const rings: Ring[] = []
  collectOuterRings(data, rings)

  if (rings.length === 0) {
    throw new Error('No Polygon or MultiPolygon geometry found in the file.')
  }

  let largestRing = rings[0] as Ring
  for (const ring of rings) {
    if (ring.length > largestRing.length) {
      largestRing = ring
    }
  }

  const coordinates: Coordinate[] = []
  for (const position of largestRing) {
    coordinates.push({ latitude: Number(position[1]), longitude: Number(position[0]) })
  }
  return coordinates
}

const collectOuterRings = (data: any, rings: Ring[]) => {
  if (!data || typeof data !== 'object') {
    return
  }

  /** shpjs returns an array when the zip holds more than one layer */
  if (Array.isArray(data)) {
    for (const item of data) {
      collectOuterRings(item, rings)
    }
    return
  }

  if (data.type === 'FeatureCollection') {
    for (const feature of data.features || []) {
      collectOuterRings(feature, rings)
    }
  } else if (data.type === 'Feature') {
    collectOuterRings(data.geometry, rings)
  } else if (data.type === 'GeometryCollection') {
    for (const geometry of data.geometries || []) {
      collectOuterRings(geometry, rings)
    }
  } else if (data.type === 'Polygon') {
    rings.push(data.coordinates[0])
  } else if (data.type === 'MultiPolygon') {
    for (const polygon of data.coordinates) {
      rings.push(polygon[0])
    }
  }
}

// ---------- KML ----------

const coordinatesFromKml = (text: string): Coordinate[] => {
  const xml = new DOMParser().parseFromString(text, 'application/xml')
  if (xml.getElementsByTagName('parsererror').length > 0) {
    throw new Error('The file is not valid KML.')
  }

  const outerBoundary = xml.querySelector('Polygon outerBoundaryIs coordinates')
  const anyCoordinates = xml.querySelector('coordinates')
  const coordinatesNode = outerBoundary || anyCoordinates
  if (!coordinatesNode || !coordinatesNode.textContent) {
    throw new Error('No polygon coordinates found in the KML file.')
  }

  /** KML format: "lng,lat[,alt] lng,lat[,alt] ..." */
  const coordinates: Coordinate[] = []
  const tuples = coordinatesNode.textContent.trim().split(/\s+/)
  for (const tuple of tuples) {
    const parts = tuple.split(',')
    const longitude = Number(parts[0])
    const latitude = Number(parts[1])
    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      throw new Error(`Invalid KML coordinate "${tuple}".`)
    }
    coordinates.push({ latitude, longitude })
  }
  return coordinates
}

// ---------- Shapefile ----------

const coordinatesFromShapefile = async (file: File): Promise<Coordinate[]> => {
  /** Loaded only when needed; shpjs also reprojects using the .prj file */
  const { default: shp } = await import('shpjs')
  const buffer = await file.arrayBuffer()

  let geojson
  try {
    geojson = await shp(buffer)
  } catch {
    throw new Error('Could not read the shapefile. The zip must contain .shp, .dbf and .prj files.')
  }
  return coordinatesFromGeoJson(geojson)
}

// ---------- Validation ----------

const validateCoordinates = (coordinates: Coordinate[]): Coordinate[] => {
  /** Polygon files repeat the first point at the end to close the ring.
   * The form lists open points (like manual entry), so drop the duplicate.
   */
  const first = coordinates[0]
  const last = coordinates[coordinates.length - 1]
  if (
    coordinates.length > 1 &&
    first &&
    last &&
    first.latitude === last.latitude &&
    first.longitude === last.longitude
  ) {
    coordinates.pop()
  }

  if (coordinates.length < 3) {
    throw new Error('A polygon needs at least 3 points.')
  }

  if (coordinates.length > MAX_POLYGON_POINTS) {
    throw new Error(
      `The polygon has ${coordinates.length.toLocaleString()} points (max ${MAX_POLYGON_POINTS.toLocaleString()}). ` +
        'Please simplify it first, e.g. in QGIS: Vector > Geometry Tools > Simplify.',
    )
  }

  for (let i = 0; i < coordinates.length; i++) {
    const point = coordinates[i] as Coordinate
    if (point.latitude < -90 || point.latitude > 90) {
      throw new Error(`Point ${i + 1}: latitude ${point.latitude} must be between -90 and 90.`)
    }
    if (point.longitude < -180 || point.longitude > 180) {
      throw new Error(`Point ${i + 1}: longitude ${point.longitude} must be between -180 and 180.`)
    }
  }

  return coordinates
}
