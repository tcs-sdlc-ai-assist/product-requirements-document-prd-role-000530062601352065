import { useState, useCallback, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { getSession } from '../../utils/sessionManager.js';
import { logout } from '../../utils/authManager.js';
import { Avatar } from '../ui/Avatar.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';
import {
  HomeIcon,
  LoginIcon,
  LogoutIcon,
  PlusIcon,
  UsersIcon,
  MenuIcon,
  XIcon,
} from '../icons/index.jsx';

function NavLink({ to, active, children, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={clsx(
        'inline-flex items-center gap-1.5 text-sm transition-colors duration-150 ease-out',
        active
          ? 'font-medium text-foreground'
          : 'text-foreground-muted hover:text-foreground'
      )}
      aria-current={active ? 'page' : undefined}
    >
      {children}
    </Link>
  );
}

NavLink.propTypes = {
  to: PropTypes.string.isRequired,
  active: PropTypes.bool,
  children: PropTypes.node.isRequired,
  onClick: PropTypes.func,
};

export function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const session = getSession();

  const isActive = useCallback(
    (path) => location.pathname === path,
    [location.pathname]
  );

  function handleLogout() {
    logout();
    setDrawerOpen(false);
    navigate('/');
  }

  function closeDrawer() {
    setDrawerOpen(false);
  }

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  const isAdmin = session?.role === 'admin';

  const desktopLinks = (
    <>
      <NavLink to="/" active={isActive('/')}>
        <HomeIcon className="h-4 w-4" />
        Home
      </NavLink>

      {!session && (
        <>
          <NavLink to="/login" active={isActive('/login')}>
            <LoginIcon className="h-4 w-4" />
            Login
          </NavLink>
          <NavLink to="/register" active={isActive('/register')}>
            Register
          </NavLink>
        </>
      )}

      {session && (
        <>
          <NavLink to="/dashboard" active={isActive('/dashboard')}>
            Dashboard
          </NavLink>
          {isAdmin && (
            <>
              <NavLink to="/admin" active={isActive('/admin')}>
                Admin
              </NavLink>
              <NavLink to="/users" active={isActive('/users')}>
                <UsersIcon className="h-4 w-4" />
                Users
              </NavLink>
            </>
          )}
          <NavLink to="/posts/new" active={isActive('/posts/new')}>
            <PlusIcon className="h-4 w-4" />
            New Post
          </NavLink>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-sm text-foreground-muted hover:text-foreground transition-colors duration-150 ease-out"
          >
            <LogoutIcon className="h-4 w-4" />
            Logout
          </button>
        </>
      )}
    </>
  );

  const mobileLinks = (
    <nav className="flex flex-col gap-4 p-6">
      <NavLink to="/" active={isActive('/')} onClick={closeDrawer}>
        <HomeIcon className="h-5 w-5" />
        Home
      </NavLink>

      {!session && (
        <>
          <NavLink to="/login" active={isActive('/login')} onClick={closeDrawer}>
            <LoginIcon className="h-5 w-5" />
            Login
          </NavLink>
          <NavLink to="/register" active={isActive('/register')} onClick={closeDrawer}>
            Register
          </NavLink>
        </>
      )}

      {session && (
        <>
          <NavLink to="/dashboard" active={isActive('/dashboard')} onClick={closeDrawer}>
            Dashboard
          </NavLink>
          {isAdmin && (
            <>
              <NavLink to="/admin" active={isActive('/admin')} onClick={closeDrawer}>
                Admin
              </NavLink>
              <NavLink to="/users" active={isActive('/users')} onClick={closeDrawer}>
                <UsersIcon className="h-5 w-5" />
                Users
              </NavLink>
            </>
          )}
          <NavLink to="/posts/new" active={isActive('/posts/new')} onClick={closeDrawer}>
            <PlusIcon className="h-5 w-5" />
            New Post
          </NavLink>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-sm text-foreground-muted hover:text-foreground transition-colors duration-150 ease-out text-left"
          >
            <LogoutIcon className="h-5 w-5" />
            Logout
          </button>
        </>
      )}
    </nav>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        {/* Brand */}
        <Link
          to="/"
          className="text-lg font-semibold text-foreground tracking-tight hover:text-foreground"
        >
          BlogSPA
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 md:flex">
          {desktopLinks}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {session && <Avatar role={session.role} size="sm" />}
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="rounded-md p-2 text-foreground hover:bg-surface-raised transition-colors duration-150 ease-out md:hidden"
          >
            <MenuIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile drawer overlay */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-sm md:hidden"
          onClick={closeDrawer}
          aria-hidden="true"
        />
      )}

      {/* Mobile drawer */}
      <div
        className={clsx(
          'fixed top-0 right-0 z-50 h-full w-64 bg-surface border-l border-border shadow-lg transition-transform duration-150 ease-out md:hidden',
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        )}
        role="dialog"
        aria-modal={drawerOpen ? 'true' : undefined}
        aria-label="Navigation menu"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <span className="text-sm font-medium text-foreground">Menu</span>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close menu"
            className="rounded-md p-1.5 text-foreground hover:bg-surface-raised transition-colors duration-150 ease-out"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        {mobileLinks}
      </div>
    </header>
  );
}
