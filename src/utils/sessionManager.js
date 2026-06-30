/**
 * Session management utilities for the Role-Based Blog SPA.
 *
 * Provides helpers to retrieve, persist, and inspect the current user session,
 * including expiration checks and role-based convenience predicates.
 *
 * Session schema:
 * { userId: string, username: string, role: 'admin'|'user', expiresAt: string(ISO8601) }
 */

import {
  loadSession as loadSessionFromStorage,
  saveSession as saveSessionToStorage,
  clearSession,
} from './storage.js';

/**
 * Check whether a session has expired.
 * @param {{userId: string, username: string, role: 'admin'|'user', expiresAt: string}} session - The session to check.
 * @returns {boolean} True if the session's expiresAt is earlier than the current time.
 */
export function isSessionExpired(session) {
  return session.expiresAt < new Date().toISOString();
}

/**
 * Load the current session from localStorage.
 * Returns null if no session exists or if the stored session has expired
 * (in which case the session is also cleared from storage).
 * @returns {{userId: string, username: string, role: 'admin'|'user', expiresAt: string}|null} The active session, or null.
 */
export function getSession() {
  const session = loadSessionFromStorage();
  if (session === null) {
    return null;
  }
  if (isSessionExpired(session)) {
    clearSession();
    return null;
  }
  return session;
}

/**
 * Persist a session object to localStorage.
 * @param {{userId: string, username: string, role: 'admin'|'user', expiresAt: string}} session - The session to save.
 * @returns {void}
 */
export function saveSession(session) {
  saveSessionToStorage(session);
}

/**
 * Log out the current user by clearing the session from localStorage.
 * @returns {void}
 */
export function logout() {
  clearSession();
}

/**
 * Check whether the current session belongs to an admin user.
 * @returns {boolean} True if a valid (non-expired) session exists with role 'admin'.
 */
export function isAdmin() {
  const session = getSession();
  return session !== null && session.role === 'admin';
}

/**
 * Check whether the current session belongs to a regular user.
 * @returns {boolean} True if a valid (non-expired) session exists with role 'user'.
 */
export function isUser() {
  const session = getSession();
  return session !== null && session.role === 'user';
}
