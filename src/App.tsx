import { useEffect, useRef, useState } from 'react';
import { AIWritingMentor } from './components/AIWritingMentor';
import { AppShell } from './components/AppShell';
import { AuthScreen } from './components/AuthScreen';
import { AuthorFolio } from './components/AuthorFolio';
import { CreateWriteUpModal } from './components/CreateWriteUpModal';
import { CuratedDiscovery } from './components/CuratedDiscovery';
import { EditorialHome } from './components/EditorialHome';
import { LibraryArchive } from './components/LibraryArchive';
import { OnboardingScreen } from './components/OnboardingScreen';
import { ProfileSetupScreen } from './components/ProfileSetupScreen';
import { SplashScreen } from './components/SplashScreen';
import { WritingStudio } from './components/WritingStudio';
import {
  INITIAL_AUTHORS,
  INITIAL_FOLIOS,
  INITIAL_MANUSCRIPTS,
  INITIAL_PROFILE,
  INITIAL_STORIES,
  INITIAL_WRITEUPS,
} from '../data/initialData';
import {
  AuthorProfile,
  CuratedStory,
  FolioCollection,
  Manuscript,
  PaperTheme,
  SavedBook,
  ScreenId,
  VoiceAuthor,
  WriteUpPost,
} from './types';

const STORAGE_KEY = 'elixr_sanctuary_state_v1';
const TOKEN_KEY = 'elixr_auth_token_v1';

interface SavedState {
  profile: AuthorProfile;
  manuscripts: Manuscript[];
  folios: FolioCollection[];
  stories: CuratedStory[];
  authors: VoiceAuthor[];
}

function loadSavedState(): SavedState {
  const fallback: SavedState = {
    profile: INITIAL_PROFILE,
    manuscripts: INITIAL_MANUSCRIPTS,
    folios: INITIAL_FOLIOS,
    stories: INITIAL_STORIES,
    authors: INITIAL_AUTHORS,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const p = JSON.parse(raw) as Partial<SavedState>;
    return {
      profile: { ...INITIAL_PROFILE, ...(p.profile || {}) },
      manuscripts: p.manuscripts?.length ? p.manuscripts : fallback.manuscripts,
      folios: p.folios?.length ? p.folios : fallback.folios,
      stories: p.stories?.length ? p.stories : fallback.stories,
      authors: p.authors?.length ? p.authors : fallback.authors,
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [initial] = useState(loadSavedState);
  const [authToken, setAuthToken] = useState<string>(() => localStorage.getItem(TOKEN_KEY) || '');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');
  const [screen, setScreen] = useState<ScreenId>('splash');
  const [profile, setProfile] = useState<AuthorProfile>(initial.profile);
  const [manuscripts, setManuscripts] = useState(initial.manuscripts);
  const [folios, setFolios] = useState(initial.folios);
  const [stories, setStories] = useState(initial.stories);
  const [authors, setAuthors] = useState(initial.authors);
  const [posts, setPosts] = useState<WriteUpPost[]>(INITIAL_WRITEUPS);
  const [activeManuscriptId, setActiveManuscriptId] = useState(initial.manuscripts[0]?.id || '');
  const [readingStory, setReadingStory] = useState<CuratedStory | null>(null);
  const [createPostOpen, setCreatePostOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const isAuthenticated = Boolean(authToken && profile.id);
  const effectiveProfile: AuthorProfile = isAuthenticated ? profile : { ...profile, id: undefined };

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ profile, manuscripts, folios, stories, authors }),
      );
    } catch {
      /* quota */
    }
  }, [profile, manuscripts, folios, stories, authors]);

  useEffect(() => {
    const root = document.documentElement;
    if (profile.atmosphere === 'warm') root.removeAttribute('data-atmosphere');
    else root.setAttribute('data-atmosphere', profile.atmosphere);
    root.classList.toggle('dark', profile.atmosphere === 'nocturne');
  }, [profile.atmosphere]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screen]);

  // Restore session and load write-up posts from backend
  useEffect(() => {
    fetch('/api/posts')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.posts?.length) setPosts(d.posts);
      })
      .catch(() => {});

    const storedToken = localStorage.getItem(TOKEN_KEY);
    if (!storedToken) return;
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${storedToken}` } })
      .then(async (r) => {
        if (!r.ok) throw new Error('expired');
        return r.json();
      })
      .then((d) => {
        if (d?.user) {
          setProfile({ ...INITIAL_PROFILE, ...d.user });
          setAuthToken(storedToken);
        }
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        setAuthToken('');
      });
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(null), 2800);
  };

  const activeManuscript = manuscripts.find((m) => m.id === activeManuscriptId) || manuscripts[0];

  const handleUpdateProfile = (next: AuthorProfile) => {
    setProfile(next);
    if (authToken) {
      fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(next),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.user) {
            setProfile(d.user);
            setPosts((prev) =>
              prev.map((p) =>
                p.authorId === d.user.id
                  ? { ...p, authorName: d.user.name, authorAvatar: d.user.avatar, authorRole: d.user.role }
                  : p,
              ),
            );
          }
        })
        .catch(() => {});
    }
  };

  const handleAuthSuccess = ({
    token,
    user,
    isNewSignup,
  }: {
    token: string;
    user: AuthorProfile;
    isNewSignup: boolean;
  }) => {
    localStorage.setItem(TOKEN_KEY, token);
    setAuthToken(token);
    setProfile({ ...INITIAL_PROFILE, ...user });
    if (isNewSignup || !user.profileCompleted) {
      setScreen('profile-setup');
    } else {
      showToast(`Welcome back, @${user.username}`);
      setScreen('home');
    }
  };

  const handleSignOut = async () => {
    if (authToken) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {});
    }
    localStorage.removeItem(TOKEN_KEY);
    setAuthToken('');
    setProfile({ ...INITIAL_PROFILE, id: undefined });
    showToast('Signed out of EliXR.');
    setScreen('onboarding');
  };

  const openAuthScreen = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setScreen('auth');
  };

  const requireSignedIn = (actionLabel: string): boolean => {
    if (isAuthenticated) return true;
    showToast(`Sign in or create an account to ${actionLabel}.`);
    openAuthScreen('signup');
    return false;
  };

  const createManuscript = (overrides: Partial<Manuscript>) => {
    const id = `ms-${Date.now()}`;
    const folio = folios[0];
    const ms: Manuscript = {
      id,
      title: 'Untitled Reflection',
      genre: 'Personal Essay',
      folioId: folio?.id || 'folio-copenhagen',
      folioName: folio?.name || 'Copenhagen Notebooks',
      dateLabel: new Date().toLocaleDateString('en-GB', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }),
      updatedLabel: 'Just created',
      status: 'draft',
      privacy: 'Private Draft',
      progressPercent: 10,
      draftVersion: 'Draft v1.0',
      reflectionCount: 0,
      paragraphs: [''],
      ...overrides,
    };
    setManuscripts((prev) => [ms, ...prev]);
    setActiveManuscriptId(id);
    setScreen('studio');
  };

  const handleNewManuscript = () => {
    createManuscript({});
    showToast('Opened a fresh linen page in your Studio.');
  };

  const handleStartPromptInStudio = (promptText: string) =>
    createManuscript({
      title: 'Morning Inscription',
      updatedLabel: 'Just started',
      progressPercent: 15,
      reflectionCount: 1,
      pullQuote: `“${promptText}”`,
      pullQuoteSource: 'Today’s Inscription',
    });

  const handleInspireInStudio = (post: WriteUpPost) => {
    createManuscript({
      title: `Reflection on “${post.title}”`,
      genre: post.category || 'Personal Essay',
      updatedLabel: 'Just started',
      progressPercent: 15,
      pullQuote: `“${post.content.split('\n')[0]}”`,
      pullQuoteSource: `@${post.authorUsername}`,
    });
    showToast('Opened a Studio response seeded from this write-up.');
  };

  const handleOpenManuscript = (id: string) => {
    setActiveManuscriptId(id);
    setScreen('studio');
  };
  const handleUpdateManuscript = (u: Manuscript) =>
    setManuscripts((prev) => prev.map((m) => (m.id === u.id ? u : m)));

  const handleDeleteManuscript = (id: string) => {
    let remaining = manuscripts.filter((m) => m.id !== id);
    if (remaining.length === 0) remaining = INITIAL_MANUSCRIPTS;
    setManuscripts(remaining);
    if (activeManuscriptId === id) setActiveManuscriptId(remaining[0].id);
    showToast('Manuscript removed from your archive.');
  };

  const handlePublishManuscript = (id: string) => {
    setManuscripts((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              status: 'published',
              privacy: 'Ready for Review',
              draftVersion: 'Published',
              issueLabel: 'EliXR Review · Issue 42',
              seasonLabel: 'Current Issue',
              reads: m.reads || 1,
              highlights: m.highlights || 0,
            }
          : m,
      ),
    );
    showToast('Manuscript bound into Published Works.');
    setScreen('archive');
  };

  const handleToggleBookmark = (storyId: string) => {
    setStories((prev) => prev.map((s) => (s.id === storyId ? { ...s, bookmarked: !s.bookmarked } : s)));
    setReadingStory((prev) =>
      prev && prev.id === storyId ? { ...prev, bookmarked: !prev.bookmarked } : prev,
    );
  };

  const handleToggleFollow = (id: string) =>
    setAuthors((prev) => prev.map((a) => (a.id === id ? { ...a, following: !a.following } : a)));

  const handleCreateFolio = (name: string, description: string) => {
    setFolios((prev) => [
      ...prev,
      {
        id: `folio-${Date.now()}`,
        name,
        description,
        essayCount: 0,
        updatedLabel: 'Created today',
        icon: 'folder_special',
        accent: 'primary',
      },
    ]);
    showToast(`Bound new folio: ${name}`);
  };

  // --- Write-Up Posts Handlers ---
  const handleOpenNewPost = () => {
    if (!requireSignedIn('publish a write-up post')) return;
    setCreatePostOpen(true);
  };

  const handlePublishPost = async (input: {
    title: string;
    content: string;
    category: string;
    tags: string[];
    image?: string;
    paperTheme: PaperTheme;
  }) => {
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(input),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not publish write-up post.');
    setPosts((prev) => [data.post, ...prev]);
    showToast('Published write-up post!');
  };

  const handleTogglePostLike = async (postId: string) => {
    if (!requireSignedIn('like write-up posts')) return;
    const res = await fetch(`/api/posts/${postId}/like`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = await res.json();
    if (res.ok && data.post) {
      setPosts((prev) => prev.map((p) => (p.id === postId ? data.post : p)));
    }
  };

  const handleTogglePostBookmark = async (postId: string) => {
    if (!requireSignedIn('bookmark write-up posts')) return;
    const res = await fetch(`/api/posts/${postId}/bookmark`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = await res.json();
    if (res.ok && data.post) {
      setPosts((prev) => prev.map((p) => (p.id === postId ? data.post : p)));
      showToast(
        data.post.bookmarks.includes(profile.id)
          ? 'Saved write-up to your bookmarks.'
          : 'Removed write-up from bookmarks.',
      );
    }
  };

  const handleAddPostComment = async (postId: string, text: string) => {
    if (!requireSignedIn('comment on write-up posts')) return;
    const res = await fetch(`/api/posts/${postId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ text }),
    });
    const data = await res.json();
    if (res.ok && data.post) {
      setPosts((prev) => prev.map((p) => (p.id === postId ? data.post : p)));
    } else if (data.error) {
      showToast(data.error);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!authToken) return;
    const res = await fetch(`/api/posts/${postId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      showToast('Write-up post deleted.');
    }
  };

  const handleSaveBook = (book: SavedBook) => {
    const existing = profile.readingList || [];
    const exists = existing.some(
      (b) => b.title.toLowerCase() === book.title.toLowerCase() && b.author.toLowerCase() === book.author.toLowerCase(),
    );
    const nextList = exists
      ? existing.filter(
          (b) =>
            !(
              b.title.toLowerCase() === book.title.toLowerCase() &&
              b.author.toLowerCase() === book.author.toLowerCase()
            ),
        )
      : [book, ...existing];
    handleUpdateProfile({ ...profile, readingList: nextList });
    showToast(exists ? `Removed “${book.title}” from Reading Shelf.` : `Saved “${book.title}” to your Reading Shelf.`);
  };

  if (screen === 'splash') {
    return (
      <SplashScreen
        onEnter={() => {
          if (isAuthenticated) {
            setScreen(profile.profileCompleted ? 'home' : 'profile-setup');
          } else {
            setScreen('onboarding');
          }
        }}
        onSkipToSanctuary={() => setScreen(isAuthenticated ? 'home' : 'auth')}
      />
    );
  }

  if (screen === 'onboarding') {
    return (
      <OnboardingScreen
        onBeginJournal={() => openAuthScreen('signup')}
        onSignInArchive={() => openAuthScreen('login')}
        onExploreAnonymously={() => setScreen('discover')}
      />
    );
  }

  if (screen === 'auth') {
    return (
      <AuthScreen
        initialMode={authMode}
        onSuccess={handleAuthSuccess}
        onExploreGuest={() => setScreen('discover')}
        onBack={() => setScreen('onboarding')}
      />
    );
  }

  if (screen === 'profile-setup') {
    return (
      <ProfileSetupScreen
        profile={profile}
        authToken={authToken}
        onComplete={(updated) => {
          setProfile(updated);
          setScreen('home');
        }}
        onShowToast={showToast}
      />
    );
  }

  return (
      <AppShell
      activeScreen={screen}
      onNavigate={setScreen}
      onNewManuscript={handleNewManuscript}
      onNewPost={handleOpenNewPost}
      profile={effectiveProfile}
      isAuthenticated={isAuthenticated}
      onOpenAuth={() => openAuthScreen('login')}
      readingStory={readingStory}
      onCloseStory={() => setReadingStory(null)}
      onToggleBookmark={handleToggleBookmark}
      toastMessage={toastMessage}
    >
      {screen === 'home' && (
        <EditorialHome
          profile={effectiveProfile}
          manuscripts={manuscripts}
          stories={stories}
          posts={posts}
          onNavigate={setScreen}
          onOpenManuscript={handleOpenManuscript}
          onStartPromptInStudio={handleStartPromptInStudio}
          onOpenStory={setReadingStory}
          onToggleBookmark={handleToggleBookmark}
          onNewPost={handleOpenNewPost}
          onTogglePostLike={handleTogglePostLike}
          onTogglePostBookmark={handleTogglePostBookmark}
          onAddPostComment={handleAddPostComment}
          onDeletePost={handleDeletePost}
          onShowToast={showToast}
        />
      )}
      {screen === 'discover' && (
        <CuratedDiscovery
          profile={effectiveProfile}
          stories={stories}
          posts={posts}
          authors={authors}
          onOpenStory={setReadingStory}
          onToggleBookmark={handleToggleBookmark}
          onToggleFollow={handleToggleFollow}
          onTogglePostLike={handleTogglePostLike}
          onTogglePostBookmark={handleTogglePostBookmark}
          onAddPostComment={handleAddPostComment}
          onDeletePost={handleDeletePost}
          onSaveBook={handleSaveBook}
          onNewPost={handleOpenNewPost}
          onInspireInStudio={handleInspireInStudio}
          onShowToast={showToast}
        />
      )}
      {screen === 'studio' && activeManuscript && (
        <WritingStudio
          key={activeManuscript.id}
          manuscript={activeManuscript}
          profile={profile}
          onUpdateManuscript={handleUpdateManuscript}
          onPublishManuscript={handlePublishManuscript}
          onOpenMentor={() => setScreen('mentor')}
          onShowToast={showToast}
        />
      )}
      {screen === 'mentor' && activeManuscript && (
        <AIWritingMentor
          key={activeManuscript.id}
          manuscript={activeManuscript}
          profile={profile}
          onUpdateManuscript={handleUpdateManuscript}
          onBackToStudio={() => setScreen('studio')}
          onShowToast={showToast}
        />
      )}
      {screen === 'archive' && (
        <LibraryArchive
          manuscripts={manuscripts}
          folios={folios}
          savedStories={stories.filter((s) => s.bookmarked)}
          onOpenManuscript={handleOpenManuscript}
          onNewManuscript={handleNewManuscript}
          onDeleteManuscript={handleDeleteManuscript}
          onCreateFolio={handleCreateFolio}
          onOpenStory={setReadingStory}
          onShowToast={showToast}
        />
      )}
      {screen === 'folio' && (
        <AuthorFolio
          profile={effectiveProfile}
          isAuthenticated={isAuthenticated}
          manuscripts={manuscripts}
          posts={posts}
          onUpdateProfile={handleUpdateProfile}
          onOpenManuscript={handleOpenManuscript}
          onNewPost={handleOpenNewPost}
          onTogglePostLike={handleTogglePostLike}
          onTogglePostBookmark={handleTogglePostBookmark}
          onAddPostComment={handleAddPostComment}
          onDeletePost={handleDeletePost}
          onSignOut={handleSignOut}
          onOpenAuth={openAuthScreen}
          onShowToast={showToast}
        />
      )}

      <CreateWriteUpModal
        open={createPostOpen}
        onClose={() => setCreatePostOpen(false)}
        onPublish={handlePublishPost}
      />
    </AppShell>
  );
}
