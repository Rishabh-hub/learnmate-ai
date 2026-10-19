export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#185A50" />
        <path d="M8 10.5c3-1.4 5.6-1.2 8 .6v11c-2.4-1.8-5-2-8-.6z" fill="#fff" />
        <path d="M24 10.5c-3-1.4-5.6-1.2-8 .6v11c2.4-1.8 5-2 8-.6z" fill="#D7E8E3" />
        <circle cx="24" cy="8" r="2.4" fill="#F2B134" />
      </svg>
      <span className="font-display text-xl font-semibold tracking-tight">LearnMate AI</span>
    </span>
  );
}
