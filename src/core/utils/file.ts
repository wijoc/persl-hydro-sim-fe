/** Saves a file in the browser, e.g. a report fetched from the API */
export const downloadBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()

  URL.revokeObjectURL(url)
}

/** Create safe filename
 * example : "Ciliwung / Q4 Report" → "Ciliwung_Q4_Report" */
export const toSafeFileName = (name: string, fallback = 'file'): string => {
  const safeName = name.replace(/[^a-z0-9-_]+/gi, '_').replace(/^_+|_+$/g, '')
  return safeName || fallback
}

/** convert size in bytes to a human-readable format */
export const formatFileSize = (size: number | string): string => {
  const bytes = Number(size)
  if (size === '' || !Number.isFinite(bytes)) return String(size)

  const units = ['B', 'KB', 'MB', 'GB']
  let value = bytes
  let unitIndex = 0
  while (value >= 1024 && unitIndex < units.length - 1) {
    value = value / 1024
    unitIndex++
  }

  const decimals = unitIndex === 0 ? 0 : 1
  return `${value.toFixed(decimals)} ${units[unitIndex]}`
}
