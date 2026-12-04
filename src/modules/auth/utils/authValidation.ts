import { validateValue, validators } from '@/core/utils/validators'

/** Same limits as the backend `Password` type */
export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_LENGTH = 128

export interface NewPasswordErrors {
  newPassword?: string
  newPasswordConfirmation?: string
}

/** New password rules, shared by reset password and change password */
export const validateNewPassword = (
  newPassword: string,
  newPasswordConfirmation: string,
): NewPasswordErrors => {
  const errors: NewPasswordErrors = {}

  const passwordError = validateValue(newPassword, [
    validators.required('New password is required'),
    validators.minLength(PASSWORD_MIN_LENGTH),
    validators.maxLength(PASSWORD_MAX_LENGTH),
  ])
  if (passwordError) {
    errors.newPassword = passwordError
  }

  if (!newPasswordConfirmation) {
    errors.newPasswordConfirmation = 'Please confirm the new password'
  } else if (newPasswordConfirmation !== newPassword) {
    errors.newPasswordConfirmation = 'Passwords do not match'
  }

  return errors
}
