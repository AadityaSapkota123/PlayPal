export function Card({ className = '', children, ...props }) {
  return (
    <div 
      className={`bg-dark-card border border-dark-border rounded-2xl overflow-hidden transition-all duration-300 hover:border-brand-500/30 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className = '', children, ...props }) {
  return <div className={`p-6 pb-4 ${className}`} {...props}>{children}</div>;
}

export function CardTitle({ className = '', children, ...props }) {
  return <h3 className={`text-xl font-bold leading-none tracking-tight text-dark-text ${className}`} {...props}>{children}</h3>;
}

export function CardContent({ className = '', children, ...props }) {
  return <div className={`p-6 pt-0 ${className}`} {...props}>{children}</div>;
}
