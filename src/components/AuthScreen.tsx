import React, { useEffect, useState } from 'react';
import { AuthorProfile } from '../types';
import { readAndResizeImage } from '../utils/imageUpload';
import { MonogramLogo } from './MonogramLogo';

interface Props {
  initialMode?: 'login' | 'signup';
  onSuccess: (payload: { token: string; user: AuthorProfile; isNewSignup: boolean }) => void;
  onExploreGuest: () => void;
  onBack: () => void;
}

export const AuthScreen: React.FC<Props> = ({
  initialMode = 'signup',
  onSuccess,
  onExploreGuest,
  onBack,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [avatar, setAvatar] = useState('');
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [usernameStatus, setUsernameStatus] = useState<{
    checking: boolean;
    available?: boolean;
    valid?: boolean;
    normalized?: string;
  }>({ checking: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (mode !== 'signup') return;
    const raw = username.trim().replace(/^@+/, '');
    if (!raw) {
      setUsernameStatus({ checking: false });
      return;
    }
    setUsernameStatus({ checking: true });
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/auth/check-username?username=${encodeURIComponent(raw)}`);
        const data = (await res.json()) as { available: boolean; valid: boolean; normalized: string };
        setUsernameStatus({ checking: false, ...data });
      } catch {
        setUsernameStatus({ checking: false });
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [username, mode]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarError(null);
    try {
      const resized = await readAndResizeImage(file, 320, 0.84);
      setAvatar(resized);
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Unable to process image.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'signup') {
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: email.trim(),
            password,
            username: username.trim().replace(/^@+/, ''),
            name: name.trim() || undefined,
            avatar: avatar || undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not create account.');
        onSuccess({ token: data.token, user: data.user, isNewSignup: true });
      } else {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier: identifier.trim(), password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Invalid credentials.');
        onSuccess({ token: data.token, user: data.user, isNewSignup: false });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  const inputCls =
    'w-full rounded-xl bg-surface-container-lowest border border-outline-variant/45 px-4 py-3 text-sm text-on-surface placeholder:text-outline/70 focus:outline-none focus:border-primary transition-colors';

  return (
    <div className="min-h-screen w-full bg-surface flex flex-col justify-center py-8 px-5 md:px-10">
      <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left literary column */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <button
            type="button"
            onClick={onBack}
            className="self-start inline-flex items-center gap-1.5 text-xs font-medium text-on-surface-variant hover:text-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Back</span>
          </button>

          <div className="inline-flex items-center gap-2.5 bg-surface-container-low px-4 py-1.5 rounded-full border border-outline-variant/35 self-start">
            <MonogramLogo className="w-5 h-5 object-contain" />
            <span className="text-[11px] font-semibold uppercase tracking-widest text-primary">
              EliXR Membership
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl text-on-surface leading-tight text-balance">
            {mode === 'signup' ? (
              <>
                Claim your quiet desk in the <span className="italic text-primary">Sanctuary</span>.
              </>
            ) : (
              <>
                Return to your <span className="italic text-primary">notebooks</span> &amp; folio.
              </>
            )}
          </h1>

          <p className="font-reading text-base text-on-surface-variant leading-relaxed">
            {mode === 'signup'
              ? 'Create your unique author handle, add a portrait if you wish, and share your write-ups with thoughtful readers.'
              : 'Sign in with your email address or unique @username to open your manuscripts, saved books, and published write-ups.'}
          </p>

          <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 space-y-2">
            <div className="flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-wider">
              <span className="material-symbols-outlined text-[16px]">key</span>
              <span>Quick Member Preview</span>
            </div>
            <p className="font-reading text-xs text-on-surface-variant leading-relaxed">
              Want to explore with an existing folio right away? Sign in as{' '}
              <code className="px-1.5 py-0.5 rounded bg-surface-container text-on-surface font-mono text-[11px]">
                elena@elixr.press
              </code>{' '}
              (or <code className="font-mono text-[11px]">@elena_rostova</code>) with password{' '}
              <code className="px-1.5 py-0.5 rounded bg-surface-container text-on-surface font-mono text-[11px]">
                sanctuary123
              </code>
              .
            </p>
            {mode === 'login' && (
              <button
                type="button"
                onClick={() => {
                  setIdentifier('elena@elixr.press');
                  setPassword('sanctuary123');
                }}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                Fill demo credentials →
              </button>
            )}
          </div>
        </div>

        {/* Right card */}
        <div className="lg:col-span-7">
          <div className="bg-surface-container-lowest rounded-2xl shadow-lg border border-outline-variant/30 p-6 sm:p-8">
            <div className="flex rounded-xl bg-surface-container-low p-1 mb-6 border border-outline-variant/25">
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className={`flex-1 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-inverse-surface text-inverse-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Sign Up
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`flex-1 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-inverse-surface text-inverse-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Sign In
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3.5 rounded-xl bg-error-container/60 text-on-error-container text-xs font-medium flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' ? (
                <>
                  {/* Optional profile picture upload */}
                  <div className="flex items-center gap-4 p-3.5 rounded-xl bg-surface-container-low/70 border border-outline-variant/25">
                    <div className="w-16 h-16 rounded-full bg-surface-container overflow-hidden border border-primary/25 flex items-center justify-center shrink-0">
                      {avatar ? (
                        <img src={avatar} alt="Profile preview" className="w-full h-full object-cover" />
                      ) : (
                        <span className="material-symbols-outlined text-primary/60 text-[28px]">person</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-on-surface">Profile Picture (Optional)</p>
                      <p className="text-[11px] text-on-surface-variant mt-0.5">
                        Upload a portrait or emblem for your folio and write-up posts.
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/40 text-xs font-medium text-primary hover:bg-surface-container cursor-pointer">
                          <span className="material-symbols-outlined text-[15px]">add_a_photo</span>
                          <span>{avatar ? 'Change Photo' : 'Upload Picture'}</span>
                          <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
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
                      {avatarError && <p className="text-[11px] text-error mt-1">{avatarError}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                        Unique Username <span className="text-error">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-sm font-medium">
                          @
                        </span>
                        <input
                          type="text"
                          required
                          value={username}
                          onChange={(e) => setUsername(e.target.value.replace(/\s+/g, '_'))}
                          placeholder="quiet_scribe"
                          className={`${inputCls} pl-8`}
                        />
                      </div>
                      {username.trim() && (
                        <p
                          className={`text-[11px] mt-1 ${
                            usernameStatus.checking
                              ? 'text-outline'
                              : usernameStatus.valid === false
                                ? 'text-error'
                                : usernameStatus.available
                                  ? 'text-primary font-medium'
                                  : 'text-error font-medium'
                          }`}
                        >
                          {usernameStatus.checking
                            ? 'Checking availability...'
                            : usernameStatus.valid === false
                              ? 'Use 3–24 letters, numbers, or underscores.'
                              : usernameStatus.available
                                ? `@${usernameStatus.normalized} is available`
                                : `@${usernameStatus.normalized} is already taken`}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                        Display Name
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Clara Vance"
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                      Email ID <span className="text-error">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={inputCls}
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Email ID or Username
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="elena@elixr.press or @elena_rostova"
                    className={inputCls}
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                  Password <span className="text-error">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                    className={`${inputCls} pr-11`}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[19px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy || (mode === 'signup' && usernameStatus.available === false)}
                className="w-full min-h-[48px] py-3 px-6 rounded-xl bg-inverse-surface text-inverse-on-surface text-sm font-semibold shadow-md hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {busy
                    ? mode === 'signup'
                      ? 'Creating Sanctuary...'
                      : 'Signing In...'
                    : mode === 'signup'
                      ? 'Create Account & Set Up Profile'
                      : 'Sign In to Sanctuary'}
                </span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-outline-variant/25 flex items-center justify-between text-xs text-on-surface-variant">
              <span>Want to browse first?</span>
              <button
                type="button"
                onClick={onExploreGuest}
                className="font-semibold text-primary hover:underline cursor-pointer"
              >
                Explore Discover as Guest →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
