import React, { useState } from 'react';
import { PaperTheme, WriteUpPost } from '../types';
import { readAndResizeImage } from '../utils/imageUpload';
import { PAPER_THEME_STYLES } from './WriteUpPostCard';

interface Props {
  open: boolean;
  onClose: () => void;
  onPublish: (input: {
    title: string;
    content: string;
    category: string;
    tags: string[];
    image?: string;
    paperTheme: PaperTheme;
  }) => Promise<void>;
  initialTitle?: string;
  initialContent?: string;
  initialCategory?: string;
}

const POST_CATEGORIES = [
  'Personal Essay',
  'Lyric Poetry',
  'Fieldnote',
  'Reflection',
  'Book Note',
  'Literary Fiction',
  'Cultural Critique',
];

export const CreateWriteUpModal: React.FC<Props> = ({
  open,
  onClose,
  onPublish,
  initialTitle = '',
  initialContent = '',
  initialCategory = 'Personal Essay',
}) => {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [category, setCategory] = useState(initialCategory);
  const [tagsText, setTagsText] = useState('');
  const [image, setImage] = useState('');
  const [paperTheme, setPaperTheme] = useState<PaperTheme>('warm');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const resized = await readAndResizeImage(file, 960, 0.84);
      setImage(resized);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load image.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setError('Write something in your post before publishing.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const tags = tagsText
        .split(/[\s,]+/)
        .map((t) => t.replace(/^#/, '').trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 6);
      await onPublish({
        title: title.trim() || 'Untitled Reflection',
        content: content.trim(),
        category,
        tags,
        image: image || undefined,
        paperTheme,
      });
      setTitle('');
      setContent('');
      setTagsText('');
      setImage('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not publish write-up.');
    } finally {
      setBusy(false);
    }
  };

  const theme = PAPER_THEME_STYLES[paperTheme];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-surface shadow-2xl border border-outline-variant/40 p-6 space-y-5"
      >
        <div className="flex items-center justify-between border-b border-outline-variant/25 pb-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-primary">
              Publish Write-Up Post
            </span>
            <h2 className="font-display text-2xl text-on-surface">Share a Literary Post</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
          >
            <span className="material-symbols-outlined text-[19px]">close</span>
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-error-container/60 text-on-error-container text-xs font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
              Headline / Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Rain on Old Brass"
              className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant/45 px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant/45 px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
            >
              {POST_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
            Your Write-Up <span className="text-error">*</span>
          </label>
          <textarea
            rows={6}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a stanza, a micro-essay, a city observation, or an excerpt from your notebook..."
            className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant/45 px-4 py-3 font-reading text-base text-on-surface leading-relaxed focus:outline-none focus:border-primary"
          />
        </div>

        {/* Cover photo or paper theme */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
          <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/25 space-y-2.5">
            <span className="block text-xs font-semibold text-on-surface">
              Optional Cover Photo
            </span>
            {image ? (
              <div className="relative rounded-lg overflow-hidden h-28">
                <img src={image} alt="Cover preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImage('')}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              </div>
            ) : (
              <label className="flex items-center justify-center gap-2 py-3 px-4 rounded-lg border border-dashed border-outline-variant bg-surface-container-lowest text-xs font-medium text-primary hover:bg-surface-container cursor-pointer">
                <span className="material-symbols-outlined text-[18px]">add_photo_alternate</span>
                <span>Upload Photo</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/25 space-y-2.5">
            <span className="block text-xs font-semibold text-on-surface">
              Paper Card Theme {!image && '(Shown on Feed)'}
            </span>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(PAPER_THEME_STYLES) as PaperTheme[]).map((key) => {
                const item = PAPER_THEME_STYLES[key];
                const active = paperTheme === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPaperTheme(key)}
                    title={item.label}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border cursor-pointer ${
                      active
                        ? 'border-primary bg-surface-container-lowest text-on-surface ring-1 ring-primary/40'
                        : 'border-outline-variant/30 bg-surface-container-lowest/60 text-on-surface-variant'
                    }`}
                  >
                    <span className={`w-3.5 h-3.5 rounded-full border border-black/15 ${item.swatch}`} />
                    <span>{item.label.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live miniature card preview when no image */}
        {!image && content.trim() && (
          <div className={`rounded-xl p-4 border ${theme.cardBg}`}>
            <span className={`text-[10px] uppercase tracking-widest font-semibold ${theme.accent}`}>
              Preview · {category}
            </span>
            <h4 className={`font-display text-lg mt-1 ${theme.text}`}>
              {title.trim() || 'Untitled Reflection'}
            </h4>
            <p className={`font-reading text-xs mt-1 line-clamp-3 ${theme.text}`}>{content}</p>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
            Tags (optional)
          </label>
          <input
            type="text"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="morningpages, poetry, solitude"
            className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant/45 px-3.5 py-2 text-xs text-on-surface focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2 border-t border-outline-variant/25">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-medium text-on-surface-variant hover:bg-surface-container cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="px-5 py-2.5 rounded-xl bg-inverse-surface text-inverse-on-surface text-xs font-semibold shadow-sm hover:opacity-95 disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">publish</span>
            <span>{busy ? 'Publishing...' : 'Publish Post'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
