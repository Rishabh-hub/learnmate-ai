import { Loader2 } from 'lucide-react';

export default function Spinner({ label = 'Loading', className = 'h-5 w-5' }) {
  return (
    <span role="status" className="inline-flex items-center">
      <Loader2 className={`animate-spin ${className}`} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
