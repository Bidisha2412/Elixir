import React, { useState } from 'react';
import { INITIAL_PROMPTS } from '../data/initialData';
import { AuthorProfile, CuratedStory, Manuscript, ScreenId, WriteUpPost } from '../types';
import { SafeImage } from './SafeImage';
import { WriteUpPostCard } from './WriteUpPostCard';

interface Props {
  profile: AuthorProfile; manuscripts: Manuscript[]; stories: CuratedStory[]; posts: WriteUpPost[];
  onNavigate: (s: ScreenId) => void; onOpenManuscript: (id: string) => void;
  onStartPromptInStudio: (p: string) => void; onOpenStory: (s: CuratedStory) => void;
  onToggleBookmark: (id: string) => void; onNewPost: () => void;
  onTogglePostLike: (postId: string) => void; onTogglePostBookmark: (postId: string) => void;
  onAddPostComment: (postId: string, text: string) => Promise<void> | void; onDeletePost: (postId: string) => void;
  onShowToast: (m: string) => void;
}

const wordsOf = (ps: string[]) => ps.join(' ').trim().split(/\s+/).filter(Boolean).length;

export const EditorialHome: React.FC<Props> = ({
  profile, manuscripts, stories, posts, onNavigate, onOpenManuscript, onStartPromptInStudio,
  onOpenStory, onToggleBookmark, onNewPost, onTogglePostLike, onTogglePostBookmark,
  onAddPostComment, onDeletePost, onShowToast,
}) => {
  const [promptIdx, setPromptIdx] = useState(0);
  const [custom, setCustom] = useState<{ prompt: string; guidance: string; estimatedMinutes: number } | null>(null);
  const [loading, setLoading] = useState(false);

  const active = custom || INITIAL_PROMPTS[promptIdx];
  const featured = stories.find((s) => s.isFeatured) || stories[0];
  const readingList = stories.filter((s) => s.id !== featured?.id).slice(0, 3);
  const drafts = manuscripts.filter((m) => m.status === 'draft').slice(0, 3);
  const totalWords = manuscripts.reduce((a, m) => a + wordsOf(m.paragraphs), 0);
  const firstName = profile.name.split(' ')[0] || 'Writer';

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const edition = hour < 12 ? 'Morning Edition' : hour < 18 ? 'Afternoon Edition' : 'Evening Edition';
  const dateLabel = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  const refreshPrompt = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/mentor/prompt', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ previousPrompt: active.prompt }) });
      if (res.ok) {
        const d = await res.json();
        if (d.prompt) { setCustom({ prompt: d.prompt, guidance: d.guidance || 'Follow the sensory stillness of the moment.', estimatedMinutes: d.estimatedMinutes || 12 }); return; }
      }
      throw new Error('fallback');
    } catch {
      setCustom(null);
      setPromptIdx((p) => (p + 1) % INITIAL_PROMPTS.length);
    } finally { setLoading(false); }
  };

  const listenFeatured = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!featured || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(`${featured.title}. By ${featured.author}. ${featured.excerpt}`);
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
    onShowToast('Reading Curator’s Selection aloud...');
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-5 md:px-10 pt-5 pb-8">
      <section className="pb-6 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-primary">{dateLabel} · {edition}</span>
          <span className="text-[11px] font-semibold text-on-surface-variant tabular-nums">Issue Nº 42</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl text-on-surface tracking-tight mt-1 text-balance">
          {greeting}, {firstName}. <span className="italic text-secondary font-normal block sm:inline">Your words are waiting.</span>
        </h1>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        <div className="lg:col-span-7 flex flex-col gap-7">
          <section className="bg-surface-container-low rounded-xl p-5 shadow-sm border border-outline-variant/25">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2"><span className="material-symbols-outlined text-primary">wb_twilight</span><span className="text-xs text-on-surface font-semibold">Dawn Ritual</span></div>
              <span className="text-[11px] font-medium text-on-surface-variant tabular-nums">7 Dawns · {totalWords.toLocaleString()} words</span>
            </div>
            <div className="w-full bg-surface-container-highest rounded-full h-1.5 overflow-hidden mb-3"><div className="bg-primary-container h-full rounded-full w-1/2" /></div>
            <div className="flex items-center justify-between">
              <p className="font-reading text-sm italic text-on-surface-variant">“Write while the ink is still warm.”</p>
              <span className="text-[11px] text-primary uppercase font-semibold tabular-nums">Day 7 of 14</span>
            </div>
          </section>

          <section className="bg-surface-container-lowest rounded-xl p-5 sm:p-6 shadow-md border border-outline-variant/30">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container"><span className="material-symbols-outlined text-base">ink_pen</span></div>
                <span className="text-[11px] uppercase tracking-wider text-secondary font-semibold">Today’s Inscription</span>
              </div>
              <span className="text-[11px] text-on-surface-variant tabular-nums">Est. {active.estimatedMinutes} mins</span>
            </div>
            <blockquote className={`font-display text-xl sm:text-2xl text-on-surface mb-3 leading-snug transition-opacity duration-200 ${loading ? 'opacity-40' : ''}`}>{active.prompt}</blockquote>
            <p className="font-reading text-sm text-on-surface-variant mb-5 leading-relaxed">{active.guidance}</p>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => onStartPromptInStudio(active.prompt)} className="flex-1 min-h-[44px] bg-inverse-surface text-inverse-on-surface py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 shadow-sm hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer">
                <span className="material-symbols-outlined text-primary-fixed-dim text-lg">edit</span><span className="text-xs font-semibold tracking-wide">Open Studio</span>
              </button>
              <button type="button" onClick={refreshPrompt} disabled={loading} aria-label="Generate alternate prompt" title="Generate alternate prompt"
                className="w-11 h-11 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer disabled:opacity-50">
                <span className={`material-symbols-outlined text-lg ${loading ? 'animate-spin' : ''}`}>refresh</span>
              </button>
            </div>
          </section>

          {featured && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] uppercase tracking-widest text-on-surface-variant font-semibold">Curator’s Selection</span>
                <button type="button" onClick={() => onNavigate('discover')} className="text-[11px] text-primary font-semibold hover:underline cursor-pointer">Discover →</button>
              </div>
              <article onClick={() => onOpenStory(featured)} className="bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm border border-outline-variant/25 flex flex-col cursor-pointer group hover:shadow-md transition-shadow">
                <div className="relative w-full h-56 sm:h-64 overflow-hidden bg-surface-container">
                  <SafeImage src={featured.image} alt={featured.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                  <span className="absolute top-3 left-3 bg-secondary-container/95 backdrop-blur-md text-on-secondary-container text-[11px] font-semibold px-2.5 py-1 rounded shadow-sm uppercase tracking-wider">{featured.badge || 'Essay of the Day'}</span>
                  <button type="button" aria-label="Bookmark essay" onClick={(e) => { e.stopPropagation(); onToggleBookmark(featured.id); }}
                    className="absolute top-3 right-3 w-10 h-10 rounded-full bg-surface-bright/90 backdrop-blur-md flex items-center justify-center shadow-sm hover:bg-surface-bright transition-colors cursor-pointer">
                    <span className="material-symbols-outlined text-lg text-primary" style={{ fontVariationSettings: `'FILL' ${featured.bookmarked ? 1 : 0}` }}>{featured.bookmarked ? 'bookmark' : 'bookmark_border'}</span>
                  </button>
                </div>
                <div className="p-5 flex flex-col">
                  <div className="flex items-center gap-2 mb-2 text-xs text-on-surface-variant"><span>{featured.readTime}</span><span aria-hidden>·</span><span>Aesthetics &amp; Memory</span></div>
                  <h2 className="font-display text-2xl text-on-surface mb-2 leading-snug text-balance">{featured.title}</h2>
                  <p className="font-reading text-sm sm:text-base text-on-surface-variant mb-4 leading-relaxed line-clamp-3">{featured.excerpt}</p>
                  <div className="flex items-center justify-between bg-surface-container-low/60 rounded-lg px-3.5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-primary-container/30 flex items-center justify-center text-primary font-display text-xs italic font-semibold">{featured.authorInitials || 'CB'}</div>
                      <div className="flex flex-col"><span className="text-xs font-medium text-on-surface leading-tight">{featured.author}</span><span className="text-[11px] text-on-surface-variant">{featured.authorRole}</span></div>
                    </div>
                    <button type="button" onClick={listenFeatured} className="flex items-center gap-1.5 text-primary px-3 py-1.5 rounded-lg bg-surface-container text-[11px] uppercase tracking-wider font-semibold transition-colors cursor-pointer whitespace-nowrap">
                      <span className="material-symbols-outlined text-sm">headphones</span><span>Listen</span>
                    </button>
                  </div>
                </div>
              </article>
            </section>
          )}

          <section>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase tracking-widest text-on-surface-variant font-semibold">Write-Up Posts Feed</span>
                <span className="text-[11px] font-semibold text-primary tabular-nums">({posts.length})</span>
              </div>
              <button type="button" onClick={onNewPost} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer">
                <span className="material-symbols-outlined text-[16px]">add_circle</span>
                <span>Post Write-Up</span>
              </button>
            </div>
            <div className="flex flex-col gap-5">
              {posts.slice(0, 4).map((post) => (
                <WriteUpPostCard
                  key={post.id}
                  post={post}
                  currentUserId={profile.id}
                  onToggleLike={onTogglePostLike}
                  onToggleBookmark={onTogglePostBookmark}
                  onAddComment={onAddPostComment}
                  onDelete={onDeletePost}
                  onShowToast={onShowToast}
                />
              ))}
            </div>
          </section>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-7">
          <section>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase tracking-widest text-on-surface-variant font-semibold">Manuscripts in Progress</span>
                <span className="text-[11px] font-semibold text-primary tabular-nums">({drafts.length})</span>
              </div>
              <button type="button" onClick={() => onNavigate('archive')} className="text-[11px] text-primary font-semibold hover:underline cursor-pointer">View All</button>
            </div>
            <div className="flex flex-col gap-3.5">
              {drafts.map((ms) => (
                <article key={ms.id} onClick={() => onOpenManuscript(ms.id)} className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/25 hover:shadow-md transition-shadow cursor-pointer">
                  <div className="flex items-start justify-between mb-2 gap-3">
                    <div className="flex flex-col min-w-0">
                      <span className="text-[11px] text-secondary font-semibold uppercase tracking-wider">{ms.genre}</span>
                      <h3 className="font-display text-lg font-semibold text-on-surface mt-0.5 truncate">{ms.title}</h3>
                    </div>
                    <span className="material-symbols-outlined text-outline text-lg shrink-0">{ms.privacy === 'Private Draft' ? 'lock' : 'auto_awesome'}</span>
                  </div>
                  <p className="font-reading text-sm text-on-surface-variant mb-3 italic line-clamp-2">“{ms.paragraphs[0] || 'Begin writing in your studio...'}”</p>
                  <div className="flex items-center justify-between text-on-surface-variant mb-2.5 text-xs tabular-nums"><span>{wordsOf(ms.paragraphs).toLocaleString()} words · {ms.draftVersion}</span><span>{ms.updatedLabel}</span></div>
                  {typeof ms.progressPercent === 'number' && <div className="w-full bg-surface-container rounded-full h-1 overflow-hidden mb-3"><div className="bg-primary-container h-full rounded-full" style={{ width: `${ms.progressPercent}%` }} /></div>}
                  <div className="flex items-center justify-between pt-1">
                    <span className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant"><span className="material-symbols-outlined text-[15px] text-primary">auto_awesome</span>{ms.reflectionCount} mentor {ms.reflectionCount === 1 ? 'reflection' : 'reflections'}</span>
                    <span className="text-primary text-xs font-semibold flex items-center gap-1">Resume <span className="material-symbols-outlined text-sm">arrow_forward</span></span>
                  </div>
                </article>
              ))}
              {drafts.length === 0 && <p className="font-reading text-sm italic text-on-surface-variant p-4 bg-surface-container-low rounded-xl">No drafts yet — open the Studio to begin.</p>}
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] uppercase tracking-widest text-on-surface-variant font-semibold">Sanctuary Reading List</span>
              <span className="text-[11px] text-on-surface-variant tabular-nums">{readingList.length} curated</span>
            </div>
            <div className="flex flex-col gap-3">
              {readingList.map((s) => (
                <div key={s.id} onClick={() => onOpenStory(s)} className="bg-surface-container-low rounded-xl p-3.5 flex items-center gap-3.5 hover:bg-surface-container transition-colors cursor-pointer border border-outline-variant/20">
                  <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-surface-container-high"><SafeImage src={s.image} alt={s.title} className="w-full h-full object-cover" /></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-on-surface-variant mb-0.5 text-[11px]"><span className="text-secondary font-medium uppercase">{s.category}</span><span aria-hidden>·</span><span>{s.readTime}</span></div>
                    <h4 className="font-display text-sm font-semibold text-on-surface truncate leading-tight">{s.title}</h4>
                    <p className="font-reading text-xs text-on-surface-variant truncate mt-0.5">{s.author} · {s.authorRole}</p>
                  </div>
                  <button type="button" aria-label="Toggle bookmark" onClick={(e) => { e.stopPropagation(); onToggleBookmark(s.id); }} className="w-10 h-10 flex items-center justify-center shrink-0 rounded-full cursor-pointer">
                    <span className="material-symbols-outlined text-lg text-primary" style={{ fontVariationSettings: `'FILL' ${s.bookmarked ? 1 : 0}` }}>{s.bookmarked ? 'bookmark' : 'bookmark_border'}</span>
                  </button>
                </div>
              ))}
            </div>
          </section>

          <div className="text-center pt-4 pb-2"><span className="text-[10px] uppercase tracking-widest text-outline">EliXR · Printed Digitally with Care</span></div>
        </div>
      </div>
    </div>
  );
};
