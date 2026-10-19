import { Link } from 'react-router-dom';
import Logo from '../ui/Logo';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen flex-col items-center px-4 py-10">
      <Link to="/" aria-label="LearnMate AI home">
        <Logo />
      </Link>
      <div className="mt-10 w-full max-w-md rounded-xl border border-line bg-white p-6 sm:p-8">
        <h1 className="text-3xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-muted">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </div>
      <p className="mt-6 text-sm text-muted">{footer}</p>
    </div>
  );
}
