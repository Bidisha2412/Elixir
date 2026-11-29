import React, { useState } from 'react';
import { MonogramLogo } from './MonogramLogo';

interface Props { onEnter: () => void; onSkipToSanctuary: () => void; }

export const SplashScreen: React.FC<Props> = ({ onEnter, onSkipToSanctuary }) => {
  const [entering, setEntering] = useState(false);
  const handleEnter = () => { setEntering(true); setTimeout(onEnter, 280); };

  return (
    <div className={`flex flex-col w-full min-h-screen justify-between items-center px-6 py-10 md:py-14 select-none relative overflow-hidden bg-surface transition-opacity duration-300 ${entering ? 'opacity-40' : 'opacity-100'}`}>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 md:w-[440px] md:h-[440px] rounded-full bg-primary-container/15 blur-3xl pointer-events-none" />

      <div className="w-full max-w-4xl flex items-center justify-between pt-2 z-10">
        <div className="hidden md:block w-24" />
        <div className="flex items-center gap-3 mx-auto">
          <span className="w-6 h-px bg-primary/25" />
          <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-[0.25em]">Private Journal &amp; Folio</span>
          <span className="w-6 h-px bg-primary/25" />
        </div>
        <button onClick={onSkipToSanctuary} className="hidden md:inline-flex items-center gap-1 text-xs font-medium text-outline hover:text-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer">
          <span>Skip Intro</span><span className="material-symbols-outlined text-[16px]">arrow_forward</span>
        </button>
      </div>

      <div className="flex flex-col items-center justify-center my-auto w-full max-w-md z-10 text-center">
        <button type="button" onClick={handleEnter} aria-label="Enter EliXR Sanctuary"
          className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center mb-8 cursor-pointer group rounded-full">
          <div className="absolute -inset-3 rounded-full bg-primary-container/10 blur-xl pointer-events-none" />
          <div className="absolute inset-0 rounded-full border border-primary-container/30 bg-surface-container-low shadow-sm flex items-center justify-center">
            <svg className="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] pointer-events-none animate-[spin_120s_linear_infinite]" viewBox="0 0 200 200">
              <circle className="text-primary-container/45" cx="100" cy="100" fill="none" r="95" stroke="currentColor" strokeDasharray="2 4" strokeWidth="1" />
              <circle className="text-primary-container/25" cx="100" cy="100" fill="none" r="89" stroke="currentColor" strokeWidth="0.75" />
            </svg>
            <div className="relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-surface shadow-sm border border-outline-variant flex items-center justify-center p-3 transition-transform duration-500 ease-out group-hover:scale-105">
              <div className="w-full h-full rounded-full border border-primary/20 flex items-center justify-center p-2.5 bg-surface-container-lowest/70">
                <MonogramLogo className="w-full h-full object-contain drop-shadow-[0_2px_8px_rgba(117,90,42,0.18)]" />
              </div>
            </div>
          </div>
        </button>

        <div className="space-y-3">
          <h1 className="font-display text-4xl sm:text-5xl text-on-surface font-normal tracking-[0.18em] uppercase">
            Eli<span className="italic font-light text-primary">X</span>R
          </h1>
          <p className="font-reading text-lg sm:text-xl italic text-on-surface-variant">Where Thoughts Turn to Gold.</p>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2.5 text-primary/70">
          <span className="w-6 h-px bg-primary/30" />
          <span className="material-symbols-outlined text-[18px]">edit_note</span>
          <span className="w-6 h-px bg-primary/30" />
        </div>
      </div>

      <div className="w-full max-w-xs flex flex-col items-center space-y-4 z-10 text-center pb-2">
        <div className="w-12 h-px bg-primary/30" />
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-on-surface uppercase tracking-[0.14em]">Independent Literary Publication</p>
          <p className="font-reading text-sm italic text-outline">Vol. IV — Paris &amp; Kyoto</p>
        </div>
        <button type="button" onClick={handleEnter} className="px-6 py-2.5 min-h-[44px] flex flex-col items-center cursor-pointer group rounded-lg hover:bg-surface-container-low/60 transition-colors">
          <span className="text-xs text-primary tracking-[0.15em] uppercase font-semibold group-hover:text-on-surface transition-colors">Enter Sanctuary</span>
          <span className="material-symbols-outlined text-primary text-[20px] mt-1 group-hover:translate-y-0.5 transition-transform">arrow_drop_down</span>
        </button>
        <button onClick={onSkipToSanctuary} className="md:hidden text-xs text-outline hover:text-primary cursor-pointer">Skip intro</button>
      </div>
    </div>
  );
};
