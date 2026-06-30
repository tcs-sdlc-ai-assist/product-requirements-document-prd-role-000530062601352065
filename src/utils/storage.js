/**
 * localStorage helpers for the Role-Based Blog SPA.
 *
 * Data schemas (for reference):
 * - User: { id: string, username: string, password: string, role: 'admin'|'user', createdAt: string }
 * - Post: { id: string, title: string, content: string, authorId: string, createdAt: string, updatedAt: string }
 * - Session: { userId: string, username: string, role: 'admin'|'user', expiresAt: string }
 */

const USERS_KEY = 'users';
const POSTS_KEY = 'posts';
const SESSION_KEY = 'session';

/**
 * Safely parse a JSON value from localStorage.
 * @param {string} key - The localStorage key.
 * @returns {*} The parsed value, or null if the key is missing or the value is invalid JSON.
 */
function safeParse(key) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      return null;
    }
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Load the users array from localStorage.
 * @returns {Array<{id: string, username: string, password: string, role: 'admin'|'user', createdAt: string}>} The stored users, or an empty array if missing/invalid.
 */
export function loadUsers() {
  const data = safeParse(USERS_KEY);
  return Array.isArray(data) ? data : [];
}

/**
 * Save the users array to localStorage.
 * @param {Array<{id: string, username: string, password: string, role: 'admin'|'user', createdAt: string}>} users - The users array to persist.
 * @returns {void}
 */
export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/**
 * Load the posts array from localStorage.
 * @returns {Array<{id: string, title: string, content: string, authorId: string, createdAt: string, updatedAt: string}>} The stored posts, or an empty array if missing/invalid.
 */
export function loadPosts() {
  const data = safeParse(POSTS_KEY);
  return Array.isArray(data) ? data : [];
}

/**
 * Save the posts array to localStorage.
 * @param {Array<{id: string, title: string, content: string, authorId: string, createdAt: string, updatedAt: string}>} posts - The posts array to persist.
 * @returns {void}
 */
export function savePosts(posts) {
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
}

/**
 * Load the current session from localStorage.
 * @returns {{userId: string, username: string, role: 'admin'|'user', expiresAt: string}|null} The stored session, or null if missing/invalid.
 */
export function loadSession() {
  const data = safeParse(SESSION_KEY);
  if (data !== null && typeof data === 'object' && !Array.isArray(data)) {
    return data;
  }
  return null;
}

/**
 * Save a session object to localStorage.
 * @param {{userId: string, username: string, role: 'admin'|'user', expiresAt: string}} session - The session to persist.
 * @returns {void}
 */
export function saveSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

/**
 * Clear the current session from localStorage.
 * @returns {void}
 */
export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

/**
 * Generate a unique user ID.
 * @returns {string} A string in the format 'user_<timestamp>_<random>'.
 */
export function genUserId() {
  return 'user_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
}

/**
 * Generate a unique post ID.
 * @returns {string} A string in the format 'post_<timestamp>_<random>'.
 */
export function genPostId() {
  return 'post_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
}

/**
 * Get the current date/time as an ISO 8601 string.
 * @returns {string} The current timestamp in ISO format.
 */
export function now() {
  return new Date().toISOString();
}

/**
 * Get an ISO 8601 string representing the current time plus a given number of hours.
 * @param {number} hours - The number of hours to add to the current time.
 * @returns {string} The future timestamp in ISO format.
 */
export function nowPlusHours(hours) {
  const date = new Date();
  date.setTime(date.getTime() + hours * 60 * 60 * 1000);
  return date.toISOString();
}
