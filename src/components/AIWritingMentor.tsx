import React, { useEffect, useMemo, useState } from 'react';
import { DEFAULT_MENTOR_ANALYSIS } from '../data/initialData';
import { AuthorProfile, Manuscript, MentorAnalysis } from '../types';

interface Props {
  manuscript: Manuscript; profile: AuthorProfile; onUpdateManuscript: (m: Manuscript) => void; onBackToStudio: () => void; onShowToast: (m: string) => void;
}

export const AIWritingMentor: React.FC<Props> = ({ manuscript, profile, onUpdateManuscript, onBackToStudio, onShowToast }) => {
  const [idx, setIdx] = useState(manuscript.paragraphs.length > 1 ? 1 : 0);
  const [analysis, setAnalysis] = useState<MentorAnalysis>(DEFAULT_MENTOR_ANALYSIS);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [applied, setApplied] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);

  const safeIdx = Math.min(idx, Math.max(0, manuscript.paragraphs.length - 1));
  const passage = manuscript.paragraphs[safeIdx] || '';
  const words = useMemo(() => passage.trim().split(/\s+/).filter(Boolean).length, [passage]);

  useEffect(() => () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }, []);

  const lengths = useMemo(() => {
    const raw = (manuscript.paragraphs.join(' ') || passage).split(/[.!?]+/).map((s) => s.trim().split(/\s+/).filter(Boolean).length).filter((n) => n > 0).slice(0, 6);
    return raw.length ? raw : [12, 31, 16, 28, 8, 22];
  }, [manuscript.paragraphs, passage]);
  const maxLen = Math.max(20, ...lengths);

  const analyze = async () => {
    if (!passage.trim()) { onShowToast('Add a passage in the Writing Studio first.'); return; }
    setBusy(true); setError(null); setApplied(null);
    try {
      const res = await fetch('/api/mentor/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: manuscript.title, genre: manuscript.genre, passage, fullText: manuscript.paragraphs.join('\n\n'), sensibility: { pacing: profile.pacing, critiqueTone: profile.critiqueTone } }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Unable to reach Literary Mentor.');
      const D = DEFAULT_MENTOR_ANALYSIS;
      setAnalysis({
        resonanceLabel: d.resonanceLabel || 'High Resonance', voiceAssessment: d.voiceAssessment || D.voiceAssessment,
        targetPhrase: d.targetPhrase || passage.split(' ').slice(0, 4).join(' '), suggestedPhrase: d.suggestedPhrase || 'with quiet clarity',
        tuningRationale: d.tuningRationale || 'deepens rhythmic balance.', sensoryTitle: d.sensoryTitle || 'Deepen Sensory Texture',
        sensorySubtitle: d.sensorySubtitle || 'Tactile grounding', sensoryPrompt: d.sensoryPrompt || D.sensoryPrompt,
        sensorySeeds: Array.isArray(d.sensorySeeds) && d.sensorySeeds.length ? d.sensorySeeds : D.sensorySeeds,
        metaphorTitle: d.metaphorTitle || 'Unpack Central Motif', metaphorSubtitle: d.metaphorSubtitle || 'Thematic tension',
        metaphorQuestion: d.metaphorQuestion || D.metaphorQuestion,
        marginaliaPrompts: Array.isArray(d.marginaliaPrompts) && d.marginaliaPrompts.length ? d.marginaliaPrompts : D.marginaliaPrompts,
      });
      onShowToast('Gemini Literary Mentor has attuned to your passage.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to consult the Literary Mentor at this moment.');
    } finally { setBusy(false); }
  };

  const patchParagraph = (text: string) => {
    const ps = [...manuscript.paragraphs]; ps[safeIdx] = text;
    onUpdateManuscript({ ...manuscript, paragraphs: ps, updatedLabel: 'Edited just now' });
  };

  const apply = () => {
    if (!analysis.targetPhrase || !analysis.suggestedPhrase) return;
    if (passage.includes(analysis.targetPhrase)) {
      patchParagraph(passage.replace(analysis.targetPhrase, analysis.suggestedPhrase));
      onShowToast(`Adopted: “${analysis.suggestedPhrase}”`);
    } else {
      onShowToast('That phrase is no longer in this paragraph — analyze again for a fresh suggestion.');
      return;
    }
    setAnalysis((a) => ({ ...a, targetPhrase: a.suggestedPhrase }));
    setApplied(analysis.suggestedPhrase);
  };

  const insertPrompt = (text: string) => {
    onUpdateManuscript({ ...manuscript, paragraphs: [...manuscript.paragraphs, `[Marginalia Prompt: ${text}]`], updatedLabel: 'Edited just now' });
    onShowToast('Inserted marginalia prompt into your manuscript.');
  };

  const insertSeed = (seed: string) => { patchParagraph(`${passage.replace(/\s+$/, '')} — ${seed.toLowerCase()}.`); onShowToast(`Wove “${seed}” into passage.`); };

  const listen = () => {
    if (!('speechSynthesis' in window)) { onShowToast('Speech is not supported in this browser.'); return; }
    if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(passage); u.rate = 0.88; u.onend = () => setSpeaking(false); u.onerror = () => setSpeaking(false);
    setSpeaking(true); window.speechSynthesis.speak(u);
  };

  const phrase = applied || analysis.targetPhrase;
  const highlighted = () => {
    if (!phrase || !passage.includes(phrase)) return <>“{passage}”</>;
    const i = passage.indexOf(phrase);
    return <>“{passage.slice(0, i)}<span className={`px-1.5 py-0.5 rounded font-medium ${applied ? 'bg-primary-fixed/70 text-on-primary-fixed' : 'bg-secondary-fixed/60 text-on-surface'}`}>{phrase}</span>{passage.slice(i + phrase.length)}”</>;
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-5 md:px-10 pt-4 pb-12">
      <div className="pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-outline-variant/25">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-surface-container-high text-primary"><span className="material-symbols-outlined text-[15px]">ink_pen</span></span>
            <span className="text-[11px] font-semibold text-primary tracking-widest uppercase">EliXR Literary Mentor · Attuned ({profile.critiqueTone})</span>
          </div>
          <div className="flex flex-wrap items-baseline gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-on-surface">{manuscript.title || 'Untitled Reflection'}</h1>
            <span className="font-reading text-sm text-secondary italic">{manuscript.folioName}</span>
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button type="button" onClick={onBackToStudio} className="px-3.5 py-2 rounded-lg bg-surface-container-low text-on-surface text-xs font-medium hover:bg-surface-container cursor-pointer">Back to Studio</button>
          <button type="button" disabled={busy} onClick={analyze} className="px-4 py-2 rounded-lg bg-inverse-surface text-inverse-on-surface text-xs font-semibold flex items-center gap-1.5 shadow-sm hover:opacity-95 disabled:opacity-50 cursor-pointer">
            <span className={`material-symbols-outlined text-[16px] text-primary-fixed-dim ${busy ? 'animate-spin' : ''}`}>{busy ? 'progress_activity' : 'auto_awesome'}</span>
            <span>{busy ? 'Contemplating...' : 'Analyze Passage with Gemini'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-4 rounded-xl bg-error-container/60 text-on-error-container text-sm flex items-center justify-between gap-4">
          <span>{error}</span><button type="button" onClick={() => setError(null)} className="text-xs font-semibold underline shrink-0 cursor-pointer">Dismiss</button>
        </div>
      )}

      {manuscript.paragraphs.length > 1 && (
        <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <span className="text-[11px] uppercase tracking-wider text-outline shrink-0">Contemplate:</span>
          {manuscript.paragraphs.map((_, i) => (
            <button key={i} type="button" onClick={() => { setIdx(i); setApplied(null); }} className={`px-3 py-1 rounded-lg text-xs font-medium shrink-0 cursor-pointer tabular-nums ${safeIdx === i ? 'bg-primary text-on-primary' : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'}`}>Paragraph {i + 1}</button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-5">
        <div className="lg:col-span-7 flex flex-col gap-5">
          <section className="bg-surface-container-lowest rounded-xl p-5 sm:p-6 shadow-sm border border-outline-variant/25">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5"><span className="material-symbols-outlined text-primary text-[18px]">format_quote</span><span className="text-[11px] font-semibold text-secondary uppercase tracking-wider">Passage in Contemplation</span></div>
              <span className="text-xs text-outline tabular-nums">Paragraph {safeIdx + 1} of {manuscript.paragraphs.length}</span>
            </div>
            <div className="pl-4 py-1 border-l-2 border-primary-container"><p className="font-reading text-lg text-on-surface leading-relaxed">{passage ? highlighted() : <span className="italic text-outline">This paragraph is empty — write something in the Studio first.</span>}</p></div>
            <div className="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between text-secondary text-xs">
              <div className="flex items-center gap-2 tabular-nums"><span>{words} words</span><span aria-hidden>·</span><span>{profile.pacing} pacing</span></div>
              <button type="button" onClick={listen} className="flex items-center gap-1.5 text-primary hover:text-on-surface py-1.5 px-3 rounded-lg bg-surface-container-low font-medium cursor-pointer"><span className="material-symbols-outlined text-[16px]">{speaking ? 'stop_circle' : 'volume_up'}</span><span>{speaking ? 'Stop cadence' : 'Listen cadence'}</span></button>
            </div>
          </section>

          <section className="bg-surface-container rounded-xl p-5 sm:p-6 shadow-sm border border-outline-variant/30">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary"><span className="material-symbols-outlined text-[18px]">auto_awesome</span></div>
                <div><h2 className="font-display text-lg font-semibold text-on-surface leading-snug">Editorial Voice &amp; Rhythm</h2><p className="text-xs text-secondary">Elena Vance · Senior Prose Reader</p></div>
              </div>
              <span className="text-[11px] text-primary uppercase font-semibold tracking-wider">{analysis.resonanceLabel}</span>
            </div>
            <p className="font-reading text-base text-on-surface-variant leading-relaxed mb-4">{analysis.voiceAssessment}</p>
            <div className="bg-surface-container-lowest/90 rounded-xl p-4 mb-4 border border-outline-variant/25">
              <div className="flex items-center gap-1.5 mb-1.5"><span className="material-symbols-outlined text-primary text-[16px]">tips_and_updates</span><span className="text-[11px] text-primary uppercase tracking-wider font-semibold">Tuning Suggestion</span></div>
              <p className="font-reading text-sm sm:text-base text-on-surface leading-relaxed">Consider refining <span className="italic text-secondary line-through">“{analysis.targetPhrase}”</span> to <span className="font-semibold text-primary">“{analysis.suggestedPhrase}”</span> — {analysis.tuningRationale}</p>
            </div>
            <div className="flex items-center gap-3">
              <button type="button" onClick={apply} className="flex-1 min-h-[44px] py-2.5 px-4 rounded-lg bg-inverse-surface text-inverse-on-surface text-xs font-semibold flex items-center justify-center gap-1.5 hover:opacity-95 active:scale-[0.99] shadow-sm cursor-pointer"><span className="material-symbols-outlined text-[18px]">check</span><span>Apply Suggestion</span></button>
              <button type="button" onClick={() => { setApplied(null); onShowToast('Preserved your original phrasing.'); }} className="min-h-[44px] py-2.5 px-4 rounded-lg bg-surface-container-high text-on-surface-variant text-xs font-semibold hover:bg-surface-container-highest active:scale-[0.99] cursor-pointer">Keep Original</button>
            </div>
          </section>

          <div className="bg-surface-container-high/70 rounded-xl p-4 flex items-center gap-3.5 border border-outline-variant/25">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary"><span className="material-symbols-outlined text-[22px]">verified_user</span></div>
            <div><h4 className="text-xs font-semibold text-on-surface uppercase tracking-wider">Your Voice is Sovereign</h4><p className="font-reading text-xs sm:text-sm text-secondary leading-snug mt-0.5">EliXR never rewrites your authentic cadence without your conscious, deliberate consent.</p></div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="flex items-center justify-between"><h3 className="font-display text-xl font-semibold text-on-surface">Inquiry &amp; Exploration</h3><span className="text-[11px] font-semibold text-secondary uppercase tracking-wider">3 Modules</span></div>

          <div className="bg-surface-container-low rounded-xl p-5 shadow-sm border border-outline-variant/25">
            <div className="flex items-start gap-3"><div className="w-9 h-9 rounded-lg bg-secondary-container flex items-center justify-center text-on-secondary-container shrink-0"><span className="material-symbols-outlined text-[19px]">flare</span></div><div><h4 className="font-display text-base font-semibold text-on-surface leading-tight">{analysis.sensoryTitle}</h4><p className="text-xs text-secondary">{analysis.sensorySubtitle}</p></div></div>
            <p className="mt-3 font-reading text-sm text-on-surface-variant leading-relaxed">{analysis.sensoryPrompt}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {analysis.sensorySeeds.map((s) => <button key={s} type="button" onClick={() => insertSeed(s)} title="Weave into active paragraph" className="text-xs px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-primary transition-colors cursor-pointer">+ {s}</button>)}
            </div>
          </div>

          <div className="bg-surface-container-low rounded-xl p-5 shadow-sm border border-outline-variant/25">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2.5"><div className="w-9 h-9 rounded-lg bg-primary-fixed flex items-center justify-center text-on-primary-fixed"><span className="material-symbols-outlined text-[19px]">waves</span></div><div><h4 className="font-display text-base font-semibold text-on-surface leading-tight">Cadence &amp; Sentence Flow</h4><p className="text-xs text-secondary">Live syllabic &amp; word pacing</p></div></div>
              <span className="text-[10px] text-primary uppercase font-semibold tracking-wider">Rhythmic Wave</span>
            </div>
            <div className="bg-surface-container-lowest rounded-lg p-3 border border-outline-variant/20">
              <div className="flex items-center justify-between text-secondary mb-2"><span className="text-[10px] font-semibold uppercase tracking-wider">Rhythm Matrix</span><span className="text-[11px] text-outline">Sentence word lengths</span></div>
              <svg className="w-full h-14 text-primary-container" fill="none" viewBox="0 0 280 48">
                <line stroke="currentColor" strokeDasharray="3 3" strokeOpacity="0.25" x1="0" x2="280" y1="24" y2="24" />
                {lengths.map((len, i) => {
                  const h = Math.max(8, Math.round((len / maxLen) * 36));
                  const longest = len === Math.max(...lengths);
                  return <rect key={i} x={14 + i * 44} y={44 - h} width="26" height={h} rx="3" fill={longest ? 'var(--color-primary)' : 'currentColor'} fillOpacity={longest ? 1 : 0.42} />;
                })}
              </svg>
              <div className="flex items-center justify-between text-secondary mt-1.5 tabular-nums text-[11px]">{lengths.map((len, i) => <span key={i}>S{i + 1} ({len}w)</span>)}</div>
            </div>
          </div>

          <div className="bg-surface-container-low rounded-xl p-5 shadow-sm border border-outline-variant/25">
            <div className="flex items-start gap-3"><div className="w-9 h-9 rounded-lg bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed shrink-0"><span className="material-symbols-outlined text-[19px]">explore</span></div><div><h4 className="font-display text-base font-semibold text-on-surface leading-tight">{analysis.metaphorTitle}</h4><p className="text-xs text-secondary">{analysis.metaphorSubtitle}</p></div></div>
            <p className="mt-2.5 font-reading text-sm text-on-surface-variant leading-relaxed">{analysis.metaphorQuestion}</p>
          </div>

          <section>
            <div className="flex items-center justify-between mb-2.5"><div className="flex items-center gap-1.5"><span className="material-symbols-outlined text-primary text-[18px]">lightbulb</span><h3 className="font-display text-lg font-semibold text-on-surface">Marginalia Prompts</h3></div><span className="text-[11px] text-secondary uppercase tracking-wider">For Next Paragraph</span></div>
            <div className="grid grid-cols-1 gap-2.5">
              {analysis.marginaliaPrompts.map((m, i) => (
                <div key={i} className="bg-surface-container-lowest rounded-xl p-4 shadow-sm border border-outline-variant/25 flex items-start gap-3">
                  <span className="font-display text-xl text-primary-container leading-none select-none tabular-nums">{i + 1}</span>
                  <div className="flex-1 min-w-0"><p className="font-reading text-sm text-on-surface leading-relaxed">{m.prompt}</p><span className="inline-block mt-1 text-[11px] text-secondary">{m.effect}</span></div>
                  <button type="button" title="Insert into manuscript" onClick={() => insertPrompt(m.prompt)} className="shrink-0 w-9 h-9 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high flex items-center justify-center cursor-pointer"><span className="material-symbols-outlined text-[18px]">add_notes</span></button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
