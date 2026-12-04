export interface SelectOption<T = string> {
  value: T
  label: string
}

export interface MetaResponse {
  page: number
  perPage: number
  totalPages: number
  totalResults: number
}

export interface SuccessResponse<T> {
  status: string
  message: string
  data: T
  meta?: MetaResponse
}
