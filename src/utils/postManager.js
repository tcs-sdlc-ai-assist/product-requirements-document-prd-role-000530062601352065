/**
 * Post CRUD manager for the Role-Based Blog SPA.
 *
 * Provides create, read, update, and delete operations for blog posts,
 * backed by localStorage via the storage utilities. All mutating
 * operations require an active session and enforce ownership rules.
 */

import { loadPosts, savePosts, genPostId, now } from './storage.js';
import { validateTitle, validateContent } from './validators.js';
import { getSession } from './sessionManager.js';

/**
 * Create a new blog post.
 *
 * Validates the title and content, verifies that the caller has an
 * active session, builds the post object, appends it to the stored
 * posts array, and returns the created post.
 *
 * @param {string} title - The post title (1–100 chars after trim).
 * @param {string} content - The post body (1–1000 chars after trim).
 * @returns {Promise<{status: 'success'|'error', post?: object, error?: string}>}
 *   Resolves with `{status:'success', post}` on success, or
 *   `{status:'error', error}` describing the failure.
 */
export async function createPost(title, content) {
  try {
    const titleCheck = validateTitle(title);
    if (!titleCheck.valid) {
      return { status: 'error', error: titleCheck.error };
    }

    const contentCheck = validateContent(content);
    if (!contentCheck.valid) {
      return { status: 'error', error: contentCheck.error };
    }

    const session = getSession();
    if (!session) {
      return { status: 'error', error: 'You must be logged in to create a post.' };
    }

    const timestamp = now();
    const post = {
      id: genPostId(),
      title: title.trim(),
      content: content.trim(),
      authorId: session.userId,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    const posts = loadPosts();
    posts.push(post);
    savePosts(posts);

    return { status: 'success', post };
  } catch (err) {
    return { status: 'error', error: err.message || 'Failed to create post.' };
  }
}

/**
 * Update an existing blog post.
 *
 * Validates the new title and content, verifies the caller's session,
 * locates the post by ID, checks ownership (author or admin), and
 * persists the changes.
 *
 * @param {string} postId - The ID of the post to update.
 * @param {string} title - The new title (1–100 chars after trim).
 * @param {string} content - The new body (1–1000 chars after trim).
 * @returns {Promise<{status: 'success'|'error', post?: object, error?: string}>}
 *   Resolves with `{status:'success', post}` on success, or
 *   `{status:'error', error}` describing the failure.
 */
export async function updatePost(postId, title, content) {
  try {
    const titleCheck = validateTitle(title);
    if (!titleCheck.valid) {
      return { status: 'error', error: titleCheck.error };
    }

    const contentCheck = validateContent(content);
    if (!contentCheck.valid) {
      return { status: 'error', error: contentCheck.error };
    }

    const session = getSession();
    if (!session) {
      return { status: 'error', error: 'You must be logged in to update a post.' };
    }

    const posts = loadPosts();
    const postIndex = posts.findIndex((p) => p.id === postId);

    if (postIndex === -1) {
      return { status: 'error', error: 'Post not found.' };
    }

    const post = posts[postIndex];

    if (post.authorId !== session.userId && session.role !== 'admin') {
      return { status: 'error', error: 'You do not have permission to update this post.' };
    }

    post.title = title.trim();
    post.content = content.trim();
    post.updatedAt = now();

    posts[postIndex] = post;
    savePosts(posts);

    return { status: 'success', post };
  } catch (err) {
    return { status: 'error', error: err.message || 'Failed to update post.' };
  }
}

/**
 * Delete a blog post by ID.
 *
 * Verifies the caller's session, locates the post, checks ownership
 * (author or admin), and removes it from the stored array.
 *
 * @param {string} postId - The ID of the post to delete.
 * @returns {Promise<{status: 'success'|'error', error?: string}>}
 *   Resolves with `{status:'success'}` on success, or
 *   `{status:'error', error}` describing the failure.
 */
export async function deletePost(postId) {
  try {
    const session = getSession();
    if (!session) {
      return { status: 'error', error: 'You must be logged in to delete a post.' };
    }

    const posts = loadPosts();
    const postIndex = posts.findIndex((p) => p.id === postId);

    if (postIndex === -1) {
      return { status: 'error', error: 'Post not found.' };
    }

    const post = posts[postIndex];

    if (post.authorId !== session.userId && session.role !== 'admin') {
      return { status: 'error', error: 'You do not have permission to delete this post.' };
    }

    posts.splice(postIndex, 1);
    savePosts(posts);

    return { status: 'success' };
  } catch (err) {
    return { status: 'error', error: err.message || 'Failed to delete post.' };
  }
}

/**
 * Retrieve posts, optionally filtered by author.
 *
 * Loads all posts from storage, applies an optional userId filter, and
 * returns them sorted by `createdAt` descending (newest first).
 *
 * @param {{userId?: string}} [filter] - Optional filter object.
 * @param {string} [filter.userId] - When provided, only posts whose
 *   `authorId` matches this value are returned.
 * @returns {Array<object>} The (possibly filtered) posts array, sorted
 *   newest-first.
 */
export function getPosts(filter) {
  let posts = loadPosts();

  if (filter && filter.userId) {
    posts = posts.filter((p) => p.authorId === filter.userId);
  }

  posts.sort((a, b) => {
    if (a.createdAt > b.createdAt) return -1;
    if (a.createdAt < b.createdAt) return 1;
    return 0;
  });

  return posts;
}

/**
 * Retrieve a single post by its ID.
 *
 * @param {string} postId - The ID of the post to look up.
 * @returns {object|null} The matching post object, or `null` if not found.
 */
export function getPostById(postId) {
  const posts = loadPosts();
  const post = posts.find((p) => p.id === postId);
  return post || null;
}
