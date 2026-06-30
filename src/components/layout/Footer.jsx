import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-border py-6">
      <div className="mx-auto max-w-5xl px-4 text-center text-sm text-foreground-muted">
        <p>&copy; 2024 BlogSPA. All rights reserved.</p>
        <div className="mt-2 flex items-center justify-center gap-4">
          <Link
            to="/"
            className="text-foreground-muted hover:text-foreground transition-colors duration-150 ease-out text-sm"
          >
            Home
          </Link>
          <span className="text-border" aria-hidden="true">|</span>
          <Link
            to="/login"
            className="text-foreground-muted hover:text-foreground transition-colors duration-150 ease-out text-sm"
          >
            Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
