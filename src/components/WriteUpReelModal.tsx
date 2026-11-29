import React, { useEffect, useState } from 'react';
import { WriteUpPost } from '../types';
import { SafeImage } from './SafeImage';
import { PAPER_THEME_STYLES, formatRelativeTime } from './WriteUpPostCard';

interface Props {
  items: WriteUpPost[];
  initialIndex: number;
  currentUserId?: string;
  onClose: () => void;
  onToggleLike: (post: WriteUpPost) => void;
  onToggleBookmark: (post: WriteUpPost) => void;
  onAddComment: (postId: string, text: string) => Promise<void> | void;
  onInspireInStudio: (post: WriteUpPost) => void;
  onShowToast: (msg: string) => void;
}

export const WriteUpReelModal: React.FC<Props> = ({
  items,
  initialIndex,
  currentUserId,
  onClose,
  onToggleLike,
  onToggleBookmark,
  onAddComment,
  onInspireInStudio,
  onShowToast,
}) => {
  const [index, setIndex] = useState(Math.max(0, Math.min(initialIndex, items.length - 1)));
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [speaking, setSpeaking] = useState(false);

  const post = items[index];

  const stopAudio = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  useEffect(() => {
    setIndex(Math.max(0, Math.min(initialIndex, items.length - 1)));
  }, [initialIndex, items.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopAudio();
        onClose();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        stopAudio();
        setCommentsOpen(false);
        setIndex((i) => Math.min(items.length - 1, i + 1));
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        stopAudio();
        setCommentsOpen(false);
        setIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      stopAudio();
      window.removeEventListener('keydown', onKey);
    };
  }, [items.length, onClose]);

  if (!post) return null;

  const theme = PAPER_THEME_STYLES[post.paperTheme || 'warm'] || PAPER_THEME_STYLES.warm;
  const liked = currentUserId ? post.likes.includes(currentUserId) : false;
  const bookmarked = currentUserId ? post.bookmarks.includes(currentUserId) : false;

  const go = (delta: number) => {
    stopAudio();
    setCommentsOpen(false);
    setIndex((i) => Math.max(0, Math.min(items.length - 1, i + delta)));
  };

  const toggleAudio = () => {
    if (!('speechSynthesis' in window)) {
      onShowToast('Speech playback is not supported in this browser.');
      return;
    }
    if (speaking) {
      stopAudio();
      return;
    }
    stopAudio();
    const utterance = new SpeechSynthesisUtterance(`${post.title}. By ${post.authorName}. ${post.content}`);
    utterance.rate = 0.9;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await onAddComment(post.id, commentText.trim());
    setCommentText('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      onClick={() => {
        stopAudio();
        onClose();
      }}
    >
      <div
        className="relative w-full max-w-2xl flex items-center gap-3 sm:gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Main Reel Card */}
        <div
          className={`flex-1 rounded-3xl shadow-2xl border overflow-hidden flex flex-col max-h-[88vh] ${
            post.image ? 'bg-surface border-outline-variant/40' : `${theme.cardBg}`
          }`}
        >
          {/* Top Bar */}
          <div
            className={`px-5 py-3.5 flex items-center justify-between border-b ${
              post.image ? 'border-outline-variant/25 bg-surface/95' : 'border-black/10'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full overflow-hidden bg-surface-container border border-primary/25 shrink-0">
                <SafeImage
                  src={post.authorAvatar}
                  alt={post.authorName}
                  className="w-full h-full object-cover"
                  fallbackIcon="person"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={`text-sm font-semibold truncate ${post.image ? 'text-on-surface' : theme.text}`}>
                    {post.authorName}
                  </span>
                  <span className={`text-xs ${post.image ? 'text-primary' : theme.accent}`}>
                    @{post.authorUsername}
                  </span>
                </div>
                <p className={`text-[11px] truncate ${post.image ? 'text-outline' : theme.muted}`}>
                  {post.suggestionReason || `${post.category} · ${formatRelativeTime(post.createdAt)}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`text-[11px] font-semibold tabular-nums px-2.5 py-1 rounded-full ${
                  post.image ? 'bg-surface-container text-on-surface-variant' : 'bg-black/10 text-current'
                }`}
              >
                {index + 1} / {items.length}
              </span>
              <button
                type="button"
                aria-label="Close write-up reel"
                onClick={() => {
                  stopAudio();
                  onClose();
                }}
                className="w-9 h-9 rounded-full bg-black/15 hover:bg-black/25 flex items-center justify-center cursor-pointer"
              >
                <span className={`material-symbols-outlined text-[20px] ${post.image ? 'text-on-surface' : theme.text}`}>
                  close
                </span>
              </button>
            </div>
          </div>

          {/* Scrollable Write-Up Content */}
          <div className="flex-1 overflow-y-auto">
            {post.image && (
              <div className="relative h-56 sm:h-64 w-full overflow-hidden">
                <SafeImage src={post.image} alt={post.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </div>
            )}

            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[11px] font-semibold uppercase tracking-widest ${
                    post.image ? 'text-primary' : theme.accent
                  }`}
                >
                  {post.isAiSuggested ? 'Curated Write-Up Suggestion' : 'Community Write-Up'} · {post.category}
                </span>
                {post.readTime && (
                  <span className={`text-[11px] ${post.image ? 'text-outline' : theme.muted}`}>
                    {post.readTime}
                  </span>
                )}
              </div>

              <h2
                className={`font-display text-2xl sm:text-3xl leading-snug ${
                  post.image ? 'text-on-surface' : theme.text
                }`}
              >
                {post.title}
              </h2>

              <div
                className={`font-reading text-base sm:text-lg leading-[1.85] whitespace-pre-line ${
                  post.image ? 'text-on-surface' : theme.text
                }`}
              >
                {post.content}
              </div>

              {post.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {post.tags.map((t) => (
                    <span
                      key={t}
                      className={`text-[11px] px-2.5 py-0.5 rounded-full ${
                        post.image ? 'bg-surface-container-low text-primary' : 'bg-black/10'
                      }`}
                    >
                      #{t.replace(/^#/, '')}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Comment Drawer (for community posts) */}
          {commentsOpen && (
            <div className="p-4 bg-surface/95 text-on-surface border-t border-outline-variant/30 space-y-3 max-h-56 overflow-y-auto">
              {post.isAiSuggested ? (
                <p className="font-reading text-xs italic text-on-surface-variant">
                  This is a Gemini-curated literary suggestion. Click “Write Response” to compose your own post inspired by it!
                </p>
              ) : (
                <>
                  {post.comments.length === 0 ? (
                    <p className="font-reading text-xs italic text-outline">No comments yet. Start the dialogue.</p>
                  ) : (
                    post.comments.map((c) => (
                      <div key={c.id} className="text-xs bg-surface-container-low rounded-lg px-3 py-2">
                        <span className="font-semibold">{c.authorName}</span>{' '}
                        <span className="text-primary">@{c.authorUsername}</span>
                        <p className="font-reading text-on-surface-variant mt-0.5">{c.text}</p>
                      </div>
                    ))
                  )}
                  <form onSubmit={submitComment} className="flex gap-2">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Write a reflection..."
                      className="flex-1 rounded-lg bg-surface-container-lowest border border-outline-variant/40 px-3 py-1.5 text-xs focus:outline-none focus:border-primary"
                    />
                    <button
                      type="submit"
                      disabled={!commentText.trim()}
                      className="px-3 py-1.5 rounded-lg bg-inverse-surface text-inverse-on-surface text-xs font-semibold cursor-pointer"
                    >
                      Post
                    </button>
                  </form>
                </>
              )}
            </div>
          )}

          {/* Bottom Reel Controls */}
          <div
            className={`px-4 sm:px-5 py-3 flex items-center justify-between gap-2 border-t ${
              post.image ? 'bg-surface border-outline-variant/25 text-on-surface' : `border-black/10 ${theme.text}`
            }`}
          >
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onToggleLike(post)}
                className="inline-flex items-center gap-1 text-xs font-semibold cursor-pointer hover:opacity-80"
              >
                <span
                  className={`material-symbols-outlined text-[21px] ${liked ? 'text-error' : ''}`}
                  style={{ fontVariationSettings: `'FILL' ${liked ? 1 : 0}` }}
                >
                  favorite
                </span>
                <span className="tabular-nums">{post.likes.length}</span>
              </button>

              <button
                type="button"
                onClick={() => setCommentsOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold cursor-pointer hover:opacity-80"
              >
                <span className="material-symbols-outlined text-[20px]">chat_bubble</span>
                <span className="tabular-nums">{post.comments.length}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleBookmark(post)}
                className="inline-flex items-center gap-1 text-xs font-semibold cursor-pointer hover:opacity-80"
              >
                <span
                  className="material-symbols-outlined text-[21px]"
                  style={{ fontVariationSettings: `'FILL' ${bookmarked ? 1 : 0}` }}
                >
                  bookmark
                </span>
              </button>

              <button
                type="button"
                onClick={toggleAudio}
                className="inline-flex items-center gap-1 text-xs font-semibold cursor-pointer hover:opacity-80"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {speaking ? 'stop_circle' : 'volume_up'}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  onClose();
                  onInspireInStudio(post);
                }}
                className="px-3 py-1.5 rounded-lg bg-inverse-surface text-inverse-on-surface text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">edit_note</span>
                <span>Write Response</span>
              </button>
            </div>
          </div>
        </div>

        {/* Vertical Reels Prev / Next Rail */}
        <div className="flex flex-col items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => go(-1)}
            aria-label="Previous write-up"
            className="w-11 h-11 rounded-full bg-surface-container-lowest/90 text-on-surface shadow-lg flex items-center justify-center disabled:opacity-35 hover:scale-105 transition-transform cursor-pointer"
          >
            <span className="material-symbols-outlined">keyboard_arrow_up</span>
          </button>
          <button
            type="button"
            disabled={index >= items.length - 1}
            onClick={() => go(1)}
            aria-label="Next write-up"
            className="w-11 h-11 rounded-full bg-surface-container-lowest/90 text-on-surface shadow-lg flex items-center justify-center disabled:opacity-35 hover:scale-105 transition-transform cursor-pointer"
          >
            <span className="material-symbols-outlined">keyboard_arrow_down</span>
          </button>
        </div>
      </div>
    </div>
  );
};
