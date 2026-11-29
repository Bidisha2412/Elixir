import React from 'react';
import { IMAGES } from '../data/initialData';

interface MonogramLogoProps { className?: string; alt?: string; }

/** Calligraphic "X" monogram: deep gold on paper themes, bright gold in Nocturne. */
export const MonogramLogo: React.FC<MonogramLogoProps> = ({ className = 'w-8 h-8 object-contain', alt = 'EliXR Monogram' }) => (
  <>
    <img src={IMAGES.logoDark} alt={alt} className={`${className} dark:hidden`} draggable={false} />
    <img src={IMAGES.logo} alt={alt} className={`${className} hidden dark:block`} draggable={false} />
  </>
);
