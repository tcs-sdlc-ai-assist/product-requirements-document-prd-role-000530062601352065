import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { Layout } from '../components/layout/Layout.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { getPosts } from '../utils/postManager.js';
import { getSession } from '../utils/sessionManager.js';
import { getUserById } from '../utils/userManager.js';
import {
  CrownIcon,
  BookIcon,
  UsersIcon,
  EditIcon,
  FileTextIcon,
} from '../components/icons/index.jsx';

function FeatureCard({ icon, title, description }) {
  return (
    <Card className="flex flex-col items-center text-center">
      <div className="mb-4 text-primary-600">{icon}</div>
      <h3 className="text-lg font-medium text-foreground">{title}</h3>
      <p className="mt-2 text-sm text-foreground-muted">{description}</p>
    </Card>
  );
}

FeatureCard.propTypes = {
  icon: PropTypes.element.isRequired,
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
};

function PostCard({ post, authorName }) {
  const truncated =
    post.content.length > 100
      ? post.content.slice(0, 100) + '…'
      : post.content;

  const formattedDate = new Date(post.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <Link to={`/posts/${post.id}`} className="block hover:no-underline">
      <Card className="transition-colors duration-150 ease-out hover:border-primary-300">
        <h4 className="text-base font-medium text-foreground">{post.title}</h4>
        <p className="mt-2 text-sm text-foreground-muted leading-relaxed">
          {truncated}
        </p>
        <div className="mt-4 flex items-center gap-2 text-xs text-foreground-muted">
          <span>{authorName}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.createdAt}>{formattedDate}</time>
        </div>
      </Card>
    </Link>
  );
}

PostCard.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    content: PropTypes.string.isRequired,
    authorId: PropTypes.string.isRequired,
    createdAt: PropTypes.string.isRequired,
  }).isRequired,
  authorName: PropTypes.string.isRequired,
};

const features = [
  {
    icon: <CrownIcon className="h-8 w-8" />,
    title: 'Role-Based Access',
    description:
      'Admin and user roles with fine-grained permissions for managing content and users.',
  },
  {
    icon: <EditIcon className="h-8 w-8" />,
    title: 'Blog Management',
    description:
      'Create, edit, and delete blog posts with a clean, intuitive writing experience.',
  },
  {
    icon: <UsersIcon className="h-8 w-8" />,
    title: 'Admin Dashboard',
    description:
      'A dedicated dashboard for admins to manage users, posts, and site activity.',
  },
  {
    icon: <BookIcon className="h-8 w-8" />,
    title: 'Responsive Design',
    description:
      'Fully responsive layout that looks great on desktops, tablets, and mobile devices.',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const session = getSession();
  const [latestPosts, setLatestPosts] = useState([]);
  const [authorMap, setAuthorMap] = useState({});

  useEffect(() => {
    try {
      const posts = getPosts();
      const recent = posts.slice(0, 3);
      setLatestPosts(recent);

      const map = {};
      recent.forEach((post) => {
        if (!map[post.authorId]) {
          const user = getUserById(post.authorId);
          map[post.authorId] = user ? user.username : 'Unknown';
        }
      });
      setAuthorMap(map);
    } catch {
      setLatestPosts([]);
    }
  }, []);

  return (
    <Layout>
      {/* Hero section */}
      <section className="py-16 text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">
          Welcome to BlogSPA
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-lg text-foreground-muted leading-relaxed">
          A modern, role-based blogging platform built with React. Create,
          manage, and share your stories with ease.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          {session ? (
            <Button size="lg" onClick={() => navigate('/dashboard')}>
              Dashboard
            </Button>
          ) : (
            <>
              <Button size="lg" onClick={() => navigate('/register')}>
                Get Started
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => navigate('/login')}
              >
                Sign In
              </Button>
            </>
          )}
        </div>
      </section>

      {/* Features section */}
      <section className="py-16">
        <h2 className="text-center text-3xl font-semibold text-foreground">
          Features
        </h2>
        <p className="mx-auto mt-2 max-w-md text-center text-sm text-foreground-muted">
          Everything you need to run a modern blog, right out of the box.
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {features.map((feature) => (
            <FeatureCard
              key={feature.title}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </section>

      {/* Latest Posts section */}
      <section className="py-16">
        <h2 className="text-center text-3xl font-semibold text-foreground">
          Latest Posts
        </h2>
        <p className="mx-auto mt-2 max-w-md text-center text-sm text-foreground-muted">
          Check out what the community has been writing about.
        </p>

        {latestPosts.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latestPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                authorName={authorMap[post.authorId] || 'Unknown'}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<FileTextIcon className="h-10 w-10" />}
            title="No posts yet"
            message="Be the first to share something with the community."
            action={
              session ? (
                <Button onClick={() => navigate('/posts/new')}>
                  Create Post
                </Button>
              ) : (
                <Button onClick={() => navigate('/register')}>
                  Get Started
                </Button>
              )
            }
          />
        )}
      </section>
    </Layout>
  );
}
