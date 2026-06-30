/**
 * Validation functions for the Role-Based Blog SPA.
 * Each validator returns { valid: boolean, error?: string }.
 */

/**
 * Validate a username string.
 * Must be 3–20 characters, alphanumeric only.
 * @param {string} str - The username to validate.
 * @returns {{valid: boolean, error?: string}} Validation result.
 */
export function validateUsername(str) {
  if (typeof str !== 'string' || str.length < 3) {
    return { valid: false, error: 'Username must be at least 3 characters.' };
  }
  if (str.length > 20) {
    return { valid: false, error: 'Username must be at most 20 characters.' };
  }
  if (!/^[a-zA-Z0-9]+$/.test(str)) {
    return { valid: false, error: 'Username must contain only letters and numbers.' };
  }
  return { valid: true };
}

/**
 * Validate a password string.
 * Must be 4–30 characters.
 * @param {string} str - The password to validate.
 * @returns {{valid: boolean, error?: string}} Validation result.
 */
export function validatePassword(str) {
  if (typeof str !== 'string' || str.length < 4) {
    return { valid: false, error: 'Password must be at least 4 characters.' };
  }
  if (str.length > 30) {
    return { valid: false, error: 'Password must be at most 30 characters.' };
  }
  return { valid: true };
}

/**
 * Validate a post title.
 * Must be 1–100 characters after trimming.
 * @param {string} str - The title to validate.
 * @returns {{valid: boolean, error?: string}} Validation result.
 */
export function validateTitle(str) {
  if (typeof str !== 'string') {
    return { valid: false, error: 'Title is required.' };
  }
  const trimmed = str.trim();
  if (trimmed.length < 1) {
    return { valid: false, error: 'Title is required.' };
  }
  if (trimmed.length > 100) {
    return { valid: false, error: 'Title must be at most 100 characters.' };
  }
  return { valid: true };
}

/**
 * Validate post content.
 * Must be 1–1000 characters after trimming.
 * @param {string} str - The content to validate.
 * @returns {{valid: boolean, error?: string}} Validation result.
 */
export function validateContent(str) {
  if (typeof str !== 'string') {
    return { valid: false, error: 'Content is required.' };
  }
  const trimmed = str.trim();
  if (trimmed.length < 1) {
    return { valid: false, error: 'Content is required.' };
  }
  if (trimmed.length > 1000) {
    return { valid: false, error: 'Content must be at most 1000 characters.' };
  }
  return { valid: true };
}

/**
 * Validate a user role.
 * Must be either 'admin' or 'user'.
 * @param {string} str - The role to validate.
 * @returns {{valid: boolean, error?: string}} Validation result.
 */
export function validateRole(str) {
  if (str !== 'admin' && str !== 'user') {
    return { valid: false, error: 'Role must be "admin" or "user".' };
  }
  return { valid: true };
}
