import { AlertTriangle, Info } from 'lucide-react';

const STYLES = {
  error: { box: 'border-danger/30 bg-danger/5', icon: AlertTriangle, color: 'text-danger' },
  info: { box: 'border-line bg-chalk-50', icon: Info, color: 'text-chalk-700' },
  warning: { box: 'border-marigold-500/40 bg-marigold-400/10', icon: AlertTriangle, color: 'text-marigold-500' },
};

export default function Alert({ type = 'info', children, className = '' }) {
  const { box, icon: Icon, color } = STYLES[type];
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`flex items-start gap-3 rounded-lg border p-3 text-sm ${box} ${className}`}>
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${color}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
