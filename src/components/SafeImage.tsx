import React, { useState } from 'react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackIcon?: string;
}

/** Image that degrades to a warm paper tile if the hotlinked photo fails to load. */
export const SafeImage: React.FC<SafeImageProps> = ({ fallbackIcon = 'auto_stories', className = '', alt = '', ...rest }) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div role="img" aria-label={alt} className={`${className} flex items-center justify-center bg-gradient-to-br from-surface-container-high to-primary-container/40 text-primary/60`}>
        <span className="material-symbols-outlined text-[32px]">{fallbackIcon}</span>
      </div>
    );
  }
  return <img {...rest} alt={alt} className={className} referrerPolicy="no-referrer" loading="lazy" onError={() => setFailed(true)} />;
};
