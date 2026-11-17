export type ValidationRule<T = any> = (value: T) => string | null | undefined

export const validators = {
  /**
   * Value must not be null, undefined, empty string, or empty array.
   */
  required: (message = 'This field is required'): ValidationRule => {
    return (value: any) => {
      if (value === null || value === undefined || value === '') {
        return message
      }
      if (typeof value === 'string' && value.trim() === '') {
        return message
      }
      if (Array.isArray(value) && value.length === 0) {
        return message
      }
      return null
    }
  },

  /**
   * Value must be parseable as a valid number.
   */
  numeric: (message = 'Must be a valid number'): ValidationRule => {
    return (value: any) => {
      if (value === null || value === undefined || value === '') return null
      const num = Number(value)
      if (isNaN(num)) {
        return message
      }
      return null
    }
  },

  /**
   * Value must be >= minValue.
   */
  min: (minValue: number, message?: string): ValidationRule => {
    return (value: any) => {
      if (value === null || value === undefined || value === '') return null
      const num = Number(value)
      if (!isNaN(num) && num < minValue) {
        return message || `Must be at least ${minValue}`
      }
      return null
    }
  },

  /**
   * Value must be <= maxValue.
   */
  max: (maxValue: number, message?: string): ValidationRule => {
    return (value: any) => {
      if (value === null || value === undefined || value === '') return null
      const num = Number(value)
      if (!isNaN(num) && num > maxValue) {
        return message || `Must be at most ${maxValue}`
      }
      return null
    }
  },

  /**
   * Value must be > threshold.
   */
  greaterThan: (threshold: number, message?: string): ValidationRule => {
    return (value: any) => {
      if (value === null || value === undefined || value === '') return null
      const num = Number(value)
      if (!isNaN(num) && num <= threshold) {
        return message || `Must be greater than ${threshold}`
      }
      return null
    }
  },

  /**
   * Value must be < threshold.
   */
  lessThan: (threshold: number, message?: string): ValidationRule => {
    return (value: any) => {
      if (value === null || value === undefined || value === '') return null
      const num = Number(value)
      if (!isNaN(num) && num >= threshold) {
        return message || `Must be less than ${threshold}`
      }
      return null
    }
  },

  /**
   * Value must be between minValue and maxValue inclusive.
   */
  between: (minValue: number, maxValue: number, message?: string): ValidationRule => {
    return (value: any) => {
      if (value === null || value === undefined || value === '') return null
      const num = Number(value)
      if (!isNaN(num) && (num < minValue || num > maxValue)) {
        return message || `Must be between ${minValue} and ${maxValue}`
      }
      return null
    }
  },

  /**
   * Latitude value must be between -90 and 90.
   */
  latitude: (message = 'Latitude must be between -90 and 90'): ValidationRule => {
    return (value: any) => {
      if (value === null || value === undefined || value === '') return null
      const num = Number(value)
      if (isNaN(num) || num < -90 || num > 90) {
        return message
      }
      return null
    }
  },

  /**
   * Longitude value must be between -180 and 180.
   */
  longitude: (message = 'Longitude must be between -180 and 180'): ValidationRule => {
    return (value: any) => {
      if (value === null || value === undefined || value === '') return null
      const num = Number(value)
      if (isNaN(num) || num < -180 || num > 180) {
        return message
      }
      return null
    }
  },

  /**
   * Value must have at most `maxPlaces` decimal places, e.g. 0.1234 passes maxDecimals(4).
   */
  maxDecimals: (maxPlaces: number, message?: string): ValidationRule => {
    return (value: unknown) => {
      if (value === null || value === undefined || value === '') return null
      /** Tiny numbers turn into exponent form, e.g. 0.0000001 -> "1e-7", so count those too */
      const [digits = '', exponent = '0'] = String(value).toLowerCase().split('e')
      const decimals = (digits.split('.')[1] || '').length - Number(exponent)
      if (decimals > maxPlaces) {
        return message || `Max ${maxPlaces} decimal places`
      }
      return null
    }
  },

  /**
   * Text must have at least `minChars` characters.
   */
  minLength: (minChars: number, message?: string): ValidationRule => {
    return (value: unknown) => {
      if (value === null || value === undefined || value === '') return null
      if (String(value).length < minChars) {
        return message || `Must be at least ${minChars} characters`
      }
      return null
    }
  },

  /**
   * Text must have at most `maxChars` characters.
   */
  maxLength: (maxChars: number, message?: string): ValidationRule => {
    return (value: unknown) => {
      if (value === null || value === undefined || value === '') return null
      if (String(value).length > maxChars) {
        return message || `Must be at most ${maxChars} characters`
      }
      return null
    }
  },

  /**
   * Value must look like an email address.
   */
  email: (message = 'Must be a valid email address'): ValidationRule => {
    return (value: unknown) => {
      if (value === null || value === undefined || value === '') return null
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailPattern.test(String(value))) {
        return message
      }
      return null
    }
  },

  /**
   * Array must contain at least 1 item.
   */
  arrayNotEmpty: (message = 'At least one item is required'): ValidationRule => {
    return (value: any) => {
      if (!Array.isArray(value) || value.length === 0) {
        return message
      }
      return null
    }
  },
}

/**
 * Validates a single value against an array of validation rules.
 * Returns the first error message encountered, or null if all pass.
 */
export function validateValue(value: any, rules: ValidationRule[]): string | null {
  for (const rule of rules) {
    const error = rule(value)
    if (error) {
      return error
    }
  }
  return null
}

export interface ValidationResult<T extends Record<string, any>> {
  isValid: boolean
  errors: Partial<Record<keyof T, string>>
}

/**
 * Validates an object against a schema map of validation rules per property.
 */
export function validateForm<T extends Record<string, any>>(
  formData: T,
  schema: Partial<Record<keyof T, ValidationRule[]>>
): ValidationResult<T> {
  const errors: Partial<Record<keyof T, string>> = {}
  let isValid = true

  for (const field in schema) {
    const rules = schema[field]
    if (rules && rules.length > 0) {
      const error = validateValue(formData[field], rules)
      if (error) {
        errors[field] = error
        isValid = false
      }
    }
  }

  return { isValid, errors }
}
