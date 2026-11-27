import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { FALLBACK_IMAGE } from '../../lib/products/defaultCatalog.ts';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  fallbackLabel?: string;
  containerClassName?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  fallbackLabel,
  className = '',
  containerClassName = '',
  ...rest
}) => {
  const [failedPrimary, setFailedPrimary] = useState(false);
  const [failedFallback, setFailedFallback] = useState(false);

  const effectiveSrc = !failedPrimary && src ? src : FALLBACK_IMAGE;

  if (failedFallback) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#ECEAE4] dark:bg-neutral-800 text-[#6B6A66] dark:text-neutral-400 p-4 text-center ${containerClassName} ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-6 h-6 mb-2 opacity-60" strokeWidth={1.5} />
        <span className="text-xs font-medium tracking-wide">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={effectiveSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (!failedPrimary && src !== FALLBACK_IMAGE) {
          setFailedPrimary(true);
        } else {
          setFailedFallback(true);
        }
      }}
      className={className}
      {...rest}
    />
  );
};
