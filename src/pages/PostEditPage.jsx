import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { Button } from '../components/ui/Button.jsx';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { getPostById, updatePost } from '../utils/postManager.js';
import { getSession } from '../utils/sessionManager.js';

export default function PostEditPage() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [unauthorized, setUnauthorized] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const session = getSession();
    const post = getPostById(postId);

    if (!post) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    if (
      session &&
      post.authorId !== session.userId &&
      session.role !== 'admin'
    ) {
      setUnauthorized(true);
      setLoading(false);
      return;
    }

    setTitle(post.title);
    setContent(post.content);
    setLoading(false);
  }, [postId]);

  /**
   * Validate form fields before submission.
   * @returns {boolean} True if the form is valid.
   */
  function validate() {
    const newErrors = {};
    if (!title.trim()) {
      newErrors.title = 'Title is required.';
    } else if (title.trim().length > 100) {
      newErrors.title = 'Title must be 100 characters or fewer.';
    }
    if (!content.trim()) {
      newErrors.content = 'Content is required.';
    } else if (content.trim().length > 1000) {
      newErrors.content = 'Content must be 1000 characters or fewer.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const result = await updatePost(postId, title, content);
      if (result.status === 'success') {
        addToast('Post updated successfully!', 'success');
        navigate(`/posts/${postId}`);
      } else {
        addToast(result.error || 'Failed to update post.', 'error');
      }
    } catch (err) {
      addToast(err.message || 'An unexpected error occurred.', 'error');
    } finally {
      setSubmitting(false);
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

  if (notFound) {
    return (
      <Layout>
        <div className="mx-auto max-w-2xl py-16 text-center">
          <h1 className="mb-2">Post not found</h1>
          <p className="mb-6 text-sm text-foreground-muted">
            The post you are trying to edit does not exist.
          </p>
          <Button variant="secondary" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
        </div>
      </Layout>
    );
  }

  if (unauthorized) {
    return (
      <Layout>
        <div className="mx-auto max-w-2xl py-16 text-center">
          <h1 className="mb-2">Unauthorized</h1>
          <p className="mb-6 text-sm text-foreground-muted">
            You do not have permission to edit this post.
          </p>
          <Button variant="secondary" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6">Edit Post</h1>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <FormField
            label="Title"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={errors.title}
            required
            placeholder="Enter post title"
          />

          <FormField
            label="Content"
            name="content"
            as="textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            error={errors.content}
            required
            placeholder="Write your post content..."
            rows={8}
          />

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" loading={submitting} disabled={submitting}>
              Save Changes
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate(`/posts/${postId}`)}
              disabled={submitting}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
