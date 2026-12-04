import { isAxiosError } from 'axios'

/** Message from the API error response, or `fallback` when there is none */
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (isAxiosError(error) && error.response?.data?.message) {
    return error.response.data.message
  }
  return fallback
}

/** First message per field from the API error response, example : { currentPassword: 'Wrong password' } */
export const getApiFieldErrors = (error: unknown): Record<string, string> => {
  const fieldErrors: Record<string, string> = {}
  if (!isAxiosError(error)) {
    return fieldErrors
  }

  const apiErrors = error.response?.data?.errors || {}
  for (const [field, messages] of Object.entries(apiErrors)) {
    if (Array.isArray(messages) && messages.length > 0) {
      fieldErrors[field] = String(messages[0])
    }
  }
  return fieldErrors
}
