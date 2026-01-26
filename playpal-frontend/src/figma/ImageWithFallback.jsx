import { useState } from 'react';

export function ImageWithFallback({ src, alt, className = '' }) {
  const [error, setError] = useState(false);

  if (error || !src) {
    return (
      <div className={`bg-[#f1f5f9] text-[#64748b] flex items-center justify-center ${className}`}>
        Image unavailable
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setError(true)}
      loading="lazy"
    />
  );
}