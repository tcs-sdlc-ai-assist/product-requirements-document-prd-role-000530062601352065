/**
 * Authentication manager for the Role-Based Blog SPA.
 *
 * Provides login, register, and logout functionality backed by
 * localStorage via the storage and session-manager utilities.
 */

import { loadUsers, saveUsers, genUserId, now, nowPlusHours } from './storage.js';
import { validateUsername, validatePassword } from './validators.js';
import { saveSession, logout as sessionLogout } from './sessionManager.js';

/**
 * Authenticate a user by username and password.
 *
 * Looks up the user (case-insensitive) in the stored users array,
 * compares the password in plain text, and — on success — creates a
 * 24-hour session that is persisted via the session manager.
 *
 * @param {string} username - The username to authenticate.
 * @param {string} password - The plain-text password to compare.
 * @returns {Promise<{status: 'success'|'error', error?: string}>}
 *   Resolves with `{status:'success'}` on a valid login, or
 *   `{status:'error', error}` describing the failure.
 */
export async function login(username, password) {
  try {
    if (typeof username !== 'string' || username.trim().length === 0) {
      return { status: 'error', error: 'Username is required.' };
    }
    if (typeof password !== 'string' || password.length === 0) {
      return { status: 'error', error: 'Password is required.' };
    }

    const users = loadUsers();
    const lowerUsername = username.toLowerCase();
    const user = users.find(
      (u) => u.username.toLowerCase() === lowerUsername
    );

    if (!user) {
      return { status: 'error', error: 'Invalid username or password.' };
    }

    if (user.password !== password) {
      return { status: 'error', error: 'Invalid username or password.' };
    }

    const session = {
      userId: user.id,
      username: user.username,
      role: user.role,
      expiresAt: nowPlusHours(24),
    };

    saveSession(session);

    return { status: 'success' };
  } catch (err) {
    return { status: 'error', error: err.message || 'Login failed.' };
  }
}

/**
 * Register a new user account.
 *
 * Validates the username and password, checks that the username is not
 * already taken (case-insensitive), persists the new user, and
 * automatically logs them in by creating a session.
 *
 * @param {string} username - The desired username (3–20 alphanumeric chars).
 * @param {string} password - The desired password (4–30 chars).
 * @param {'admin'|'user'} [role='user'] - The role to assign.
 * @returns {Promise<{status: 'success'|'error', error?: string}>}
 *   Resolves with `{status:'success'}` on a successful registration, or
 *   `{status:'error', error}` describing the failure.
 */
export async function register(username, password, role = 'user') {
  try {
    const usernameCheck = validateUsername(username);
    if (!usernameCheck.valid) {
      return { status: 'error', error: usernameCheck.error };
    }

    const passwordCheck = validatePassword(password);
    if (!passwordCheck.valid) {
      return { status: 'error', error: passwordCheck.error };
    }

    const users = loadUsers();
    const lowerUsername = username.toLowerCase();
    const existing = users.find(
      (u) => u.username.toLowerCase() === lowerUsername
    );

    if (existing) {
      return { status: 'error', error: 'Username is already taken.' };
    }

    const newUser = {
      id: genUserId(),
      username,
      password,
      role,
      createdAt: now(),
    };

    users.push(newUser);
    saveUsers(users);

    const session = {
      userId: newUser.id,
      username: newUser.username,
      role: newUser.role,
      expiresAt: nowPlusHours(24),
    };

    saveSession(session);

    return { status: 'success' };
  } catch (err) {
    return { status: 'error', error: err.message || 'Registration failed.' };
  }
}

/**
 * Log out the current user by clearing the active session.
 *
 * @returns {void}
 */
export function logout() {
  sessionLogout();
}
