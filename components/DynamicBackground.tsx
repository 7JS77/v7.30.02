'use client';

import type { ReactNode } from 'react';

export interface DynamicBackgroundProps {
  backgroundType?: 'image' | 'video';
  imageUrl?: string;
  videoUrl?: string;
  children?: ReactNode;
  overlayClass?: string;
}

export default function DynamicBackground({
  backgroundType = 'image',
  imageUrl,
  videoUrl,
  children,
  overlayClass = '',
}: DynamicBackgroundProps) {
  return (
    <div className="relative w-full">
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {backgroundType === 'image' && imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="" className="w-full h-full object-cover" />
        )}
        {backgroundType === 'video' && videoUrl && (
          <video
            src={videoUrl}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        )}
        {overlayClass && <div className={`absolute inset-0 ${overlayClass}`} />}
      </div>
      {children}
    </div>
  );
}
