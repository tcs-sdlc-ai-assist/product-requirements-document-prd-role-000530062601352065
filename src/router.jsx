import { createBrowserRouter } from 'react-router-dom';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import PostDetailPage from './pages/PostDetailPage.jsx';
import PostCreatePage from './pages/PostCreatePage.jsx';
import PostEditPage from './pages/PostEditPage.jsx';
import UserDashboardPage from './pages/UserDashboardPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import AdminUserManagementPage from './pages/AdminUserManagementPage.jsx';
import { RequireAuth } from './components/auth/RequireAuth.jsx';

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    path: '/dashboard',
    element: (
      <RequireAuth>
        <UserDashboardPage />
      </RequireAuth>
    ),
  },
  {
    path: '/admin',
    element: (
      <RequireAuth role="admin">
        <AdminDashboardPage />
      </RequireAuth>
    ),
  },
  {
    path: '/users',
    element: (
      <RequireAuth role="admin">
        <AdminUserManagementPage />
      </RequireAuth>
    ),
  },
  {
    path: '/posts/new',
    element: (
      <RequireAuth>
        <PostCreatePage />
      </RequireAuth>
    ),
  },
  {
    path: '/posts/:postId',
    element: (
      <RequireAuth>
        <PostDetailPage />
      </RequireAuth>
    ),
  },
  {
    path: '/posts/:postId/edit',
    element: (
      <RequireAuth>
        <PostEditPage />
      </RequireAuth>
    ),
  },
  { path: '*', element: <NotFoundPage /> },
]);
