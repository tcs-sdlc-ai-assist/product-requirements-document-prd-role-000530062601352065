import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { getPosts, deletePost } from '../utils/postManager.js';
import { getSession } from '../utils/sessionManager.js';
import {
  PlusIcon,
  EditIcon,
  DeleteIcon,
  FileTextIcon,
  CrownIcon,
} from '../components/icons/index.jsx';

/**
 * Formats an ISO date string into a short human-readable format.
 * @param {string} iso - ISO 8601 date string.
 * @returns {string} Formatted date string.
 */
function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

/**
 * Truncates a string to a maximum length and appends an ellipsis.
 * @param {string} text - The text to truncate.
 * @param {number} max - Maximum character count.
 * @returns {string} The truncated string.
 */
function truncate(text, max = 120) {
  if (!text) return '';
  if (text.length <= max) return text;
  return text.slice(0, max).trimEnd() + '…';
}

export default function UserDashboardPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const session = getSession();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadPosts = useCallback(() => {
    if (!session) {
      setPosts([]);
      setLoading(false);
      return;
    }
    const userPosts = getPosts({ userId: session.userId });
    setPosts(userPosts);
    setLoading(false);
  }, [session]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  function openDeleteConfirm(postId) {
    setDeleteTargetId(postId);
    setConfirmOpen(true);
  }

  async function handleDelete() {
    if (!deleteTargetId) return;
    setDeleting(true);
    try {
      const result = await deletePost(deleteTargetId);
      if (result.status === 'success') {
        addToast('Post deleted successfully.', 'success');
        loadPosts();
      } else {
        addToast(result.error || 'Failed to delete post.', 'error');
      }
    } catch (err) {
      addToast(err.message || 'An unexpected error occurred.', 'error');
    } finally {
      setDeleting(false);
      setDeleteTargetId(null);
    }
  }

  const isAdmin = session?.role === 'admin';

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-24">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="mb-1">My Posts</h1>
            <p className="text-sm text-foreground-muted">
              Manage your blog posts
            </p>
          </div>
          <div className="flex items-center gap-3">
            {isAdmin && (
              <Link to="/admin">
                <Button variant="secondary" size="sm">
                  <CrownIcon className="h-4 w-4" />
                  Admin Dashboard
                </Button>
              </Link>
            )}
            <Link to="/posts/new">
              <Button size="sm">
                <PlusIcon className="h-4 w-4" />
                New Post
              </Button>
            </Link>
          </div>
        </div>

        {/* Post list or empty state */}
        {posts.length === 0 ? (
          <EmptyState
            icon={<FileTextIcon className="h-10 w-10" />}
            title="No posts yet"
            message="You haven't written any posts yet. Start sharing your thoughts!"
            action={
              <Link to="/posts/new">
                <Button>
                  <PlusIcon className="h-4 w-4" />
                  Create Your First Post
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col gap-4">
            {posts.map((post) => (
              <Card key={post.id} className="transition-colors duration-150 ease-out hover:bg-surface-raised">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/posts/${post.id}`}
                      className="text-lg font-medium text-foreground hover:text-primary-600 transition-colors duration-150 ease-out"
                    >
                      {post.title}
                    </Link>
                    <p className="mt-1 text-sm text-foreground-muted leading-relaxed">
                      {truncate(post.content)}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-foreground-muted">
                      <span>Created {formatDate(post.createdAt)}</span>
                      {post.updatedAt !== post.createdAt && (
                        <span>Updated {formatDate(post.updatedAt)}</span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 items-center gap-2">
                    <Link to={`/posts/${post.id}/edit`}>
                      <Button variant="ghost" size="sm">
                        <EditIcon className="h-4 w-4" />
                        Edit
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openDeleteConfirm(post.id)}
                      disabled={deleting}
                    >
                      <DeleteIcon className="h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        <ConfirmDialog
          isOpen={confirmOpen}
          onClose={() => {
            setConfirmOpen(false);
            setDeleteTargetId(null);
          }}
          onConfirm={handleDelete}
          title="Delete Post"
          message="Are you sure you want to delete this post? This action cannot be undone."
          confirmLabel="Delete"
          variant="danger"
        />
      </div>
    </Layout>
  );
}
