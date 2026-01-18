export function Badge({ className = '', variant = 'default', children, ...props }) {
  const base = 'inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-bold transition-colors';
  
  const variants = {
    default: 'bg-brand-500/10 text-brand-500 border border-brand-500/20',
    outline: 'border border-dark-border text-dark-muted',
    accent: 'bg-brand-accent/10 text-brand-accent border border-brand-accent/20',
    success: 'bg-green-500/10 text-green-500 border border-green-500/20',
    danger: 'bg-red-500/10 text-red-500 border border-red-500/20',
  };

  return (
    <span className={`${base} ${variants[variant] || variants.default} ${className}`} {...props}>
      {children}
    </span>
  );
}
