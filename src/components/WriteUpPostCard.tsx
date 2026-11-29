import React, { useState } from 'react';
import { PaperTheme, WriteUpPost } from '../types';
import { SafeImage } from './SafeImage';

export const PAPER_THEME_STYLES: Record<
  PaperTheme,
  { label: string; cardBg: string; text: string; muted: string; accent: string; swatch: string }
> = {
  warm: {
    label: 'Warm Linen',
    cardBg: 'bg-gradient-to-br from-[#fffaf5] to-[#f7eadf] border-[#d9c7b5]',
    text: 'text-[#241c17]',
    muted: 'text-[#6a5c4f]',
    accent: 'text-[#755a2a]',
    swatch: 'bg-[#f7eadf]',
  },
  sepia: {
    label: 'Candlelit Sepia',
    cardBg: 'bg-gradient-to-br from-[#f6ead8] to-[#ebd6bc] border-[#ceb594]',
    text: 'text-[#2d2116]',
    muted: 'text-[#6c553c]',
    accent: 'text-[#7a4f22]',
    swatch: 'bg-[#ebd6bc]',
  },
  nocturne: {
    label: 'Nocturne Ink',
    cardBg: 'bg-gradient-to-br from-[#231d19] to-[#171310] border-[#43372f]',
    text: 'text-[#f6ede5]',
    muted: 'text-[#bfb0a2]',
    accent: 'text-[#e5c188]',
    swatch: 'bg-[#231d19]',
  },
  sage: {
    label: 'Botanical Sage',
    cardBg: 'bg-gradient-to-br from-[#eff3eb] to-[#dce4d5] border-[#bac7b0]',
    text: 'text-[#1e261b]',
    muted: 'text-[#4e5b47]',
    accent: 'text-[#446338]',
    swatch: 'bg-[#dce4d5]',
  },
  blush: {
    label: 'Rose Vellum',
    cardBg: 'bg-gradient-to-br from-[#fdf2f2] to-[#f4dede] border-[#dcbbbb]',
    text: 'text-[#2b1b1c]',
    muted: 'text-[#6e5254]',
    accent: 'text-[#87484c]',
    swatch: 'bg-[#f4dede]',
  },
};

export function formatRelativeTime(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(ms / 60_000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

interface Props {
  post: WriteUpPost;
  currentUserId?: string;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onAddComment: (postId: string, text: string) => Promise<void> | void;
  onDelete?: (postId: string) => void;
  onOpenReel?: (post: WriteUpPost) => void;
  onShowToast: (msg: string) => void;
}

export const WriteUpPostCard: React.FC<Props> = ({
  post,
  currentUserId,
  onToggleLike,
  onToggleBookmark,
  onAddComment,
  onDelete,
  onOpenReel,
  onShowToast,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const liked = currentUserId ? post.likes.includes(currentUserId) : false;
  const bookmarked = currentUserId ? post.bookmarks.includes(currentUserId) : false;
  const isOwner = Boolean(currentUserId && post.authorId === currentUserId);
  const theme = PAPER_THEME_STYLES[post.paperTheme || 'warm'] || PAPER_THEME_STYLES.warm;

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      await onAddComment(post.id, commentText.trim());
      setCommentText('');
    } finally {
      setSubmittingComment(false);
    }
  };

  const sharePost = async () => {
    try {
      await navigator.clipboard.writeText(
        `“${post.title}” by @${post.authorUsername}\n\n${post.content}\n\n— Shared from EliXR`,
      );
      onShowToast('Copied write-up to clipboard.');
    } catch {
      onShowToast('Unable to access clipboard.');
    }
  };

  return (
    <article className="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/25 overflow-hidden">
      {/* Instagram-style Post Header */}
      <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-surface-container border border-primary/20 shrink-0">
            <SafeImage
              src={post.authorAvatar}
              alt={post.authorName}
              className="w-full h-full object-cover"
              fallbackIcon="person"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-sm font-semibold text-on-surface truncate">{post.authorName}</span>
              <span className="text-xs text-primary font-medium">@{post.authorUsername}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-outline">
              <span>{post.category}</span>
              <span aria-hidden>·</span>
              <span>{formatRelativeTime(post.createdAt)}</span>
              {post.readTime && (
                <>
                  <span aria-hidden>·</span>
                  <span>{post.readTime}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {onOpenReel && (
            <button
              type="button"
              onClick={() => onOpenReel(post)}
              title="Open in Write-Up Stream"
              className="px-2.5 py-1.5 rounded-lg bg-surface-container-low text-primary text-[11px] font-semibold hover:bg-surface-container cursor-pointer flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[15px]">open_in_full</span>
              <span className="hidden sm:inline">Focus</span>
            </button>
          )}
          {isOwner && onDelete && (
            <button
              type="button"
              aria-label="Delete write-up post"
              onClick={() => onDelete(post.id)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-outline hover:text-error hover:bg-error-container/30 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">delete_outline</span>
            </button>
          )}
        </div>
      </div>

      {/* Post Visual / Typographic Card Body */}
      {post.image ? (
        <div>
          <div
            onClick={() => onOpenReel?.(post)}
            className={`relative w-full max-h-[380px] overflow-hidden bg-surface-container ${onOpenReel ? 'cursor-pointer' : ''}`}
          >
            <SafeImage src={post.image} alt={post.title} className="w-full h-72 sm:h-80 object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent pointer-events-none" />
            <div className="absolute bottom-4 left-5 right-5 text-white pointer-events-none">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-white/80 block mb-1">
                {post.category}
              </span>
              <h3 className="font-display text-2xl leading-snug text-balance">{post.title}</h3>
            </div>
          </div>
          <div className="px-4 sm:px-5 pt-4 pb-2">
            <p
              className={`font-reading text-sm sm:text-base text-on-surface leading-relaxed whitespace-pre-line ${
                expanded ? '' : 'line-clamp-4'
              }`}
            >
              {post.content}
            </p>
            {post.content.length > 220 && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="text-xs font-semibold text-primary hover:underline mt-1.5 cursor-pointer"
              >
                {expanded ? 'Show less' : 'Read full write-up'}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="px-4 sm:px-5 pb-2">
          <div
            onClick={() => onOpenReel?.(post)}
            className={`rounded-xl p-5 sm:p-6 border ${theme.cardBg} ${onOpenReel ? 'cursor-pointer' : ''}`}
          >
            <span className={`text-[10px] font-semibold uppercase tracking-widest ${theme.accent} block mb-2`}>
              {post.category}
            </span>
            <h3 className={`font-display text-2xl leading-snug mb-3 ${theme.text}`}>{post.title}</h3>
            <p
              className={`font-reading text-sm sm:text-base leading-[1.8] whitespace-pre-line ${theme.text} ${
                expanded ? '' : 'line-clamp-6'
              }`}
            >
              {post.content}
            </p>
            {post.content.length > 280 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded((v) => !v);
                }}
                className={`text-xs font-semibold mt-2 hover:underline cursor-pointer ${theme.accent}`}
              >
                {expanded ? 'Show less' : 'Read full write-up'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Tags */}
      {post.tags.length > 0 && (
        <div className="px-4 sm:px-5 pt-2 flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-surface-container-low text-primary"
            >
              #{tag.replace(/^#/, '')}
            </span>
          ))}
        </div>
      )}

      {/* Instagram-style Action Bar */}
      <div className="px-4 sm:px-5 py-3 mt-1 flex items-center justify-between border-t border-outline-variant/20">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onToggleLike(post.id)}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              liked ? 'text-error' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span
              className="material-symbols-outlined text-[21px]"
              style={{ fontVariationSettings: `'FILL' ${liked ? 1 : 0}` }}
            >
              favorite
            </span>
            <span className="tabular-nums">{post.likes.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setCommentsOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">chat_bubble</span>
            <span className="tabular-nums">{post.comments.length}</span>
          </button>

          <button
            type="button"
            onClick={sharePost}
            aria-label="Share write-up"
            className="inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant hover:text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">share</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onToggleBookmark(post.id)}
          aria-label="Save write-up"
          className={`inline-flex items-center gap-1 text-xs font-semibold cursor-pointer ${
            bookmarked ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span
            className="material-symbols-outlined text-[21px]"
            style={{ fontVariationSettings: `'FILL' ${bookmarked ? 1 : 0}` }}
          >
            bookmark
          </span>
        </button>
      </div>

      {/* Comments Drawer */}
      {commentsOpen && (
        <div className="px-4 sm:px-5 py-3.5 bg-surface-container-low/65 border-t border-outline-variant/20 space-y-3">
          {post.comments.length === 0 ? (
            <p className="font-reading text-xs italic text-outline">
              No reflections yet. Leave the first marginal note below.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
              {post.comments.map((c) => (
                <div key={c.id} className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-full overflow-hidden bg-surface-container shrink-0 mt-0.5">
                    <SafeImage
                      src={c.authorAvatar}
                      alt={c.authorName}
                      className="w-full h-full object-cover"
                      fallbackIcon="person"
                    />
                  </div>
                  <div className="flex-1 min-w-0 bg-surface-container-lowest rounded-xl px-3 py-2 border border-outline-variant/20">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-on-surface">
                        {c.authorName}{' '}
                        <span className="text-primary font-normal">@{c.authorUsername}</span>
                      </span>
                      <span className="text-[10px] text-outline">{formatRelativeTime(c.createdAt)}</span>
                    </div>
                    <p className="font-reading text-xs text-on-surface-variant mt-0.5 leading-relaxed">
                      {c.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={submitComment} className="flex items-center gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a thoughtful comment..."
              className="flex-1 rounded-xl bg-surface-container-lowest border border-outline-variant/40 px-3.5 py-2 text-xs text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={submittingComment || !commentText.trim()}
              className="px-3.5 py-2 rounded-xl bg-inverse-surface text-inverse-on-surface text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              Post
            </button>
          </form>
        </div>
      )}
    </article>
  );
};
