import Spinner from './Spinner';

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const VARIANTS = {
  primary: 'bg-chalk-700 text-white hover:bg-chalk-800',
  secondary: 'border border-line bg-white text-ink hover:bg-chalk-50',
  ghost: 'text-ink hover:bg-chalk-50',
};

// Use on <Link> elements so links and buttons look identical.
export function buttonClasses(variant = 'primary', extra = '') {
  return `${BASE} ${VARIANTS[variant]} ${extra}`.trim();
}

export default function Button({
  variant = 'primary',
  loading = false,
  className = '',
  children,
  disabled,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={buttonClasses(variant, className)}
      {...props}
    >
      {loading && <Spinner className="h-4 w-4" label="Working" />}
      {children}
    </button>
  );
}
