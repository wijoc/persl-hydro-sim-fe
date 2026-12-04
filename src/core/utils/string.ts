/** "initial_soil_moisture" → "initialSoilMoisture" */
export const snakeToCamel = (value: string): string =>
  value.replace(/_([a-z0-9])/g, (_, char: string) => char.toUpperCase())

/** "initial_soil_moisture" → "Initial Soil Moisture" */
export const snakeToTitle = (value: string): string =>
  value
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
