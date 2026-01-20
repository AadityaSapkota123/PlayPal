export function Input({ className = '', ...props }) {
  const base = 'flex h-12 w-full rounded-xl border border-dark-border bg-dark-bg/50 px-4 py-2 text-sm text-dark-text transition-all duration-200 placeholder:text-dark-muted focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500/50 disabled:cursor-not-allowed disabled:opacity-50';
  return <input className={`${base} ${className}`} {...props} />;
}
