/**
 * User CRUD operations for the Role-Based Blog SPA.
 *
 * Provides functions to seed the default admin, query users, create new users,
 * and delete existing users. All mutating operations are Promise-based and
 * enforce role-based access control (only admins may create or delete users).
 *
 * User schema:
 * { id: string, username: string, password: string, role: 'admin'|'user', createdAt: string }
 */

import { loadUsers, saveUsers, genUserId, now } from './storage.js';
import { validateUsername, validatePassword, validateRole } from './validators.js';
import { getSession } from './sessionManager.js';

/**
 * The default admin user ID.
 * @type {string}
 */
const DEFAULT_ADMIN_ID = '1';

/**
 * Seed the default admin user into localStorage if it does not already exist.
 *
 * If the users array is empty or missing, it is initialized with the default
 * admin. If users exist but none has id '1', the default admin is appended.
 * If a user with id '1' already exists, this function is a no-op.
 *
 * @returns {void}
 */
export function seedDefaultAdmin() {
  const users = loadUsers();

  const adminExists = users.some((u) => u.id === DEFAULT_ADMIN_ID);
  if (adminExists) {
    return;
  }

  const defaultAdmin = {
    id: DEFAULT_ADMIN_ID,
    username: 'admin',
    password: 'admin',
    role: 'admin',
    createdAt: now(),
  };

  users.push(defaultAdmin);
  saveUsers(users);
}

/**
 * Get all users from localStorage.
 *
 * @returns {Array<{id: string, username: string, password: string, role: 'admin'|'user', createdAt: string}>} The array of stored users.
 */
export function getUsers() {
  return loadUsers();
}

/**
 * Find a single user by their ID.
 *
 * @param {string} userId - The ID of the user to look up.
 * @returns {{id: string, username: string, password: string, role: 'admin'|'user', createdAt: string}|null} The matching user, or null if not found.
 */
export function getUserById(userId) {
  const users = loadUsers();
  const user = users.find((u) => u.id === userId);
  return user || null;
}

/**
 * Create a new user.
 *
 * Validates the provided username, password, and role. Checks that the
 * username is unique and that the caller has admin privileges (via the
 * current session). On success the new user is persisted to localStorage.
 *
 * @param {string} username - The desired username (3–20 alphanumeric characters).
 * @param {string} password - The desired password (4–30 characters).
 * @param {string} role - The role to assign ('admin' or 'user').
 * @returns {Promise<{status: 'success'|'error', user?: {id: string, username: string, password: string, role: 'admin'|'user', createdAt: string}, error?: string}>} The operation result.
 */
export async function createUser(username, password, role) {
  const session = getSession();
  if (!session || session.role !== 'admin') {
    return { status: 'error', error: 'Only admins can create users.' };
  }

  const usernameCheck = validateUsername(username);
  if (!usernameCheck.valid) {
    return { status: 'error', error: usernameCheck.error };
  }

  const passwordCheck = validatePassword(password);
  if (!passwordCheck.valid) {
    return { status: 'error', error: passwordCheck.error };
  }

  const roleCheck = validateRole(role);
  if (!roleCheck.valid) {
    return { status: 'error', error: roleCheck.error };
  }

  const users = loadUsers();
  const duplicate = users.some(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );
  if (duplicate) {
    return { status: 'error', error: 'Username already exists.' };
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

  return { status: 'success', user: newUser };
}

/**
 * Delete a user by their ID.
 *
 * The default admin (id '1') cannot be deleted. A user cannot delete
 * themselves. Only admins may perform deletions.
 *
 * @param {string} userId - The ID of the user to delete.
 * @returns {Promise<{status: 'success'|'error', error?: string}>} The operation result.
 */
export async function deleteUser(userId) {
  const session = getSession();
  if (!session || session.role !== 'admin') {
    return { status: 'error', error: 'Only admins can delete users.' };
  }

  if (userId === DEFAULT_ADMIN_ID) {
    return { status: 'error', error: 'Cannot delete the default admin.' };
  }

  if (userId === session.userId) {
    return { status: 'error', error: 'Cannot delete yourself.' };
  }

  const users = loadUsers();
  const index = users.findIndex((u) => u.id === userId);
  if (index === -1) {
    return { status: 'error', error: 'User not found.' };
  }

  users.splice(index, 1);
  saveUsers(users);

  return { status: 'success' };
}
