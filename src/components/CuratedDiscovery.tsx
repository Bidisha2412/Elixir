import React, { useEffect, useMemo, useState } from 'react';
import { IMAGES, INITIAL_DISCOVER_BOOKS, MA_ANTHOLOGY_ESSAYS } from '../data/initialData';
import {
  AuthorProfile,
  CuratedStory,
  DiscoveredBook,
  SavedBook,
  VoiceAuthor,
  WriteUpPost,
} from '../types';
import { SafeImage } from './SafeImage';
import { PAPER_THEME_STYLES, WriteUpPostCard } from './WriteUpPostCard';
import { WriteUpReelModal } from './WriteUpReelModal';

interface Props {
  profile: AuthorProfile;
  stories: CuratedStory[];
  posts: WriteUpPost[];
  authors: VoiceAuthor[];
  onOpenStory: (s: CuratedStory) => void;
  onToggleBookmark: (id: string) => void;
  onToggleFollow: (id: string) => void;
  onTogglePostLike: (postId: string) => void;
  onTogglePostBookmark: (postId: string) => void;
  onAddPostComment: (postId: string, text: string) => Promise<void> | void;
  onDeletePost: (postId: string) => void;
  onSaveBook: (book: SavedBook) => void;
  onNewPost: () => void;
  onInspireInStudio: (post: WriteUpPost) => void;
  onShowToast: (m: string) => void;
}

const CATEGORIES = [
  'All Curations',
  'Personal Essays',
  'Literary Fiction',
  'Poetry & Prose',
  'Cultural Critique',
  'The Craft of Writing',
];
const POEM =
  'Three Stanzas for an Autumn Afternoon, by Silvia Reyes. The afternoon light tilts across the floorboards, measuring what we kept and what we surrendered to the pale whisper of the turning sycamores.';

export const CuratedDiscovery: React.FC<Props> = ({
  profile,
  stories,
  posts,
  authors,
  onOpenStory,
  onToggleBookmark,
  onToggleFollow,
  onTogglePostLike,
  onTogglePostBookmark,
  onAddPostComment,
  onDeletePost,
  onSaveBook,
  onNewPost,
  onInspireInStudio,
  onShowToast,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All Curations');
  const [anthologyOpen, setAnthologyOpen] = useState(false);
  const [reciting, setReciting] = useState(false);
  const [shortFirst, setShortFirst] = useState(false);

  // Live Books from Web + Gemini
  const [books, setBooks] = useState<DiscoveredBook[]>(INITIAL_DISCOVER_BOOKS);
  const [bookQuery, setBookQuery] = useState('');
  const [booksSource, setBooksSource] = useState('EliXR Literary Index');
  const [booksLoading, setBooksLoading] = useState(false);

  // Write-Up Reels (suggested + community)
  const [aiWriteUps, setAiWriteUps] = useState<WriteUpPost[]>([]);
  const [reelsLoading, setReelsLoading] = useState(false);
  const [reelIndex, setReelIndex] = useState<number | null>(null);
  const [localLikes, setLocalLikes] = useState<Record<string, boolean>>({});
  const [localBookmarks, setLocalBookmarks] = useState<Record<string, boolean>>({});

  useEffect(() => () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }, []);

  const fetchBooks = async (searchText?: string) => {
    setBooksLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchText?.trim()) params.set('q', searchText.trim());
      if (profile.preferences?.length) params.set('preferences', profile.preferences.join(','));
      if (profile.hobbies?.length) params.set('hobbies', profile.hobbies.join(','));

      const res = await fetch(`/api/discover/books?${params.toString()}`);
      const data = (await res.json()) as { books?: DiscoveredBook[]; usedSource?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not fetch books.');
      if (Array.isArray(data.books) && data.books.length > 0) {
        setBooks(data.books);
        setBooksSource(data.usedSource || 'Gemini Literary Index');
      }
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Showing curated bookshelf.');
    } finally {
      setBooksLoading(false);
    }
  };

  const curateWriteUpReels = async (searchText?: string) => {
    setReelsLoading(true);
    try {
      const res = await fetch('/api/discover/writeups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferences: profile.preferences,
          hobbies: profile.hobbies,
          query: searchText ?? query,
        }),
      });
      const data = (await res.json()) as { writeups?: WriteUpPost[]; error?: string };
      if (!res.ok) throw new Error(data.error || 'Unable to curate write-up suggestions.');
      if (Array.isArray(data.writeups) && data.writeups.length > 0) {
        setAiWriteUps(data.writeups);
        onShowToast('Gemini curated fresh write-up suggestions for your stream.');
      }
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Showing community write-ups.');
    } finally {
      setReelsLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
    curateWriteUpReels('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reelStream = useMemo(() => {
    const q = query.trim().toLowerCase();
    const combined = [...aiWriteUps, ...posts].map((p) => {
      if (!p.isAiSuggested) return p;
      const uid = profile.id || 'guest';
      return {
        ...p,
        likes: localLikes[p.id] ? [uid] : p.likes,
        bookmarks: localBookmarks[p.id] ? [uid] : p.bookmarks,
      };
    });
    if (!q) return combined;
    return combined.filter((p) =>
      [p.title, p.content, p.authorName, p.authorUsername, p.category, ...p.tags].some((f) =>
        f.toLowerCase().includes(q),
      ),
    );
  }, [aiWriteUps, posts, query, localLikes, localBookmarks, profile.id]);

  const filteredStories = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = stories.filter(
      (s) =>
        (category === 'All Curations' || s.category === category) &&
        (!q || [s.title, s.author, s.excerpt, s.category].some((f) => f.toLowerCase().includes(q))),
    );
    return shortFirst ? [...list].sort((a, b) => parseInt(a.readTime) - parseInt(b.readTime)) : list;
  }, [stories, query, category, shortFirst]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter(
      (p) =>
        !q ||
        [p.title, p.content, p.authorName, p.authorUsername, p.category, ...p.tags].some((f) =>
          f.toLowerCase().includes(q),
        ),
    );
  }, [posts, query]);

  const recite = () => {
    if (!('speechSynthesis' in window)) {
      onShowToast('Speech is not supported in this browser.');
      return;
    }
    if (reciting) {
      window.speechSynthesis.cancel();
      setReciting(false);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(POEM);
    u.rate = 0.88;
    u.onend = () => setReciting(false);
    u.onerror = () => setReciting(false);
    setReciting(true);
    window.speechSynthesis.speak(u);
  };

  const handleReelLike = (post: WriteUpPost) => {
    if (post.isAiSuggested) {
      setLocalLikes((prev) => ({ ...prev, [post.id]: !prev[post.id] }));
      return;
    }
    onTogglePostLike(post.id);
  };

  const handleReelBookmark = (post: WriteUpPost) => {
    if (post.isAiSuggested) {
      setLocalBookmarks((prev) => ({ ...prev, [post.id]: !prev[post.id] }));
      onShowToast(localBookmarks[post.id] ? 'Removed from quick saves.' : 'Saved write-up suggestion.');
      return;
    }
    onTogglePostBookmark(post.id);
  };

  const isBookSaved = (book: DiscoveredBook) =>
    (profile.readingList || []).some(
      (b) => b.title.toLowerCase() === book.title.toLowerCase() && b.author.toLowerCase() === book.author.toLowerCase(),
    );

  return (
    <div className="w-full max-w-7xl mx-auto px-5 md:px-10 pt-5 pb-10">
      <section className="pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
          <div>
            <span className="text-[11px] font-semibold text-primary tracking-widest uppercase block mb-1">
              Quarterly Edition · {new Date().getFullYear()}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl text-on-surface tracking-tight">
              Curated Discovery
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onNewPost}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-inverse-surface text-inverse-on-surface text-xs font-semibold shadow-sm hover:opacity-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">add_circle</span>
              <span>Share Write-Up</span>
            </button>
            <button
              type="button"
              aria-label="Toggle reading length sort"
              onClick={() => {
                setShortFirst((p) => !p);
                onShowToast(
                  !shortFirst ? 'Sorted by briefest read time' : 'Restored editorial curation order',
                );
              }}
              className={`w-11 h-11 flex items-center justify-center rounded-lg shadow-sm border border-outline-variant/30 transition-all cursor-pointer ${
                shortFirst
                  ? 'bg-inverse-surface text-inverse-on-surface'
                  : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">tune</span>
            </button>
          </div>
        </div>

        <div className="flex items-center w-full bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 px-4 py-3">
          <span className="material-symbols-outlined text-outline mr-3 text-[20px]">search</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search write-up reels, community posts, essays, authors, or themes..."
            type="text"
            className="w-full bg-transparent font-reading text-sm text-on-surface placeholder:text-outline placeholder:italic focus:outline-none"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery('')}
              className="text-outline hover:text-on-surface px-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          )}
        </div>
      </section>

      {/* 1. WRITE-UP REELS (Suggested Write-Ups Pop-Out Stream — instead of video reels!) */}
      <section className="py-5 border-b border-outline-variant/25 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">auto_awesome_motion</span>
              <h2 className="font-display text-2xl text-on-surface">Suggested Write-Up Stream</h2>
            </div>
            <p className="font-reading text-xs sm:text-sm text-on-surface-variant mt-0.5">
              Tap any write-up card to pop open the vertical reader stream—curated from community posts &amp; Gemini for your tastes.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={reelsLoading}
              onClick={() => curateWriteUpReels(query)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/35 text-xs font-semibold text-primary hover:bg-surface-container disabled:opacity-50 cursor-pointer"
            >
              <span className={`material-symbols-outlined text-[16px] ${reelsLoading ? 'animate-spin' : ''}`}>
                {reelsLoading ? 'progress_activity' : 'auto_awesome'}
              </span>
              <span>{reelsLoading ? 'Curating...' : 'Refresh Suggestions'}</span>
            </button>
            {reelStream.length > 0 && (
              <button
                type="button"
                onClick={() => setReelIndex(0)}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-inverse-surface text-inverse-on-surface text-xs font-semibold hover:opacity-95 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                <span>Pop Out Stream</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-stretch gap-4 overflow-x-auto no-scrollbar pb-2">
          {reelStream.map((item, idx) => {
            const theme = PAPER_THEME_STYLES[item.paperTheme || 'warm'] || PAPER_THEME_STYLES.warm;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setReelIndex(idx)}
                className={`shrink-0 w-56 sm:w-60 h-76 rounded-2xl border shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all text-left overflow-hidden flex flex-col justify-between relative group cursor-pointer ${
                  item.image ? 'bg-inverse-surface text-white border-outline-variant/30' : theme.cardBg
                }`}
              >
                {item.image && (
                  <>
                    <SafeImage
                      src={item.image}
                      alt={item.title}
                      className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25" />
                  </>
                )}

                <div className="relative z-10 p-4 flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                      item.image
                        ? 'bg-white/20 text-white backdrop-blur-xs'
                        : 'bg-black/10 ' + theme.accent
                    }`}
                  >
                    {item.isAiSuggested ? 'Suggested' : 'Post'}
                  </span>
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      item.image ? 'text-white/85' : theme.accent
                    }`}
                  >
                    open_in_full
                  </span>
                </div>

                <div className="relative z-10 p-4 flex-1 flex flex-col justify-center">
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wider mb-1 ${
                      item.image ? 'text-primary-fixed-dim' : theme.accent
                    }`}
                  >
                    {item.category}
                  </span>
                  <h3
                    className={`font-display text-lg font-semibold leading-snug line-clamp-2 mb-2 ${
                      item.image ? 'text-white' : theme.text
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={`font-reading text-xs leading-relaxed line-clamp-4 ${
                      item.image ? 'text-white/85' : theme.muted
                    }`}
                  >
                    {item.content}
                  </p>
                </div>

                <div className="relative z-10 px-4 py-3 border-t border-black/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-6 h-6 rounded-full overflow-hidden bg-surface-container shrink-0">
                      <SafeImage
                        src={item.authorAvatar}
                        alt={item.authorName}
                        className="w-full h-full object-cover"
                        fallbackIcon="person"
                      />
                    </div>
                    <span
                      className={`text-[11px] font-medium truncate ${
                        item.image ? 'text-white/90' : theme.text
                      }`}
                    >
                      @{item.authorUsername}
                    </span>
                  </div>
                  <span className={`text-[10px] shrink-0 ${item.image ? 'text-white/75' : theme.muted}`}>
                    {item.readTime || '2 min'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. BOOKS FROM THE WEB (Open Library + Gemini Literary Index) */}
      <section className="mb-8 rounded-2xl bg-surface-container-low/80 border border-outline-variant/30 p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">menu_book</span>
              <h2 className="font-display text-2xl text-on-surface">Books from the Web</h2>
              <span className="text-[10px] font-semibold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-surface-container-lowest border border-outline-variant/30 text-primary">
                {booksSource}
              </span>
            </div>
            <p className="font-reading text-xs sm:text-sm text-on-surface-variant mt-1">
              Discover real books fetched via Open Library &amp; Gemini Literary Index tailored to your preferences and hobbies.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchBooks(bookQuery);
            }}
            className="flex items-center gap-2 w-full md:w-auto"
          >
            <input
              type="text"
              value={bookQuery}
              onChange={(e) => setBookQuery(e.target.value)}
              placeholder="Search any book, author, or topic..."
              className="flex-1 md:w-64 rounded-xl bg-surface-container-lowest border border-outline-variant/45 px-3.5 py-2 text-xs text-on-surface focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={booksLoading}
              className="px-4 py-2 rounded-xl bg-inverse-surface text-inverse-on-surface text-xs font-semibold hover:opacity-95 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {booksLoading ? 'Fetching...' : 'Find Books'}
            </button>
          </form>
        </div>

        {booksLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-44 rounded-xl bg-surface-container-lowest animate-pulse border border-outline-variant/20"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {books.map((book) => {
              const saved = isBookSaved(book);
              return (
                <div
                  key={book.id}
                  className="bg-surface-container-lowest rounded-xl p-4 shadow-sm border border-outline-variant/25 flex flex-col justify-between gap-3"
                >
                  <div className="flex gap-3.5">
                    <div className="w-16 h-24 rounded-lg overflow-hidden bg-surface-container shrink-0 border border-outline-variant/25">
                      <SafeImage
                        src={book.coverUrl || ''}
                        alt={book.title}
                        className="w-full h-full object-cover"
                        fallbackIcon="book_2"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-base font-semibold text-on-surface leading-snug line-clamp-2">
                        {book.title}
                      </h3>
                      <p className="text-xs text-primary font-medium mt-0.5">
                        {book.author} {book.year ? `· ${book.year}` : ''}
                      </p>
                      <p className="font-reading text-xs text-on-surface-variant line-clamp-3 mt-1.5 leading-relaxed">
                        {book.description}
                      </p>
                    </div>
                  </div>

                  {book.whyItFits && (
                    <p className="text-[11px] font-reading italic text-secondary bg-surface-container-low px-3 py-1.5 rounded-lg">
                      “{book.whyItFits}”
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant/20">
                    <button
                      type="button"
                      onClick={() =>
                        onSaveBook({
                          id: book.id,
                          title: book.title,
                          author: book.author,
                          year: book.year,
                          status: 'On Reading Shelf',
                          coverUrl: book.coverUrl,
                          infoUrl: book.infoUrl,
                        })
                      }
                      className={`inline-flex items-center gap-1 text-xs font-semibold cursor-pointer ${
                        saved ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-[16px]"
                        style={{ fontVariationSettings: `'FILL' ${saved ? 1 : 0}` }}
                      >
                        bookmark
                      </span>
                      <span>{saved ? 'Saved to Folio' : 'Save Book'}</span>
                    </button>

                    {book.infoUrl && (
                      <a
                        href={book.infoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                      >
                        <span>Explore</span>
                        <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Category Filter */}
      <section className="pt-1 pb-6">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`shrink-0 px-4 py-2 rounded-lg text-[11px] font-semibold tracking-wider uppercase transition-all whitespace-nowrap cursor-pointer ${
                category === c
                  ? 'bg-inverse-surface text-inverse-on-surface shadow-sm'
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container border border-outline-variant/25'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        <div className="lg:col-span-7 flex flex-col gap-7">
          {/* Community Write-Up Feed */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">feed</span>
                <h3 className="font-display text-xl font-semibold text-on-surface">
                  Community Write-Ups
                </h3>
              </div>
              <span className="text-[11px] text-outline uppercase tracking-wider tabular-nums">
                {filteredPosts.length} posts
              </span>
            </div>
            <div className="flex flex-col gap-5">
              {filteredPosts.map((p) => (
                <WriteUpPostCard
                  key={p.id}
                  post={p}
                  currentUserId={profile.id}
                  onToggleLike={onTogglePostLike}
                  onToggleBookmark={onTogglePostBookmark}
                  onAddComment={onAddPostComment}
                  onDelete={onDeletePost}
                  onOpenReel={(target) => {
                    const idx = reelStream.findIndex((r) => r.id === target.id);
                    setReelIndex(idx >= 0 ? idx : 0);
                  }}
                  onShowToast={onShowToast}
                />
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">auto_stories</span>
                <h3 className="font-display text-xl font-semibold text-on-surface">
                  Trending Contemplations
                </h3>
              </div>
              <span className="text-[11px] text-outline uppercase tracking-wider tabular-nums">
                {filteredStories.length} works
              </span>
            </div>
            {filteredStories.length === 0 ? (
              <div className="p-8 rounded-xl bg-surface-container-low text-center border border-outline-variant/25">
                <p className="font-reading text-base text-on-surface-variant italic">
                  No essays match “{query}” in {category}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategory('All Curations');
                  }}
                  className="mt-3 px-4 py-2 rounded-lg bg-surface-container-lowest text-primary text-xs font-semibold hover:bg-surface-container cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {filteredStories.map((s) => (
                  <article
                    key={s.id}
                    onClick={() => onOpenStory(s)}
                    className="p-5 rounded-xl bg-surface-container-lowest shadow-sm border border-outline-variant/25 hover:shadow-md transition-shadow cursor-pointer"
                  >
                    <div className="flex gap-4 items-start">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 mb-1.5 text-[11px] text-outline uppercase tracking-wider">
                          <span className="font-medium">{s.author}</span>
                          <span aria-hidden>·</span>
                          <span>{s.readTime}</span>
                          {s.badge && (
                            <>
                              <span aria-hidden>·</span>
                              <span className="text-secondary font-semibold">{s.badge}</span>
                            </>
                          )}
                        </div>
                        <h4 className="font-display text-lg font-semibold leading-snug text-on-surface mb-2">
                          {s.title}
                        </h4>
                        <p className="font-reading text-sm text-on-surface-variant line-clamp-2 mb-3">
                          {s.excerpt}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-xs text-primary font-medium">
                            <span className="material-symbols-outlined text-[15px]">edit_note</span>
                            <span className="tabular-nums">{s.highlightsCount || 120} highlights</span>
                          </span>
                          <button
                            type="button"
                            aria-label="Bookmark story"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleBookmark(s.id);
                            }}
                            className="w-10 h-10 flex items-center justify-center rounded-full cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[20px] text-primary">
                              {s.bookmarked ? 'bookmark_added' : 'bookmark_add'}
                            </span>
                          </button>
                        </div>
                      </div>
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden shrink-0 bg-surface-container">
                        <SafeImage src={s.image} alt={s.title} className="w-full h-full object-cover" />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-7">
          <section className="relative w-full rounded-xl overflow-hidden bg-surface-container-lowest shadow-md border border-outline-variant/25 group">
            <div className="relative w-full h-52 overflow-hidden">
              <SafeImage
                src={IMAGES.japaneseMa}
                alt="Tranquil Japanese tea room with morning light through shoji screens"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/55 to-transparent pointer-events-none" />
              <div className="absolute top-3 left-3 bg-inverse-surface/90 backdrop-blur-md px-3 py-1 rounded-lg">
                <span className="text-[10px] font-semibold text-inverse-on-surface uppercase tracking-widest">
                  Editor’s Folio · Issue 12
                </span>
              </div>
            </div>
            <div className="p-5 -mt-10 relative z-10">
              <span className="text-[11px] font-semibold text-primary tracking-widest uppercase block mb-1.5">
                Anthology Showcase
              </span>
              <h2 className="font-display text-2xl text-on-surface tracking-tight mb-2 text-balance">
                Volume 12: The Japanese Art of Ma (Negative Space)
              </h2>
              <p className="font-reading text-sm text-on-surface-variant mb-4 leading-relaxed">
                Six essays exploring how intentional pause, silence, and typographic restraint elevate modern narrative power.
              </p>
              <div className="flex items-center justify-between bg-surface-container-low/70 rounded-lg p-3">
                <span className="text-[11px] text-outline uppercase font-medium">6 Contemplations</span>
                <button
                  type="button"
                  onClick={() => setAnthologyOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-inverse-surface text-inverse-on-surface rounded-lg text-[11px] font-semibold tracking-wider uppercase hover:opacity-90 whitespace-nowrap cursor-pointer"
                >
                  <span>Open Folio</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </section>

          <section className="rounded-xl bg-secondary-container text-on-secondary-container p-5 sm:p-6 shadow-sm border border-outline-variant/20">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[18px]">
                  temp_preferences_custom
                </span>
                <span className="text-[11px] font-semibold tracking-widest uppercase">Poetic Spotlight</span>
              </div>
              <span className="text-[11px] opacity-80 tabular-nums">No. 88</span>
            </div>
            <div className="relative py-2 px-1">
              <span className="font-display text-5xl text-primary-container/50 absolute -top-3 -left-1 select-none leading-none">
                “
              </span>
              <blockquote className="font-reading text-base sm:text-lg leading-relaxed italic pl-4 relative z-10">
                The afternoon light tilts across the floorboards,
                <br />
                measuring what we kept and what we surrendered
                <br />
                to the pale whisper of the turning sycamores.
              </blockquote>
            </div>
            <div className="mt-4 flex items-center justify-between bg-surface-bright/65 rounded-lg px-3.5 py-2.5 text-on-surface">
              <div>
                <h5 className="font-display text-base font-semibold leading-tight">
                  Three Stanzas for an Autumn Afternoon
                </h5>
                <p className="text-[11px] tracking-wider uppercase mt-0.5 text-on-surface-variant">
                  Silvia Reyes · Collected Verse
                </p>
              </div>
              <button
                type="button"
                aria-label="Listen to recitation"
                onClick={recite}
                className="w-10 h-10 rounded-full bg-surface-container-lowest text-primary shadow-sm flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {reciting ? 'stop' : 'volume_up'}
                </span>
              </button>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">person_celebrate</span>
                <h3 className="font-display text-xl font-semibold text-on-surface">Voices to Follow</h3>
              </div>
              <span className="text-[11px] text-primary tracking-wider uppercase font-semibold">Fellows</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3.5">
              {authors.map((a) => (
                <div
                  key={a.id}
                  className="p-4 bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/25 flex lg:flex-row flex-col items-center text-center lg:text-left gap-3.5"
                >
                  <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 bg-surface-container ring-1 ring-primary/20">
                    <SafeImage
                      src={a.avatar}
                      alt={a.name}
                      className="w-full h-full object-cover"
                      fallbackIcon="person"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-display text-base font-semibold text-on-surface leading-snug">
                      {a.name}
                    </h4>
                    <span className="text-[10px] text-outline tracking-wider uppercase block mt-0.5 mb-1">
                      {a.discipline}
                    </span>
                    <p className="font-reading text-xs leading-snug text-on-surface-variant line-clamp-2">
                      {a.bio}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleFollow(a.id)}
                    className={`px-3.5 py-2 rounded-lg text-[11px] font-semibold tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      a.following
                        ? 'bg-inverse-surface text-inverse-on-surface'
                        : 'bg-surface-container-low hover:bg-inverse-surface hover:text-inverse-on-surface text-on-surface'
                    }`}
                  >
                    {a.following ? 'Following' : 'Follow Folio'}
                  </button>
                </div>
              ))}
            </div>
          </section>

          <footer className="pt-2 pb-4 text-center">
            <p className="text-[10px] text-outline uppercase tracking-widest">
              EliXR Literary Review · Printed &amp; Dispatched Digitally
            </p>
          </footer>
        </div>
      </div>

      {anthologyOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setAnthologyOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-surface p-6 shadow-2xl border border-outline-variant/40"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-widest text-primary">
                  Editor’s Folio · Issue 12
                </span>
                <h3 className="font-display text-2xl text-on-surface mt-1">The Japanese Art of Ma</h3>
              </div>
              <button
                type="button"
                onClick={() => setAnthologyOpen(false)}
                className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="font-reading text-sm text-on-surface-variant mb-4 leading-relaxed">
              Six curated meditations on negative space, architectural pause, and unhurried syntax.
            </p>
            <ul className="divide-y divide-outline-variant/25 mb-2">
              {MA_ANTHOLOGY_ESSAYS.map((title, i) => (
                <li key={i} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="font-reading text-sm text-on-surface">{title}</span>
                  <button
                    type="button"
                    className="text-xs font-semibold text-primary hover:underline shrink-0 cursor-pointer"
                    onClick={() => {
                      setAnthologyOpen(false);
                      onOpenStory({
                        id: `ma-${i}`,
                        title,
                        author: title.split('—')[1]?.trim() || 'EliXR Fellow',
                        category: 'Personal Essays',
                        readTime: '6 min read',
                        excerpt:
                          'An inquiry into how silence holds shape between the lines of a handwritten page.',
                        fullText: [
                          'Ma is not the absence of ornament, nor merely empty margin. It is the poised interval that allows a single cedar beam, a tea bowl, or an unadorned sentence to breathe.',
                          'When we strip away hurried transitions in prose, the reader hears the resonance left behind in the quiet between clauses.',
                        ],
                        image: IMAGES.japaneseMa,
                        bookmarked: false,
                      });
                    }}
                  >
                    Read
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {reelIndex !== null && (
        <WriteUpReelModal
          items={reelStream}
          initialIndex={reelIndex}
          currentUserId={profile.id}
          onClose={() => setReelIndex(null)}
          onToggleLike={handleReelLike}
          onToggleBookmark={handleReelBookmark}
          onAddComment={onAddPostComment}
          onInspireInStudio={onInspireInStudio}
          onShowToast={onShowToast}
        />
      )}
    </div>
  );
};
