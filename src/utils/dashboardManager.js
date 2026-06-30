/**
 * Dashboard statistics manager for the Role-Based Blog SPA.
 *
 * Aggregates user and post data from localStorage to provide a
 * quick-glance summary for the dashboard view.
 */

import { loadUsers, loadPosts } from './storage.js';

/**
 * Compute dashboard statistics.
 *
 * Loads all users and posts from storage, counts totals, and returns
 * the five most recent posts sorted by `createdAt` descending.
 *
 * @returns {{totalUsers: number, totalPosts: number, recentPosts: Array<object>}}
 *   An object containing:
 *   - `totalUsers` — the number of registered users.
 *   - `totalPosts` — the number of published posts.
 *   - `recentPosts` — up to 5 posts, newest first.
 */
export function getDashboardStats() {
  const users = loadUsers();
  const posts = loadPosts();

  const sortedPosts = posts.slice().sort((a, b) => {
    if (a.createdAt > b.createdAt) return -1;
    if (a.createdAt < b.createdAt) return 1;
    return 0;
  });

  const recentPosts = sortedPosts.slice(0, 5);

  return {
    totalUsers: users.length,
    totalPosts: posts.length,
    recentPosts,
  };
}
