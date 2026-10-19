export default function ProgressBar({ value, label, className = '' }) {
  const percent = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={`h-2.5 w-full overflow-hidden rounded-full bg-chalk-100 ${className}`}
    >
      <div className="h-full rounded-full bg-chalk-600 transition-all duration-300" style={{ width: `${percent}%` }} />
    </div>
  );
}
