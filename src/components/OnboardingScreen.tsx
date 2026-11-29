import React from 'react';
import { IMAGES } from '../data/initialData';
import { MonogramLogo } from './MonogramLogo';
import { SafeImage } from './SafeImage';

interface Props { onBeginJournal: () => void; onSignInArchive: () => void; onExploreAnonymously: () => void; }

const TENETS = [
  { icon: 'ink_pen', tint: 'bg-surface-container text-primary', title: 'Distraction-Free Journaling', body: 'Write in uninterrupted deep focus without endless feeds, notifications, or algorithmic noise.' },
  { icon: 'auto_awesome', tint: 'bg-secondary-container text-secondary', title: 'Thoughtful Editorial Mentorship', body: 'An intelligent literary presence that provides prose rhythm notes while honoring your authentic voice.' },
  { icon: 'menu_book', tint: 'bg-tertiary-fixed text-tertiary', title: 'Curated Literature', body: 'Discover timeless essays, poems, and prose from quiet, discerning voices across the world.' },
];

export const OnboardingScreen: React.FC<Props> = ({ onBeginJournal, onSignInArchive, onExploreAnonymously }) => (
  <div className="flex-1 flex flex-col w-full bg-surface min-h-screen">
    <div className="w-full max-w-6xl mx-auto px-5 md:px-10 py-8 md:py-12 flex-1 flex flex-col justify-center">
      <div className="flex justify-center md:justify-start mb-8">
        <div className="inline-flex items-center gap-2.5 bg-surface-container-low px-4 py-1.5 rounded-full shadow-sm border border-outline-variant/40">
          <div className="w-6 h-6 rounded-full overflow-hidden bg-surface flex items-center justify-center p-0.5">
            <MonogramLogo className="w-full h-full object-contain" alt="EliXR Insignia" />
          </div>
          <span className="text-[11px] font-semibold uppercase text-primary tracking-widest">EliXR Sanctuary</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
          <h1 className="font-display text-4xl sm:text-5xl text-on-surface leading-[1.18] font-normal max-w-lg text-balance mb-5">
            Your thoughts deserve a place to <span className="italic text-primary">bloom</span>.
          </h1>
          <p className="font-reading text-base sm:text-lg text-on-surface-variant max-w-md leading-relaxed mb-7">
            An intimate digital sanctuary where personal essays, quiet reflections, and literary crafts are cultivated with deliberate care and an intelligent writing mentor.
          </p>
          <div className="w-full rounded-xl overflow-hidden shadow-sm relative bg-surface-container-high border border-outline-variant/30 mb-6 lg:mb-0">
            <SafeImage src={IMAGES.onboardingDesk} alt="Sunlit writing desk with open linen journal and brass fountain pen" className="w-full h-48 sm:h-64 object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex items-end p-5 pointer-events-none">
              <div className="flex items-center gap-2 text-white">
                <span className="material-symbols-outlined text-primary-fixed-dim text-base">local_florist</span>
                <span className="text-[11px] font-semibold uppercase tracking-widest">Chapter I · The Art of Solitude</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="w-full flex flex-col gap-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-semibold uppercase text-outline tracking-wider">Guiding Tenets</span>
              <span className="text-[11px] font-semibold text-primary tabular-nums">01 — 03</span>
            </div>
            {TENETS.map((t) => (
              <div key={t.title} className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/25 flex items-start gap-3.5">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${t.tint}`}><span className="material-symbols-outlined text-xl">{t.icon}</span></div>
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-semibold text-on-surface mb-0.5">{t.title}</h3>
                  <p className="font-reading text-sm text-on-surface-variant leading-relaxed">{t.body}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="w-full bg-surface-container-low px-5 py-4 rounded-xl flex items-start gap-3 border border-outline-variant/25">
            <span className="font-display text-primary text-2xl leading-none italic select-none">“</span>
            <p className="font-reading text-sm italic text-on-surface-variant flex-1 leading-relaxed">We do not write to be understood by everyone, but to remember who we were in the quiet moments.</p>
          </div>

          <div className="w-full flex flex-col gap-3">
            <button type="button" onClick={onBeginJournal} className="w-full min-h-[48px] py-3.5 px-6 rounded-lg bg-inverse-surface text-inverse-on-surface shadow-md flex items-center justify-center gap-2 group hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer">
              <span className="text-sm font-medium tracking-wide">Sign Up &amp; Begin Your Journal</span>
              <span className="material-symbols-outlined text-primary-fixed-dim text-lg transition-transform group-hover:translate-x-0.5">north_east</span>
            </button>
            <button type="button" onClick={onSignInArchive} className="w-full min-h-[48px] py-3.5 px-6 rounded-lg bg-surface-container-lowest text-on-surface border border-outline-variant/40 flex items-center justify-center hover:bg-surface-container-low active:scale-[0.99] transition-all cursor-pointer">
              <span className="text-sm font-medium">Sign In to Your Account</span>
            </button>
            <div className="flex flex-col items-center gap-1.5 pt-1 text-center">
              <button type="button" onClick={onExploreAnonymously} className="text-xs font-medium text-primary hover:underline underline-offset-4 py-1.5 px-3 cursor-pointer">Continue exploring anonymously</button>
              <div className="flex items-center gap-1.5 text-outline">
                <span className="material-symbols-outlined text-[14px]">lock</span>
                <span className="text-[11px] font-semibold tracking-widest uppercase">Unique Handle · Private Drafts</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);
