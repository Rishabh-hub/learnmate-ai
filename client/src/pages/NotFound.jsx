import { Link } from 'react-router-dom';
import { buttonClasses } from '../components/ui/Button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="text-4xl font-semibold">Page not found</h1>
      <p className="mt-2 text-muted">The page you are looking for does not exist or has moved.</p>
      <Link to="/" className={buttonClasses('primary', 'mt-6')}>
        Go to home
      </Link>
    </div>
  );
}
