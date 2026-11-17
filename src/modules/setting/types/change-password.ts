export interface ChangePasswordFormData {
  currentPassword: string
  newPassword: string
  newPasswordConfirmation: string
}

/** One message per field */
export type ChangePasswordFormErrors = Partial<Record<keyof ChangePasswordFormData, string>>
