import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/layout/Layout.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { StatusBadge } from '../components/ui/StatusBadge.jsx';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.jsx';
import { getDashboardStats } from '../utils/dashboardManager.js';
import { UsersIcon, FileTextIcon, PlusIcon } from '../components/icons/index.jsx';

/**
 * Truncate a string to a maximum length, appending an ellipsis if needed.
 * @param {string} text
 * @param {number} max
 * @returns {string}
 */
function truncate(text, max) {
  if (!text) return '';
  return text.length > max ? text.slice(0, max) + '…' : text;
}

/**
 * Format an ISO date string to a readable locale date.
 * @param {string} iso
 * @returns {string}
 */
function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const data = getDashboardStats();
      setStats(data);
    } catch {
      setStats({ totalUsers: 0, totalPosts: 0, recentPosts: [] });
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <Layout>
      <div className="space-y-10">
        {/* Page heading */}
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Overview of your blog at a glance.
          </p>
        </div>

        {loading ? (
          <LoadingSpinner size="lg" className="py-20" />
        ) : (
          <>
            {/* KPI cards */}
            <section aria-label="Key statistics">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Total Users */}
                <Card className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-primary-100 text-primary-600 dark:bg-primary-900 dark:text-primary-300">
                    <UsersIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-3xl font-semibold text-foreground">
                      {stats?.totalUsers ?? 0}
                    </p>
                    <p className="text-sm text-foreground-muted">Total Users</p>
                  </div>
                </Card>

                {/* Total Posts */}
                <Card className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-primary-100 text-primary-600 dark:bg-primary-900 dark:text-primary-300">
                    <FileTextIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-3xl font-semibold text-foreground">
                      {stats?.totalPosts ?? 0}
                    </p>
                    <p className="text-sm text-foreground-muted">Total Posts</p>
                  </div>
                </Card>
              </div>
            </section>

            {/* Recent Posts */}
            <section aria-label="Recent posts">
              <h2 className="mb-4 text-lg font-semibold text-foreground">
                Recent Posts
              </h2>

              {stats?.recentPosts?.length > 0 ? (
                <div className="space-y-3">
                  {stats.recentPosts.map((post) => (
                    <Link
                      key={post.id}
                      to={`/posts/${post.id}`}
                      className="block rounded-md border border-border bg-surface p-4 transition-colors duration-150 ease-out hover:bg-surface-raised"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-medium text-foreground">
                            {post.title}
                          </h3>
                          <p className="mt-1 text-xs text-foreground-muted">
                            {truncate(post.content, 120)}
                          </p>
                        </div>
                        <StatusBadge status="default" className="shrink-0">
                          {formatDate(post.createdAt)}
                        </StatusBadge>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <Card>
                  <div className="flex flex-col items-center py-8 text-center">
                    <FileTextIcon className="mb-3 h-8 w-8 text-foreground-muted" />
                    <p className="text-sm text-foreground-muted">
                      No posts yet. Create your first post to get started.
                    </p>
                  </div>
                </Card>
              )}
            </section>

            {/* Quick Actions */}
            <section aria-label="Quick actions">
              <h2 className="mb-4 text-lg font-semibold text-foreground">
                Quick Actions
              </h2>
              <div className="flex flex-wrap gap-3">
                <Link to="/users">
                  <Button variant="primary" size="md">
                    <PlusIcon className="h-4 w-4" />
                    Create User
                  </Button>
                </Link>
                <Link to="/posts/new">
                  <Button variant="secondary" size="md">
                    <PlusIcon className="h-4 w-4" />
                    New Post
                  </Button>
                </Link>
                <Link to="/users">
                  <Button variant="ghost" size="md">
                    <UsersIcon className="h-4 w-4" />
                    Manage Users
                  </Button>
                </Link>
              </div>
            </section>
          </>
        )}
      </div>
    </Layout>
  );
}
