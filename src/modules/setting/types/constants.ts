/** Same limit as the backend (PATCH /auth/me) */
export const FULL_NAME_MAX_LENGTH = 255

/** Same limits as the backend (PUT /auth/me/picture) */
export const PICTURE_MAX_BYTES = 5 * 1024 * 1024
export const PICTURE_ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
