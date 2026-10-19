import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../ui/Spinner';

function FullPageSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center text-chalk-700">
      <Spinner className="h-7 w-7" label="Loading your account" />
    </div>
  );
}

// Signed-in students only. Others are sent to /login and returned afterwards.
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

// Login and signup pages: signed-in students go straight to the dashboard.
export function PublicOnlyRoute() {
  const { user, loading } = useAuth();

  if (loading) return <FullPageSpinner />;
  if (user) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
