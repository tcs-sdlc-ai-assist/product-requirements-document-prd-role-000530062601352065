import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { Layout } from '../components/layout/Layout.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { login } from '../utils/authManager.js';
import { getSession } from '../utils/sessionManager.js';

export default function LoginPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (getSession() !== null) {
    return <Navigate to="/dashboard" replace />;
  }

  function validate() {
    const next = {};
    if (!username.trim()) {
      next.username = 'Username is required.';
    }
    if (!password) {
      next.password = 'Password is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      const result = await login(username.trim(), password);
      if (result.status === 'success') {
        addToast('Logged in successfully.', 'success');
        navigate('/dashboard');
      } else {
        setErrors({ form: result.error || 'Invalid credentials.' });
      }
    } catch {
      setErrors({ form: 'An unexpected error occurred. Please try again.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="flex items-center justify-center py-16">
        <Card className="w-full max-w-md">
          <h1 className="text-2xl font-semibold text-foreground text-center">
            Sign In
          </h1>
          <p className="mt-1 text-center text-sm text-foreground-muted">
            Welcome back. Enter your credentials to continue.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5" noValidate>
            {errors.form && (
              <div
                role="alert"
                className="rounded-md border border-error/30 bg-error-light px-4 py-3 text-sm text-error-foreground"
              >
                {errors.form}
              </div>
            )}

            <FormField
              label="Username"
              name="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              error={errors.username}
              required
              placeholder="Enter your username"
            />

            <FormField
              label="Password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              required
              placeholder="Enter your password"
            />

            <p className="text-xs text-foreground-muted">
              Demo: <span className="font-medium">admin</span> /{' '}
              <span className="font-medium">admin</span>
            </p>

            <Button type="submit" loading={loading} disabled={loading} className="w-full">
              Sign In
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-foreground-muted">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-medium text-primary-600 hover:text-primary-700"
            >
              Register
            </Link>
          </p>
        </Card>
      </div>
    </Layout>
  );
}
