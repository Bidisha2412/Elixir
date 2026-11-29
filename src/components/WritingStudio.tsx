import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AuthorProfile, Manuscript, PrivacyState } from '../types';
import { SafeImage } from './SafeImage';

interface Props {
  manuscript: Manuscript; profile: AuthorProfile; onUpdateManuscript: (m: Manuscript) => void;
  onPublishManuscript: (id: string) => void; onOpenMentor: () => void; onShowToast: (m: string) => void;
}

const PRIVACY: { text: PrivacyState; icon: string }[] = [
  { text: 'Private Draft', icon: 'lock' },
  { text: 'Shared with Mentor', icon: 'auto_awesome' },
  { text: 'Ready for Review', icon: 'done_all' },
];

export const WritingStudio: React.FC<Props> = ({ manuscript, profile, onUpdateManuscript, onPublishManuscript, onOpenMentor, onShowToast }) => {
  const [showCraftNote, setShowCraftNote] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [epiLoading, setEpiLoading] = useState(false);
  const [epigraph, setEpigraph] = useState<{ epigraph: string; note?: string } | null>(null);
  const [epiError, setEpiError] = useState<string | null>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  const bodyText = manuscript.paragraphs.join('\n\n');
  const wordCount = useMemo(() => `${manuscript.title} ${bodyText}`.trim().split(/\s+/).filter(Boolean).length, [manuscript.title, bodyText]);
  const readMins = Math.max(1, Math.round(wordCount / 220));
  const goal = Math.min(100, Math.max(0, Math.round((wordCount / 1500) * 100)));

  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(280, el.scrollHeight)}px`;
  }, [bodyText, profile.fontSize]);

  const update = (patch: Partial<Manuscript>) => onUpdateManuscript({ ...manuscript, updatedLabel: 'Edited just now', ...patch });

  const insert = (snippet: string, label: string) => {
    const ps = [...manuscript.paragraphs];
    const last = ps[ps.length - 1] ?? '';
    ps[ps.length - 1 < 0 ? 0 : ps.length - 1] = last ? `${last}\n\n${snippet}` : snippet;
    update({ paragraphs: ps.join('\n\n').split(/\n{2,}/) });
    onShowToast(`Added ${label} to canvas`);
  };

  const cyclePrivacy = () => {
    const i = PRIVACY.findIndex((s) => s.text === manuscript.privacy);
    const next = PRIVACY[(i + 1) % PRIVACY.length];
    onUpdateManuscript({ ...manuscript, privacy: next.text });
    onShowToast(`Manuscript status: ${next.text}`);
  };

  const genEpigraph = async () => {
    setEpiLoading(true); setEpiError(null);
    try {
      const res = await fetch('/api/mentor/epigraph', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: manuscript.title, genre: manuscript.genre, excerpt: bodyText.slice(0, 800) }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to generate epigraph');
      setEpigraph(data);
    } catch (e) {
      setEpiError(e instanceof Error ? e.message : 'Could not reach the Literary Mentor.');
    } finally { setEpiLoading(false); }
  };

  const privacyMeta = PRIVACY.find((s) => s.text === manuscript.privacy) || PRIVACY[0];
  const tools: { label: string; title: string; snippet: string; text?: string; icon?: string; cls?: string }[] = [
    { label: 'section heading', title: 'Section Heading', snippet: 'I. New Movement', text: 'H1', cls: 'text-sm text-on-surface' },
    { label: 'subheading', title: 'Subheading', snippet: '— Quiet Margin —', text: 'H2', cls: 'text-xs text-on-surface-variant' },
    { label: 'cadence pause', title: 'Insert Ellipsis Pause', snippet: '...', text: 'I', cls: 'italic text-sm text-on-surface-variant' },
    { label: 'quote', title: 'Insert Pull Quote', snippet: '“We write to keep faith with the hour.”', icon: 'format_quote' },
    { label: 'marginal note', title: 'Insert Marginal Note', snippet: '[Margin note: revisit sensory texture here]', icon: 'edit_note' },
  ];

  return (
    <div className="flex flex-col w-full relative min-w-0 pb-28">
      <section className="w-full px-5 md:px-10 py-3 bg-surface-container-lowest/80 backdrop-blur-md border-b border-outline-variant/25 sticky top-16 z-30">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined text-primary text-[16px]">check_circle</span>
            <p className="text-[11px] text-on-surface-variant truncate uppercase tracking-widest tabular-nums">Autosaved · <span className="font-semibold text-primary">{wordCount.toLocaleString()}</span> words</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={() => setSheetOpen(true)} className="h-9 px-3.5 rounded-lg bg-surface-container-high text-on-surface flex items-center gap-1.5 hover:bg-primary-container/25 transition-all cursor-pointer">
              <span className="material-symbols-outlined text-primary text-[17px]">auto_awesome</span>
              <span className="text-[11px] font-semibold uppercase tracking-wider">Mentor</span>
              {manuscript.reflectionCount > 0 && <span className="text-[11px] font-bold text-primary tabular-nums">({manuscript.reflectionCount})</span>}
            </button>
            <button type="button" onClick={() => setPublishOpen(true)} className="h-9 px-4 rounded-lg bg-inverse-surface text-inverse-on-surface text-xs font-medium flex items-center gap-1.5 hover:opacity-95 shadow-sm cursor-pointer">
              <span>{manuscript.status === 'published' ? 'Published' : 'Publish'}</span><span className="material-symbols-outlined text-[15px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </section>

      <article className="w-full max-w-[740px] mx-auto px-5 sm:px-8 pt-8 flex flex-col min-w-0">
        <div className="flex flex-wrap items-center gap-2 pb-3 text-[11px] uppercase tracking-wider">
          <span className="text-secondary font-medium">{manuscript.dateLabel}</span><span className="opacity-40" aria-hidden>·</span>
          <select aria-label="Manuscript Genre" value={manuscript.genre} onChange={(e) => update({ genre: e.target.value })} className="bg-transparent text-outline font-medium uppercase tracking-wider focus:outline-none cursor-pointer">
            {[manuscript.genre, 'Personal Essay', 'Personal Memoir', 'Lyric Poetry', 'Fieldnotes', 'Literary Criticism'].filter((g, i, a) => a.indexOf(g) === i).map((g) => <option key={g} value={g} className="text-on-surface bg-surface">{g}</option>)}
          </select>
          <span className="opacity-40" aria-hidden>·</span>
          <span className="text-primary font-semibold tabular-nums">Estimated {readMins} Min Read</span>
        </div>

        <input aria-label="Essay Title" type="text" value={manuscript.title} onChange={(e) => update({ title: e.target.value })} placeholder="Name your reflection..."
          className="w-full bg-transparent font-display text-3xl sm:text-4xl text-on-surface focus:outline-none placeholder:italic placeholder:text-outline-variant font-medium tracking-tight pb-4 pt-1" />

        <div className="w-full flex items-center gap-3 py-3 mb-5 opacity-80">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-primary-container to-transparent" />
          <div className="w-6 h-6 rounded-full bg-surface-container flex items-center justify-center"><span className="material-symbols-outlined text-primary text-[14px]">history_edu</span></div>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-primary-container to-transparent" />
        </div>

        {manuscript.highlightedPhrase && (
          <button type="button" onClick={() => setShowCraftNote((v) => !v)} className="mb-5 text-left w-full font-reading text-base sm:text-lg leading-relaxed text-on-surface bg-primary-fixed/35 hover:bg-primary-fixed/50 px-3 py-2 rounded-lg transition-colors cursor-pointer">
            <span>{manuscript.highlightedPhrase}</span>
            <span className="inline-flex items-center align-middle ml-2 text-primary text-xs font-ui font-medium"><span className="material-symbols-outlined text-[16px] mr-0.5">stylus_note</span>Craft note</span>
          </button>
        )}

        {showCraftNote && manuscript.craftNoteBody && (
          <aside className="relative mb-6 p-5 rounded-xl bg-surface-container-low shadow-sm border border-outline-variant/30">
            <div className="flex items-start justify-between gap-3 pb-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-primary-container/30 flex items-center justify-center text-primary"><span className="material-symbols-outlined text-[15px]">psychology_alt</span></div>
                <span className="text-[11px] uppercase text-primary font-semibold tracking-wider">{manuscript.craftNoteTitle || 'Craft Note'}</span>
              </div>
              <button type="button" aria-label="Dismiss note" onClick={() => setShowCraftNote(false)} className="text-outline hover:text-on-surface cursor-pointer"><span className="material-symbols-outlined text-[18px]">close</span></button>
            </div>
            <p className="font-reading text-sm text-on-surface-variant italic pl-8 pb-3 leading-relaxed">{manuscript.craftNoteBody}</p>
            <div className="flex items-center justify-between pl-8 pt-2 border-t border-outline-variant/20">
              <span className="text-[11px] text-outline">{manuscript.reflectionCount} mentor perspectives</span>
              <button type="button" onClick={onOpenMentor} className="text-xs font-medium px-3 py-1.5 rounded-lg bg-surface-container-highest text-on-surface hover:bg-primary-container/30 transition-colors cursor-pointer">Compare variations</button>
            </div>
          </aside>
        )}

        <textarea ref={areaRef} aria-label="Manuscript prose editor" value={bodyText} onChange={(e) => update({ paragraphs: e.target.value.split(/\n{2,}/) })}
          placeholder="Begin inscribing your thoughts here. Double-return creates a new paragraph..."
          className={`w-full bg-transparent font-reading ${profile.fontSize === 'generous' ? 'text-xl' : 'text-lg'} text-on-surface leading-[1.85] focus:outline-none resize-none placeholder:italic placeholder:text-outline-variant`} />

        {manuscript.image && (
          <figure className="w-full my-6 rounded-xl overflow-hidden shadow-sm bg-surface-container-high border border-outline-variant/25">
            <SafeImage src={manuscript.image} alt={manuscript.imageCaption || manuscript.title} className="w-full h-56 sm:h-64 object-cover" />
            {manuscript.imageCaption && <figcaption className="p-3 bg-surface-container text-center text-[11px] text-on-surface-variant uppercase tracking-wider">{manuscript.imageCaption}</figcaption>}
          </figure>
        )}

        {manuscript.pullQuote && (
          <div className="w-full my-5 py-6 px-5 text-center bg-surface-container-lowest rounded-xl border border-outline-variant/25">
            <p className="font-display text-xl italic text-on-surface leading-snug">{manuscript.pullQuote}</p>
            <div className="mt-3 flex items-center justify-center gap-2"><span className="h-px w-6 bg-primary-container" /><span className="text-[11px] uppercase tracking-wider text-outline">{manuscript.pullQuoteSource || manuscript.folioName}</span><span className="h-px w-6 bg-primary-container" /></div>
          </div>
        )}

        <section className="mt-6 mb-4">
          <div className="w-full p-4 rounded-xl bg-surface-container flex items-center justify-between gap-4 border border-outline-variant/25">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-surface-container-lowest flex items-center justify-center text-primary"><span className="material-symbols-outlined text-[20px]">auto_stories</span></div>
              <div className="flex flex-col"><span className="text-xs font-semibold text-on-surface">Journal Milestone</span><span className="font-reading text-xs text-on-surface-variant tabular-nums">Daily craft goal: {goal}% achieved</span></div>
            </div>
            <div className="w-28 bg-surface-container-highest h-2 rounded-full overflow-hidden"><div className="bg-primary h-full rounded-full transition-all duration-500" style={{ width: `${goal}%` }} /></div>
          </div>
        </section>
      </article>

      <div className="fixed bottom-4 left-0 right-0 z-30 px-4 pointer-events-none flex justify-center pb-safe">
        <div className="pointer-events-auto w-full max-w-[660px] rounded-2xl bg-surface-container-lowest/95 backdrop-blur-xl shadow-xl border border-outline-variant/35 p-2.5 flex flex-col gap-2">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-1">
              {tools.map((t) => (
                <button key={t.title} type="button" title={t.title} onClick={() => insert(t.snippet, t.label)} className={`w-9 h-9 rounded-lg flex items-center justify-center font-display text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer ${t.cls || ''}`}>
                  {t.icon ? <span className="material-symbols-outlined text-[18px]">{t.icon}</span> : t.text}
                </button>
              ))}
            </div>
            <button type="button" onClick={cyclePrivacy} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container text-on-surface-variant text-[11px] font-medium hover:bg-surface-container-high transition-colors cursor-pointer whitespace-nowrap">
              <span className="material-symbols-outlined text-[14px] text-secondary">{privacyMeta.icon}</span><span>{privacyMeta.text}</span>
            </button>
          </div>
          <div className="flex items-center justify-between px-1.5 pt-1.5 border-t border-surface-container-high/80">
            <div className="flex items-center gap-2 text-on-surface-variant text-[11px] uppercase tracking-wider tabular-nums"><span className="material-symbols-outlined text-[15px] text-outline">schedule</span><span>{wordCount.toLocaleString()} words · {readMins}m read</span></div>
            <button type="button" onClick={onOpenMentor} className="px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-xs font-semibold flex items-center gap-1.5 shadow-sm hover:opacity-95 active:scale-95 transition-all cursor-pointer whitespace-nowrap">
              <span className="material-symbols-outlined text-[16px]">draw</span><span>Consult Mentor</span>
            </button>
          </div>
        </div>
      </div>

      {sheetOpen && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-xs flex flex-col justify-end" onClick={() => setSheetOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[680px] mx-auto bg-surface rounded-t-3xl p-6 shadow-2xl flex flex-col max-h-[82vh] overflow-y-auto border-t border-outline-variant/40">
            <div className="w-12 h-1 rounded-full bg-outline-variant mx-auto mb-4" />
            <div className="flex items-center justify-between pb-4 border-b border-outline-variant/25">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container"><span className="material-symbols-outlined text-[19px]">neurology</span></div>
                <div><h2 className="font-display text-lg font-semibold text-on-surface">EliXR Literary Mentor</h2><p className="text-[11px] text-secondary uppercase tracking-wider">Personal Essayist Companion</p></div>
              </div>
              <button type="button" onClick={() => setSheetOpen(false)} className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"><span className="material-symbols-outlined text-[18px]">close</span></button>
            </div>
            <div className="flex flex-col gap-3.5 pt-4">
              {[
                { h: '1. Atmosphere & Rhythm', tag: 'Opening', b: 'The passage shifts from observation to introspection smoothly. Allowing a brief pause after concrete architectural textures lets the atmosphere settle before naming emotion.' },
                { h: '2. Metaphor Polish', tag: 'Acoustic Motif', b: 'Ground auditory or tactile motifs by naming specific materials—ash wood, cast iron, cotton rag, or salt air.' },
              ].map((c) => (
                <div key={c.h} className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-1.5">
                  <div className="flex items-center justify-between"><span className="text-[11px] text-primary font-bold uppercase tracking-wider">{c.h}</span><span className="text-[11px] text-outline">{c.tag}</span></div>
                  <p className="font-reading text-sm text-on-surface leading-relaxed">{c.b}</p>
                </div>
              ))}
              {epigraph && (
                <div className="p-4 rounded-xl bg-primary-fixed/35 border border-primary/25 space-y-2">
                  <p className="font-reading text-sm italic text-on-surface">“{epigraph.epigraph}”</p>
                  {epigraph.note && <p className="text-xs text-on-surface-variant">{epigraph.note}</p>}
                  <button type="button" onClick={() => { update({ pullQuote: `“${epigraph.epigraph}”`, pullQuoteSource: 'Opening Epigraph' }); setSheetOpen(false); onShowToast('Epigraph added to manuscript'); }} className="text-xs font-semibold text-primary hover:underline cursor-pointer">Insert into manuscript →</button>
                </div>
              )}
              {epiError && <p className="text-xs text-error bg-error-container/50 p-3 rounded-lg">{epiError}</p>}
              <div className="p-4 rounded-xl bg-surface-container-high/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-1">
                <span className="text-xs text-on-surface-variant font-medium">Would you like a suggested opening epigraph from Gemini?</span>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" disabled={epiLoading} onClick={genEpigraph} className="px-3.5 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer whitespace-nowrap">{epiLoading ? 'Composing...' : 'Generate Epigraph'}</button>
                  <button type="button" onClick={() => { setSheetOpen(false); onOpenMentor(); }} className="px-3.5 py-2 rounded-lg bg-inverse-surface text-inverse-on-surface text-xs font-semibold cursor-pointer whitespace-nowrap">Deep Critique</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {publishOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setPublishOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-2xl border border-outline-variant/40 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-primary">Print &amp; Circulation</span>
              <button type="button" onClick={() => setPublishOpen(false)} className="text-outline hover:text-on-surface cursor-pointer"><span className="material-symbols-outlined">close</span></button>
            </div>
            <h3 className="font-display text-2xl text-on-surface">Publish “{manuscript.title || 'Untitled Essay'}”?</h3>
            <p className="font-reading text-sm text-on-surface-variant leading-relaxed">This manuscript ({wordCount.toLocaleString()} words) will be bound into your Published Works archive under {manuscript.folioName}.</p>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setPublishOpen(false)} className="px-4 py-2 rounded-lg text-xs font-medium text-on-surface-variant hover:bg-surface-container cursor-pointer">Keep as Draft</button>
              <button type="button" onClick={() => { onPublishManuscript(manuscript.id); setPublishOpen(false); }} className="px-4 py-2 rounded-lg bg-inverse-surface text-inverse-on-surface text-xs font-semibold cursor-pointer">Publish to Folio</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
