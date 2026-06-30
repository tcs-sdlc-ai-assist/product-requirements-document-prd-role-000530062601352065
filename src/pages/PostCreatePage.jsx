import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { Button } from '../components/ui/Button.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { createPost } from '../utils/postManager.js';

export default function PostCreatePage() {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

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
      const result = await createPost(title, content);
      if (result.status === 'success') {
        addToast('Post created successfully!', 'success');
        navigate(`/posts/${result.post.id}`);
      } else {
        addToast(result.error || 'Failed to create post.', 'error');
      }
    } catch (err) {
      addToast(err.message || 'An unexpected error occurred.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6">Create New Post</h1>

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
              Publish Post
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate('/dashboard')}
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
