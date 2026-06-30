import { Link } from 'react-router-dom';
import { Layout } from '../components/layout/Layout.jsx';
import { Button } from '../components/ui/Button.jsx';
import { HomeIcon } from '../components/icons/index.jsx';

export default function NotFoundPage() {
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-7xl font-semibold text-primary-600">404</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground">
          Page Not Found
        </h1>
        <p className="mt-3 max-w-sm text-sm text-foreground-muted leading-relaxed">
          The page you are looking for does not exist or has been moved.
          Head back to the home page to continue browsing.
        </p>
        <div className="mt-8">
          <Link to="/">
            <Button size="lg">
              <HomeIcon className="h-4 w-4" />
              Go Home
            </Button>
          </Link>
        </div>
      </div>
    </Layout>
  );
}
