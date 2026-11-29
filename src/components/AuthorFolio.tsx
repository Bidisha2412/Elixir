import React, { useState } from 'react';
import { HOBBY_SUGGESTIONS, LITERARY_PREFERENCE_OPTIONS } from '../data/initialData';
import { AtmosphereMode, AuthorProfile, Manuscript, WriteUpPost } from '../types';
import { readAndResizeImage } from '../utils/imageUpload';
import { SafeImage } from './SafeImage';
import { WriteUpPostCard } from './WriteUpPostCard';

interface Props {
  profile: AuthorProfile;
  isAuthenticated: boolean;
  manuscripts: Manuscript[];
  posts: WriteUpPost[];
  onUpdateProfile: (p: AuthorProfile) => void;
  onOpenManuscript: (id: string) => void;
  onNewPost: () => void;
  onTogglePostLike: (postId: string) => void;
  onTogglePostBookmark: (postId: string) => void;
  onAddPostComment: (postId: string, text: string) => Promise<void> | void;
  onDeletePost: (postId: string) => void;
  onSignOut: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onShowToast: (m: string) => void;
}

type FolioTab = 'writeups' | 'selected-works' | 'literary-bio' | 'reading-sanctuary';
const ATMOS: { id: AtmosphereMode; label: string }[] = [
  { id: 'warm', label: 'Warm Paper' },
  { id: 'candlelit', label: 'Candlelit Sepia' },
  { id: 'nocturne', label: 'Nocturne Ink' },
];
const wc = (ps: string[]) => ps.join(' ').trim().split(/\s+/).filter(Boolean).length;

export const AuthorFolio: React.FC<Props> = ({
  profile,
  isAuthenticated,
  manuscripts,
  posts,
  onUpdateProfile,
  onOpenManuscript,
  onNewPost,
  onTogglePostLike,
  onTogglePostBookmark,
  onAddPostComment,
  onDeletePost,
  onSignOut,
  onOpenAuth,
  onShowToast,
}) => {
  const [tab, setTab] = useState<FolioTab>('writeups');
  const [open, setOpen] = useState<string | null>('acc-atmosphere');
  const [editing, setEditing] = useState(false);

  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState(profile.role);
  const [loc, setLoc] = useState(profile.location);
  const [bio, setBio] = useState(profile.bio);
  const [aboutMe, setAboutMe] = useState(profile.aboutMe || '');
  const [avatar, setAvatar] = useState(profile.avatar || '');
  const [preferences, setPreferences] = useState<string[]>(profile.preferences || []);
  const [hobbies, setHobbies] = useState<string[]>(profile.hobbies || []);
  const [customPref, setCustomPref] = useState('');
  const [customHobby, setCustomHobby] = useState('');

  const myPosts = posts.filter(
    (p) => p.authorId === profile.id || p.authorUsername === profile.username,
  );
  const published = manuscripts.filter((m) => m.status === 'published');
  const totalWords = manuscripts.reduce((a, m) => a + wc(m.paragraphs), 0);
  const toggle = (id: string) => setOpen((p) => (p === id ? null : id));

  const openEditor = () => {
    setName(profile.name);
    setRole(profile.role);
    setLoc(profile.location);
    setBio(profile.bio);
    setAboutMe(profile.aboutMe || '');
    setAvatar(profile.avatar || '');
    setPreferences(profile.preferences || []);
    setHobbies(profile.hobbies || []);
    setEditing(true);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const resized = await readAndResizeImage(file, 320, 0.84);
      setAvatar(resized);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Unable to upload photo.');
    }
  };

  const toggleChip = (
    item: string,
    setList: React.Dispatch<React.SetStateAction<string[]>>,
  ) => {
    setList((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      name: name.trim() || profile.name,
      role: role.trim() || profile.role,
      location: loc.trim() || profile.location,
      bio: bio.trim() || profile.bio,
      aboutMe: aboutMe.trim(),
      avatar,
      preferences,
      hobbies,
      profileCompleted: true,
    });
    setEditing(false);
    onShowToast('Author Folio updated.');
  };

  const setAtmosphere = (a: AtmosphereMode) => {
    onUpdateProfile({ ...profile, atmosphere: a });
    onShowToast(`Atmosphere set to ${ATMOS.find((x) => x.id === a)?.label}`);
  };

  const exportMd = () => {
    const md = manuscripts
      .map((m) => `# ${m.title}\n_${m.genre} · ${m.dateLabel} · ${m.folioName}_\n\n${m.paragraphs.join('\n\n')}`)
      .join('\n\n---\n\n');
    const url = URL.createObjectURL(new Blob([md], { type: 'text/markdown;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(profile.username || profile.name).toLowerCase().replace(/\s+/g, '-')}-elixr-folio.md`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Exported complete archive as Markdown.');
  };

  const Row = ({
    id,
    icon,
    title,
    sub,
    children,
  }: {
    id: string;
    icon: string;
    title: string;
    sub: string;
    children: React.ReactNode;
  }) => (
    <div className="p-4 sm:p-5">
      <button
        type="button"
        onClick={() => toggle(id)}
        className="w-full flex items-center justify-between text-left group cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-surface-container-low flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-base">{icon}</span>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-on-surface group-hover:text-primary transition-colors">
              {title}
            </h4>
            <p className="font-reading text-xs text-on-surface-variant">{sub}</p>
          </div>
        </div>
        <span
          className={`material-symbols-outlined text-on-surface-variant transition-transform ${
            open === id ? 'rotate-180' : ''
          }`}
        >
          expand_more
        </span>
      </button>
      {open === id && <div className="pt-3 pl-12">{children}</div>}
    </div>
  );

  const field =
    'w-full rounded-lg bg-surface-container-lowest border border-outline-variant/40 px-3.5 py-2 text-sm text-on-surface focus:outline-none focus:border-primary';

  return (
    <div className="w-full max-w-6xl mx-auto px-5 md:px-10 pt-5 pb-10">
      {!isAuthenticated && (
        <div className="mb-6 p-4 rounded-2xl bg-secondary-container/70 border border-outline-variant/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-on-surface">You are exploring as a guest</p>
            <p className="font-reading text-xs text-on-surface-variant">
              Sign up with a unique @username or sign in to save your profile, hobbies, and publish write-up posts.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="px-3.5 py-2 rounded-lg bg-surface-container-lowest text-on-surface text-xs font-semibold cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="px-4 py-2 rounded-lg bg-inverse-surface text-inverse-on-surface text-xs font-semibold cursor-pointer"
            >
              Sign Up
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 flex flex-col gap-6">
          <section className="pt-4 pb-6 px-5 bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/25 flex flex-col items-center text-center">
            <div className="relative mb-4">
              <div className="w-24 h-24 rounded-full p-1 bg-surface-container-lowest shadow-[0_4px_20px_rgba(117,90,42,0.12)] border border-primary/20 overflow-hidden">
                <SafeImage
                  src={profile.avatar}
                  alt={profile.name}
                  className="w-full h-full rounded-full object-cover"
                  fallbackIcon="person"
                />
              </div>
              <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-surface-container-low text-primary flex items-center justify-center shadow-sm border border-outline-variant/30">
                <span className="material-symbols-outlined text-[16px]">verified</span>
              </div>
            </div>

            <div className="space-y-1 max-w-xs">
              <h1 className="font-display text-3xl text-on-surface tracking-tight">{profile.name}</h1>
              <p className="text-xs font-semibold text-primary">@{profile.username}</p>
              <p className="text-xs font-medium text-on-surface-variant tracking-wide">{profile.role}</p>
              {profile.location && (
                <div className="flex items-center justify-center gap-1 text-on-surface-variant text-[11px] uppercase pt-0.5">
                  <span className="material-symbols-outlined text-[14px]">location_on</span>
                  <span>{profile.location}</span>
                </div>
              )}
            </div>

            {profile.bio && (
              <p className="mt-4 font-reading text-sm sm:text-base text-on-surface-variant max-w-sm italic leading-relaxed">
                “{profile.bio}”
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
              <button
                type="button"
                onClick={openEditor}
                className="px-4 py-2 rounded-lg bg-surface-container-low text-on-surface text-xs font-medium hover:bg-surface-container flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">edit</span>
                <span>Edit Profile</span>
              </button>
              <button
                type="button"
                onClick={onNewPost}
                className="px-4 py-2 rounded-lg bg-inverse-surface text-inverse-on-surface text-xs font-semibold hover:opacity-95 flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">add_circle</span>
                <span>New Post</span>
              </button>
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="px-3.5 py-2 rounded-lg bg-surface-container text-on-surface-variant text-xs font-medium hover:text-error flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">logout</span>
                  <span>Sign Out</span>
                </button>
              )}
            </div>
          </section>

          {/* About Me, Preferences & Hobbies */}
          <section className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm border border-outline-variant/25 space-y-4">
            <div>
              <span className="text-[11px] font-semibold uppercase text-primary tracking-wider block mb-1">
                About Me
              </span>
              <p className="font-reading text-sm text-on-surface-variant leading-relaxed">
                {profile.aboutMe || 'Add a short story about yourself in Edit Profile.'}
              </p>
            </div>

            <div>
              <span className="text-[11px] font-semibold uppercase text-primary tracking-wider block mb-2">
                Literary Preferences
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(profile.preferences || []).length > 0 ? (
                  profile.preferences.map((pref) => (
                    <span
                      key={pref}
                      className="px-2.5 py-1 rounded-full bg-surface-container-low border border-outline-variant/25 text-[11px] font-medium text-on-surface"
                    >
                      {pref}
                    </span>
                  ))
                ) : (
                  <span className="text-xs italic text-outline">No preferences chosen yet</span>
                )}
              </div>
            </div>

            <div>
              <span className="text-[11px] font-semibold uppercase text-primary tracking-wider block mb-2">
                Hobbies &amp; Rituals
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(profile.hobbies || []).length > 0 ? (
                  profile.hobbies.map((hobby) => (
                    <span
                      key={hobby}
                      className="px-2.5 py-1 rounded-full bg-secondary-container/70 text-[11px] font-medium text-on-secondary-container"
                    >
                      {hobby}
                    </span>
                  ))
                ) : (
                  <span className="text-xs italic text-outline">No hobbies added yet</span>
                )}
              </div>
            </div>
          </section>

          <section className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm border border-outline-variant/25">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-outline-variant/20">
              <span className="text-[11px] font-semibold uppercase text-on-surface-variant tracking-wider">
                Literary Practice
              </span>
              <span className="text-[11px] font-semibold text-primary">Active Season</span>
            </div>
            <div className="grid grid-cols-2 gap-y-5 gap-x-4">
              {[
                [myPosts.length, 'Write-Up Posts'],
                [(profile.wordsCrafted + totalWords).toLocaleString(), 'Words Crafted'],
                [published.length, 'Published Essays'],
                [(profile.readingList || []).length, 'Saved Books'],
              ].map(([v, l]) => (
                <div key={l as string} className="flex flex-col">
                  <span className="font-display text-2xl font-semibold text-on-surface tabular-nums">{v}</span>
                  <span className="font-reading text-xs text-on-surface-variant">{l}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {(
              [
                ['writeups', `Write-Up Posts (${myPosts.length})`],
                ['selected-works', 'Published Works'],
                ['literary-bio', 'Influences'],
                ['reading-sanctuary', `Reading Shelf (${(profile.readingList || []).length})`],
              ] as [FolioTab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  tab === id
                    ? 'bg-inverse-surface text-inverse-on-surface shadow-sm'
                    : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'writeups' && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between bg-surface-container-low rounded-xl p-4 border border-outline-variant/25">
                <div>
                  <h3 className="font-display text-lg font-semibold text-on-surface">
                    Your Write-Up Gallery
                  </h3>
                  <p className="font-reading text-xs text-on-surface-variant">
                    Share prose cards, poems, and cover photography just like Instagram.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onNewPost}
                  className="px-4 py-2 rounded-lg bg-inverse-surface text-inverse-on-surface text-xs font-semibold cursor-pointer shrink-0"
                >
                  + Add Write-Up
                </button>
              </div>

              {myPosts.length === 0 ? (
                <div className="p-8 rounded-2xl bg-surface-container-low text-center border border-outline-variant/25 space-y-3">
                  <p className="font-reading italic text-on-surface-variant">
                    You haven’t shared a write-up post yet.
                  </p>
                  <button
                    type="button"
                    onClick={onNewPost}
                    className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold cursor-pointer"
                  >
                    Create Your First Post
                  </button>
                </div>
              ) : (
                myPosts.map((post) => (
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
                ))
              )}
            </div>
          )}

          {tab === 'selected-works' && (
            <div className="flex flex-col gap-4">
              {published.map((w) => (
                <article
                  key={w.id}
                  onClick={() => onOpenManuscript(w.id)}
                  className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/25 hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-2 text-[11px] uppercase tracking-wider">
                    <span className="text-secondary font-semibold">{w.issueLabel || 'EliXR Review'}</span>
                    <span className="text-on-surface-variant tabular-nums">
                      {Math.max(1, Math.round(wc(w.paragraphs) / 220))} min read
                    </span>
                  </div>
                  <h2 className="font-display text-2xl text-on-surface mb-2 leading-snug">{w.title}</h2>
                  <p className="font-reading text-sm text-on-surface-variant line-clamp-2 mb-3">
                    {w.paragraphs[0]}
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20 text-xs">
                    <span className="text-on-surface-variant">
                      {w.genre} · {w.folioName}
                    </span>
                    <span className="text-primary font-medium flex items-center gap-1">
                      Read essay <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                    </span>
                  </div>
                </article>
              ))}
              {published.length === 0 && (
                <p className="font-reading italic text-on-surface-variant p-6 bg-surface-container-low rounded-xl text-center">
                  Nothing published yet. Publish a draft from the Studio.
                </p>
              )}
            </div>
          )}

          {tab === 'literary-bio' && (
            <div className="bg-surface-container-lowest rounded-xl p-5 sm:p-6 shadow-sm border border-outline-variant/25 space-y-4">
              <h3 className="font-display text-xl font-semibold text-on-surface">
                Intellectual Genealogies
              </h3>
              <p className="font-reading text-base text-on-surface-variant leading-relaxed">
                {profile.aboutMe ||
                  'Formed by European modernism, architectural phenomenology, and private epistolary journals.'}
              </p>
              {[
                ['auto_stories', 'Joan Didion · Gaston Bachelard · Inger Christensen', 'Core Stylistic Guides'],
                ['ink_pen', 'Pelikan Souverän M800 & Rough Hand-pressed Vellum', 'Tactile Writing Implements'],
              ].map(([i, t, s]) => (
                <div key={t} className="flex items-center gap-3 p-3 rounded-lg bg-surface-container-low">
                  <span className="material-symbols-outlined text-primary">{i}</span>
                  <div>
                    <div className="text-sm font-medium text-on-surface">{t}</div>
                    <div className="text-[11px] text-on-surface-variant uppercase tracking-wider">{s}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'reading-sanctuary' && (
            <div className="bg-surface-container-lowest rounded-xl p-5 sm:p-6 shadow-sm border border-outline-variant/25">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-xl font-semibold text-on-surface">
                  Current Bedside Stacks
                </h3>
                <span className="text-[11px] text-primary font-semibold uppercase tracking-wider">
                  {(profile.readingList || []).length} Saved Titles
                </span>
              </div>
              <div className="space-y-3">
                {(profile.readingList || []).length === 0 ? (
                  <p className="font-reading text-sm italic text-on-surface-variant">
                    Save books from the Discover section to build your bedside stack.
                  </p>
                ) : (
                  profile.readingList.map((book) => (
                    <div
                      key={book.id}
                      className="p-3.5 rounded-lg bg-surface-container-low flex justify-between items-center gap-3"
                    >
                      <div className="min-w-0">
                        <div className="font-reading text-base text-on-surface font-medium truncate">
                          {book.title}
                        </div>
                        <div className="text-xs text-on-surface-variant">
                          {book.author} {book.year ? `· ${book.year}` : ''} · {book.status}
                        </div>
                      </div>
                      {book.infoUrl ? (
                        <a
                          href={book.infoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-primary hover:underline text-xs font-semibold shrink-0 flex items-center gap-1"
                        >
                          <span>View</span>
                          <span className="material-symbols-outlined text-[15px]">open_in_new</span>
                        </a>
                      ) : (
                        <span className="material-symbols-outlined text-primary text-lg">bookmark</span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          <section className="pt-2">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase text-on-surface-variant tracking-wider">
                Sanctuary &amp; Preferences
              </span>
              <span className="material-symbols-outlined text-primary text-sm">lock</span>
            </div>
            <div className="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/25 divide-y divide-outline-variant/25">
              <Row id="acc-privacy" icon="shield_lock" title="Privacy" sub="Drafts stay local; posts sync to Sanctuary">
                <p className="font-reading text-xs sm:text-sm text-on-surface-variant leading-relaxed mb-2">
                  Your private drafts stay in this browser unless published. Your profile and write-up posts are stored in your EliXR member account.
                </p>
                <span className="text-[11px] text-primary font-semibold uppercase tracking-wider">
                  Account Active: @{profile.username}
                </span>
              </Row>
              <Row
                id="acc-mentor"
                icon="psychology_alt"
                title="Editorial Mentor Sensibility"
                sub={`${profile.pacing} Pacing · ${profile.critiqueTone} Critique`}
              >
                <p className="font-reading text-xs sm:text-sm text-on-surface-variant leading-relaxed mb-3">
                  Feedback highlights sentence rhythm, acoustic balance, and sensory vocabulary rather than formulaic grammar rules.
                </p>
                <div className="flex flex-wrap gap-2">
                  {(['Reflective', 'Lyrical', 'Concise'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => onUpdateProfile({ ...profile, pacing: p })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                        profile.pacing === p
                          ? 'bg-inverse-surface text-inverse-on-surface'
                          : 'bg-surface-container text-on-surface'
                      }`}
                    >
                      Pacing: {p}
                    </button>
                  ))}
                  {(['Socratic', 'Gentle', 'Direct'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => onUpdateProfile({ ...profile, critiqueTone: t })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                        profile.critiqueTone === t
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container text-on-surface'
                      }`}
                    >
                      Tone: {t}
                    </button>
                  ))}
                </div>
              </Row>
              <Row
                id="acc-atmosphere"
                icon="palette"
                title="Typography & Atmosphere"
                sub="Warm Paper, Candlelit Sepia, or Nocturne Ink"
              >
                <div className="flex flex-wrap gap-2">
                  {ATMOS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setAtmosphere(m.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                        profile.atmosphere === m.id
                          ? 'bg-inverse-surface text-inverse-on-surface'
                          : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-3 text-xs text-on-surface-variant">
                  <span>Studio Reading Size</span>
                  <div className="flex gap-1.5">
                    {(['standard', 'generous'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => onUpdateProfile({ ...profile, fontSize: s })}
                        className={`px-2.5 py-1 rounded text-xs capitalize cursor-pointer ${
                          profile.fontSize === s
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-container text-on-surface'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </Row>
              <Row id="acc-export" icon="inventory_2" title="Account & Export" sub="Markdown archive, print PDF, or sign out">
                <p className="font-reading text-xs sm:text-sm text-on-surface-variant mb-3">
                  Keep complete custody of your writing in universally readable formats.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={exportMd}
                    className="px-3.5 py-2 rounded-lg bg-surface-container text-xs font-semibold text-on-surface hover:bg-surface-container-high cursor-pointer"
                  >
                    Export Archive (.md)
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3.5 py-2 rounded-lg bg-surface-container text-xs font-semibold text-on-surface hover:bg-surface-container-high cursor-pointer"
                  >
                    Print PDF
                  </button>
                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold text-error hover:bg-error-container/30 cursor-pointer"
                    >
                      Sign Out
                    </button>
                  )}
                </div>
              </Row>
            </div>
          </section>

          <div className="py-4 flex flex-col items-center opacity-50">
            <div className="w-8 h-0.5 bg-outline-variant mb-2" />
            <span className="font-display text-lg tracking-widest text-on-surface">EliXR</span>
            <span className="text-[10px] text-outline uppercase tracking-widest mt-0.5">
              Folio · Edition VIII
            </span>
          </div>
        </div>
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditing(false)}
        >
          <form
            onSubmit={save}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-surface p-6 shadow-2xl border border-outline-variant/40 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-on-surface">
                Edit Author Folio (@{profile.username})
              </h3>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="text-outline hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="flex items-center gap-4 p-3 rounded-xl bg-surface-container-low border border-outline-variant/25">
              <div className="w-14 h-14 rounded-full overflow-hidden bg-surface-container shrink-0">
                <SafeImage src={avatar} alt={name} className="w-full h-full object-cover" fallbackIcon="person" />
              </div>
              <div className="flex items-center gap-2">
                <label className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/40 text-xs font-semibold text-primary cursor-pointer">
                  <span>Upload Picture</span>
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                </label>
                {avatar && (
                  <button
                    type="button"
                    onClick={() => setAvatar('')}
                    className="text-xs text-outline hover:text-error cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">Display Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={field} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">Role</label>
                <input type="text" value={role} onChange={(e) => setRole(e.target.value)} className={field} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">City / Sanctuary</label>
                <input type="text" value={loc} onChange={(e) => setLoc(e.target.value)} className={field} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">Bio</label>
              <input type="text" value={bio} onChange={(e) => setBio(e.target.value)} className={field} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">About Me</label>
              <textarea rows={3} value={aboutMe} onChange={(e) => setAboutMe(e.target.value)} className={field} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">Preferences</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {[...new Set([...LITERARY_PREFERENCE_OPTIONS, ...preferences])].map((p) => {
                  const active = preferences.includes(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => toggleChip(p, setPreferences)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer border ${
                        active
                          ? 'bg-inverse-surface text-inverse-on-surface border-inverse-surface'
                          : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {p}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customPref}
                  onChange={(e) => setCustomPref(e.target.value)}
                  placeholder="Add preference..."
                  className={field}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (customPref.trim() && !preferences.includes(customPref.trim())) {
                      setPreferences([...preferences, customPref.trim()]);
                    }
                    setCustomPref('');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-surface-container text-xs font-semibold cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">Hobbies</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {[...new Set([...HOBBY_SUGGESTIONS, ...hobbies])].map((h) => {
                  const active = hobbies.includes(h);
                  return (
                    <button
                      key={h}
                      type="button"
                      onClick={() => toggleChip(h, setHobbies)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer border ${
                        active
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {h}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customHobby}
                  onChange={(e) => setCustomHobby(e.target.value)}
                  placeholder="Add hobby..."
                  className={field}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (customHobby.trim() && !hobbies.includes(customHobby.trim())) {
                      setHobbies([...hobbies, customHobby.trim()]);
                    }
                    setCustomHobby('');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-surface-container text-xs font-semibold cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-on-surface-variant hover:bg-surface-container cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-inverse-surface text-inverse-on-surface text-xs font-semibold cursor-pointer"
              >
                Save Folio
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
