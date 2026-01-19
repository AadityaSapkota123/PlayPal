export function Button({ children, className = '', variant = 'default', size = 'default', ...props }) {
  const base = 'inline-flex items-center justify-center rounded-xl text-sm font-semibold transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-brand-500/50';
  
  const variants = {
    default: 'bg-brand-500 text-white hover:bg-brand-600 hover:shadow-neon shadow-sm',
    outline: 'border-2 border-dark-border text-dark-text hover:bg-white/5 hover:border-brand-500/50',
    ghost: 'text-dark-text hover:bg-white/5',
    danger: 'bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white',
    accent: 'bg-brand-accent text-dark-bg hover:opacity-90 shadow-neon'
  };

  const sizes = {
    default: 'h-11 px-6',
    sm: 'h-9 px-4 text-xs',
    lg: 'h-14 px-8 text-base',
    icon: 'h-10 w-10'
  };

  return (
    <button 
      className={`${base} ${variants[variant] || variants.default} ${sizes[size] || sizes.default} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
}
