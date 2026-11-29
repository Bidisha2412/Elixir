import React, { useState } from 'react';
import { HOBBY_SUGGESTIONS, LITERARY_PREFERENCE_OPTIONS } from '../data/initialData';
import { AuthorProfile } from '../types';
import { readAndResizeImage } from '../utils/imageUpload';
import { SafeImage } from './SafeImage';

interface Props {
  profile: AuthorProfile;
  authToken: string;
  onComplete: (updated: AuthorProfile) => void;
  onShowToast: (msg: string) => void;
}

export const ProfileSetupScreen: React.FC<Props> = ({
  profile,
  authToken,
  onComplete,
  onShowToast,
}) => {
  const [name, setName] = useState(profile.name || profile.username);
  const [role, setRole] = useState(profile.role || 'Essayist & Storyteller');
  const [location, setLocation] = useState(profile.location || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [aboutMe, setAboutMe] = useState(profile.aboutMe || '');
  const [avatar, setAvatar] = useState(profile.avatar || '');
  const [preferences, setPreferences] = useState<string[]>(
    profile.preferences.length ? profile.preferences : ['Personal Essays'],
  );
  const [hobbies, setHobbies] = useState<string[]>(profile.hobbies || []);
  const [customPref, setCustomPref] = useState('');
  const [customHobby, setCustomHobby] = useState('');
  const [pacing, setPacing] = useState<AuthorProfile['pacing']>(profile.pacing || 'Reflective');
  const [critiqueTone, setCritiqueTone] = useState<AuthorProfile['critiqueTone']>(
    profile.critiqueTone || 'Socratic',
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleItem = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    setList((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));
  };

  const addCustom = (
    val: string,
    setVal: React.Dispatch<React.SetStateAction<string>>,
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
  ) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    if (!list.includes(trimmed)) setList([...list, trimmed]);
    setVal('');
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndResizeImage(file, 320, 0.84);
      setAvatar(dataUrl);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Unable to upload photo.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const payload = {
        name: name.trim() || profile.username,
        role: role.trim() || 'Independent Writer',
        location: location.trim() || 'Everywhere & Nowhere',
        bio: bio.trim() || 'Writing quiet observations and personal essays.',
        aboutMe: aboutMe.trim() || 'A new voice settling into the EliXR Sanctuary.',
        avatar,
        preferences,
        hobbies,
        pacing,
        critiqueTone,
        profileCompleted: true,
      };
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save profile.');
      onComplete(data.user);
      onShowToast(`Welcome to EliXR, @${data.user.username}!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setBusy(false);
    }
  };

  const fieldCls =
    'w-full rounded-xl bg-surface-container-lowest border border-outline-variant/45 px-4 py-2.5 text-sm text-on-surface placeholder:text-outline/70 focus:outline-none focus:border-primary';

  return (
    <div className="min-h-screen w-full bg-surface py-8 px-5 md:px-10">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6 text-center sm:text-left">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-primary">
            Author Folio Setup · @{profile.username}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl text-on-surface mt-1">
            Introduce Yourself to the Sanctuary
          </h1>
          <p className="font-reading text-base text-on-surface-variant mt-2">
            Your bio, preferences, and hobbies help personalize Discover book recommendations and write-up suggestions.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-surface-container-lowest rounded-2xl shadow-md border border-outline-variant/30 p-6 sm:p-8 space-y-6"
        >
          {error && (
            <div className="p-3.5 rounded-xl bg-error-container/60 text-on-error-container text-xs font-medium">
              {error}
            </div>
          )}

          {/* Avatar & Identity */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-5 border-b border-outline-variant/25">
            <div className="w-20 h-20 rounded-full bg-surface-container overflow-hidden border border-primary/25 shrink-0">
              <SafeImage
                src={avatar}
                alt={name || profile.username}
                className="w-full h-full object-cover"
                fallbackIcon="person"
              />
            </div>
            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/35 text-xs font-semibold text-primary hover:bg-surface-container cursor-pointer">
                  <span className="material-symbols-outlined text-[16px]">add_a_photo</span>
                  <span>{avatar ? 'Change Profile Picture' : 'Upload Profile Picture'}</span>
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
              <p className="text-xs text-on-surface-variant">
                Signed up as <strong className="text-on-surface">@{profile.username}</strong> ({profile.email})
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">Display Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full or pen name"
                className={fieldCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">Literary Role</label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Poet, Essayist, Diarist..."
                className={fieldCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">City / Sanctuary</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Lisbon, Kyoto, Mumbai..."
                className={fieldCls}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
              Bio <span className="font-normal text-outline">(short literary tagline shown on your folio)</span>
            </label>
            <input
              type="text"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="e.g., Collecting quiet mornings, old paperbacks, and rainy-day essays."
              className={fieldCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
              About Me <span className="font-normal text-outline">(your story, inspirations &amp; voice)</span>
            </label>
            <textarea
              rows={3}
              value={aboutMe}
              onChange={(e) => setAboutMe(e.target.value)}
              placeholder="Tell fellow readers what moves you to write, the books you return to, and the subjects you love..."
              className={fieldCls}
            />
          </div>

          {/* Literary Preferences */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-on-surface-variant">
                Reading &amp; Writing Preferences
              </label>
              <span className="text-[11px] text-primary font-medium">{preferences.length} selected</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[...new Set([...LITERARY_PREFERENCE_OPTIONS, ...preferences])].map((pref) => {
                const active = preferences.includes(pref);
                return (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => toggleItem(preferences, setPreferences, pref)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                      active
                        ? 'bg-inverse-surface text-inverse-on-surface border-inverse-surface shadow-sm'
                        : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30 hover:border-primary/40'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {pref}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={customPref}
                onChange={(e) => setCustomPref(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustom(customPref, setCustomPref, preferences, setPreferences);
                  }
                }}
                placeholder="Add custom preference (e.g., Magical Realism)..."
                className={fieldCls}
              />
              <button
                type="button"
                onClick={() => addCustom(customPref, setCustomPref, preferences, setPreferences)}
                className="px-4 py-2 rounded-xl bg-surface-container text-xs font-semibold text-on-surface hover:bg-surface-container-high cursor-pointer shrink-0"
              >
                Add
              </button>
            </div>
          </div>

          {/* Hobbies */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-on-surface-variant">Hobbies &amp; Rituals</label>
              <span className="text-[11px] text-primary font-medium">{hobbies.length} selected</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[...new Set([...HOBBY_SUGGESTIONS, ...hobbies])].map((hobby) => {
                const active = hobbies.includes(hobby);
                return (
                  <button
                    key={hobby}
                    type="button"
                    onClick={() => toggleItem(hobbies, setHobbies, hobby)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                      active
                        ? 'bg-primary text-on-primary border-primary shadow-sm'
                        : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30 hover:border-primary/40'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {hobby}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={customHobby}
                onChange={(e) => setCustomHobby(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustom(customHobby, setCustomHobby, hobbies, setHobbies);
                  }
                }}
                placeholder="Add another hobby (e.g., Fountain Pens, Baking)..."
                className={fieldCls}
              />
              <button
                type="button"
                onClick={() => addCustom(customHobby, setCustomHobby, hobbies, setHobbies)}
                className="px-4 py-2 rounded-xl bg-surface-container text-xs font-semibold text-on-surface hover:bg-surface-container-high cursor-pointer shrink-0"
              >
                Add
              </button>
            </div>
          </div>

          {/* Mentor & Writing Sensibility */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-outline-variant/25">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-2">Preferred Prose Pacing</label>
              <div className="flex flex-wrap gap-2">
                {(['Reflective', 'Lyrical', 'Concise'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPacing(p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      pacing === p ? 'bg-inverse-surface text-inverse-on-surface' : 'bg-surface-container text-on-surface'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-2">Mentor Critique Tone</label>
              <div className="flex flex-wrap gap-2">
                {(['Socratic', 'Gentle', 'Direct'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCritiqueTone(t)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      critiqueTone === t ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={busy}
              className="px-6 py-3 rounded-xl bg-inverse-surface text-inverse-on-surface text-sm font-semibold shadow-md hover:opacity-95 disabled:opacity-50 flex items-center gap-2 cursor-pointer"
            >
              <span>{busy ? 'Saving Profile...' : 'Complete Setup & Enter Sanctuary'}</span>
              <span className="material-symbols-outlined text-[18px]">north_east</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
