import React, { useEffect, useState } from 'react';
import { AuthorProfile, CuratedStory, ScreenId } from '../types';
import { MonogramLogo } from './MonogramLogo';
import { SafeImage } from './SafeImage';

interface Props {
  activeScreen: ScreenId; onNavigate: (s: ScreenId) => void; onNewManuscript: () => void; onNewPost: () => void;
  profile: AuthorProfile; isAuthenticated: boolean; onOpenAuth: () => void;
  readingStory: CuratedStory | null; onCloseStory: () => void; onToggleBookmark: (id: string) => void;
  toastMessage: string | null; children: React.ReactNode;
}

const NAV: { id: ScreenId; label: string; icon: string }[] = [
  { id: 'home', label: 'Sanctuary', icon: 'history_edu' },
  { id: 'discover', label: 'Discover', icon: 'explore' },
  { id: 'archive', label: 'Archive', icon: 'local_library' },
  { id: 'folio', label: 'Folio', icon: 'account_circle' },
];

const stopSpeech = () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); };

export const AppShell: React.FC<Props> = ({ activeScreen, onNavigate, onNewManuscript, onNewPost, profile, isAuthenticated, onOpenAuth, readingStory, onCloseStory, onToggleBookmark, toastMessage, children }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const isStudioOrMentor = activeScreen === 'studio' || activeScreen === 'mentor';

  const closeReader = () => { stopSpeech(); setIsSpeaking(false); onCloseStory(); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setShowNotifications(false); if (readingStory) closeReader(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleListenStory = (story: CuratedStory) => {
    if (!('speechSynthesis' in window)) return;
    if (isSpeaking) { stopSpeech(); setIsSpeaking(false); return; }
    stopSpeech();
    const u = new SpeechSynthesisUtterance(`${story.title}. By ${story.author}. ${story.fullText.join(' ')}`);
    u.rate = 0.92; u.onend = () => setIsSpeaking(false); u.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  const navBtn = (item: typeof NAV[number]) => (
    <button key={item.id} type="button" onClick={() => onNavigate(item.id)}
      className={`flex flex-col items-center justify-center w-16 h-12 transition-colors gap-0.5 cursor-pointer ${activeScreen === item.id ? 'text-primary font-semibold' : 'text-on-surface-variant hover:text-on-surface'}`}>
      <span className="material-symbols-outlined">{item.icon}</span>
      <span className="text-[10px] uppercase tracking-wider">{item.label}</span>
    </button>
  );

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-surface text-on-surface">
      <header className="fixed top-0 w-full z-40 pt-safe bg-surface/90 backdrop-blur-xl border-b border-outline-variant/25">
        <div className="max-w-7xl mx-auto h-16 px-5 md:px-10 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 shrink-0">
            {isStudioOrMentor && (
              <button type="button" aria-label="Go back" onClick={() => onNavigate(activeScreen === 'mentor' ? 'studio' : 'home')}
                className="w-10 h-10 -ml-2 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer">
                <span className="material-symbols-outlined">arrow_back_ios_new</span>
              </button>
            )}
            <button type="button" onClick={() => onNavigate('home')} className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer">
              <MonogramLogo className="h-8 w-8 object-contain" />
              <span className="font-display text-xl font-semibold text-on-surface tracking-tight">EliXR</span>
            </button>
          </div>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm font-medium text-on-surface-variant">
            {[NAV[0], NAV[1], { id: 'studio' as ScreenId, label: 'Studio', icon: '' }, NAV[2], NAV[3]].map((item) => {
              const active = activeScreen === item.id || (item.id === 'studio' && activeScreen === 'mentor');
              return (
                <button key={item.id} type="button" onClick={() => onNavigate(item.id)}
                  className={`py-1 whitespace-nowrap transition-colors border-b-2 cursor-pointer ${active ? 'text-primary border-primary font-semibold' : 'border-transparent hover:text-on-surface hover:border-outline-variant'}`}>
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0 relative">
            <button type="button" onClick={onNewPost}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/35 text-on-surface text-xs font-medium hover:bg-surface-container transition-colors whitespace-nowrap cursor-pointer">
              <span className="material-symbols-outlined text-[16px] text-primary">add_circle</span><span>New Post</span>
            </button>
            <button type="button" onClick={onNewManuscript}
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-inverse-surface text-inverse-on-surface text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer">
              <span className="material-symbols-outlined text-[16px]">edit_note</span><span>New Essay</span>
            </button>
            {isAuthenticated ? (
              <button type="button" aria-label="Open Author Folio" onClick={() => onNavigate('folio')}
                className="hidden md:inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-surface-container-low border border-outline-variant/30 hover:border-primary/40 transition-colors cursor-pointer">
                <SafeImage src={profile.avatar} alt={profile.name} className="w-7 h-7 rounded-full object-cover" fallbackIcon="person" />
                <span className="text-xs font-semibold text-on-surface">@{profile.username}</span>
              </button>
            ) : (
              <button type="button" onClick={onOpenAuth}
                className="hidden md:inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-primary hover:bg-surface-container-low cursor-pointer">
                <span>Sign In</span>
              </button>
            )}
            <button type="button" aria-label="Editorial Dispatches" onClick={() => setShowNotifications((v) => !v)}
              className="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button type="button" aria-label="Open Author Folio" onClick={() => onNavigate('folio')} className="md:hidden w-11 h-11 flex items-center justify-center cursor-pointer">
              <SafeImage src={profile.avatar} alt={profile.name} className="w-8 h-8 rounded-full object-cover ring-1 ring-primary/25" fallbackIcon="person" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-14 w-72 rounded-xl bg-surface-container-lowest shadow-xl border border-outline-variant/40 p-4 z-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-primary">Sanctuary Dispatches</span>
                  <button type="button" onClick={() => setShowNotifications(false)} className="text-outline hover:text-on-surface cursor-pointer"><span className="material-symbols-outlined text-[18px]">close</span></button>
                </div>
                <div className="space-y-2.5 text-left">
                  {[
                    { to: 'mentor' as ScreenId, t: '3 mentor reflections ready', s: 'Copenhagen Winter Light · Craft notes available' },
                    { to: 'discover' as ScreenId, t: 'Volume 12 Anthology Published', s: 'The Japanese Art of Ma · 6 essays' },
                  ].map((n) => (
                    <button key={n.t} type="button" onClick={() => { setShowNotifications(false); onNavigate(n.to); }}
                      className="w-full text-left p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer">
                      <p className="text-xs font-medium text-on-surface">{n.t}</p>
                      <p className="font-reading text-xs text-on-surface-variant mt-0.5">{n.s}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className={`flex-1 flex flex-col relative w-full pt-16 ${isStudioOrMentor ? 'pb-28 md:pb-16' : 'pb-24 md:pb-14'}`}>{children}</main>

      {!isStudioOrMentor && (
        <nav aria-label="Mobile Navigation" className="md:hidden fixed bottom-0 w-full z-40 pb-safe bg-surface/95 backdrop-blur-xl border-t border-outline-variant/25">
          <div className="flex justify-around items-center h-16 px-1">
            {navBtn(NAV[0])}{navBtn(NAV[1])}
            <button type="button" aria-label="Open Writing Studio" onClick={() => onNavigate('studio')}
              className="flex items-center justify-center w-12 h-12 rounded-full bg-surface-container-low text-primary border border-primary/20 shadow-[0_2px_8px_rgba(117,90,42,0.14)] hover:bg-surface-container transition-all -translate-y-1 cursor-pointer">
              <span className="material-symbols-outlined">edit_note</span>
            </button>
            {navBtn(NAV[2])}{navBtn(NAV[3])}
          </div>
        </nav>
      )}

      {readingStory && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6" onClick={closeReader}>
          <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl bg-surface shadow-2xl border border-outline-variant/40" onClick={(e) => e.stopPropagation()}>
            <div className="relative h-56 sm:h-64 w-full overflow-hidden">
              <SafeImage src={readingStory.image} alt={readingStory.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent pointer-events-none" />
              <button type="button" aria-label="Close reader" onClick={closeReader}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-surface-bright/90 text-on-surface flex items-center justify-center shadow-md hover:bg-surface-bright cursor-pointer">
                <span className="material-symbols-outlined">close</span>
              </button>
              <div className="absolute bottom-4 left-6 right-6 text-white pointer-events-none">
                <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-white/85 mb-1.5"><span>{readingStory.category}</span><span>·</span><span>{readingStory.readTime}</span></div>
                <h2 className="font-display text-2xl sm:text-3xl leading-snug text-balance">{readingStory.title}</h2>
              </div>
            </div>
            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-outline-variant/30">
                <div>
                  <p className="text-sm font-semibold text-on-surface">{readingStory.author}</p>
                  <p className="text-xs text-outline">{readingStory.authorRole || 'Contributing Writer'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => handleListenStory(readingStory)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container text-primary text-xs font-medium hover:bg-surface-container-high transition-colors cursor-pointer">
                    <span className="material-symbols-outlined text-[16px]">{isSpeaking ? 'stop_circle' : 'headphones'}</span><span>{isSpeaking ? 'Stop Audio' : 'Listen'}</span>
                  </button>
                  <button type="button" onClick={() => onToggleBookmark(readingStory.id)} aria-label="Toggle bookmark" className="w-10 h-10 rounded-lg bg-surface-container-low text-primary flex items-center justify-center hover:bg-surface-container transition-colors cursor-pointer">
                    <span className="material-symbols-outlined">{readingStory.bookmarked ? 'bookmark' : 'bookmark_border'}</span>
                  </button>
                </div>
              </div>
              <div className="space-y-4 font-reading text-base sm:text-lg leading-[1.8] text-on-surface">
                {readingStory.fullText.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div role="status" className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-full bg-inverse-surface text-inverse-on-surface text-xs font-medium shadow-xl flex items-center gap-2 z-50 max-w-[90vw]">
          <span className="material-symbols-outlined text-[16px] text-primary-fixed-dim">auto_awesome</span><span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
