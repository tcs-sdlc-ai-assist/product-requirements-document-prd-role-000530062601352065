import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Layout } from '../components/layout/Layout.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { getPostById, deletePost } from '../utils/postManager.js';
import { getSession } from '../utils/sessionManager.js';
import { getUserById } from '../utils/userManager.js';
import { EditIcon, DeleteIcon, ChevronLeftIcon } from '../components/icons/index.jsx';

/**
 * Formats an ISO date string into a human-readable format.
 * @param {string} iso - ISO 8601 date string.
 * @returns {string} Formatted date string.
 */
function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

export default function PostDetailPage() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [post, setPost] = useState(null);
  const [authorName, setAuthorName] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const session = getSession();

  useEffect(() => {
    const found = getPostById(postId);
    if (found) {
      setPost(found);
      const author = getUserById(found.authorId);
      setAuthorName(author ? author.username : 'Unknown');
    }
    setLoading(false);
  }, [postId]);

  const canModify =
    session &&
    post &&
    (post.authorId === session.userId || session.role === 'admin');

  async function handleDelete() {
    setDeleting(true);
    try {
      const result = await deletePost(postId);
      if (result.status === 'success') {
        addToast('Post deleted successfully.', 'success');
        navigate('/dashboard');
      } else {
        addToast(result.error || 'Failed to delete post.', 'error');
      }
    } catch (err) {
      addToast(err.message || 'An unexpected error occurred.', 'error');
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-24">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  if (!post) {
    return (
      <Layout>
        <div className="mx-auto max-w-2xl py-16 text-center">
          <h1 className="mb-2">Post not found</h1>
          <p className="mb-6 text-sm text-foreground-muted">
            The post you are looking for does not exist or has been removed.
          </p>
          <Link to="/dashboard">
            <Button variant="secondary">
              <ChevronLeftIcon className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-2xl">
        {/* Back link */}
        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-1 text-sm text-foreground-muted hover:text-foreground transition-colors duration-150 ease-out"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <Card>
          {/* Header */}
          <div className="mb-6">
            <h1 className="mb-3">{post.title}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-foreground-muted">
              <span>By {authorName}</span>
              <span>Created {formatDate(post.createdAt)}</span>
              {post.updatedAt !== post.createdAt && (
                <span>Updated {formatDate(post.updatedAt)}</span>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="prose prose-sm max-w-none whitespace-pre-wrap text-foreground leading-relaxed">
            {post.content}
          </div>

          {/* Actions */}
          {canModify && (
            <div className="mt-8 flex items-center gap-3 border-t border-border pt-6">
              <Link to={`/posts/${postId}/edit`}>
                <Button variant="secondary" size="sm">
                  <EditIcon className="h-4 w-4" />
                  Edit
                </Button>
              </Link>
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirmOpen(true)}
                loading={deleting}
              >
                <DeleteIcon className="h-4 w-4" />
                Delete
              </Button>
            </div>
          )}
        </Card>

        <ConfirmDialog
          isOpen={confirmOpen}
          onClose={() => setConfirmOpen(false)}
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
