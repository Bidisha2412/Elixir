import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { INITIAL_PROFILE, INITIAL_WRITEUPS } from '../src/data/initialData.ts';
import type { AuthorProfile, WriteUpComment, WriteUpPost } from '../src/types.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(__dirname, '../data');
const DB_PATH = path.join(DATA_DIR, 'elixr-db.json');

export interface StoredUser extends AuthorProfile {
  id: string;
  email: string;
  username: string;
  passwordHash: string;
  createdAt: string;
}

interface SessionRecord {
  token: string;
  userId: string;
  createdAt: string;
}

interface DatabaseSchema {
  users: StoredUser[];
  sessions: SessionRecord[];
  posts: WriteUpPost[];
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase().replace(/^@+/, '');
}

export function sanitizeUser(user: StoredUser): AuthorProfile {
  const { passwordHash: _omit, ...profile } = user;
  return profile;
}

function createInitialDb(): DatabaseSchema {
  const starterUser: StoredUser = {
    ...INITIAL_PROFILE,
    id: INITIAL_PROFILE.id || 'user-elena',
    email: INITIAL_PROFILE.email || 'elena@elixr.press',
    username: INITIAL_PROFILE.username,
    passwordHash: hashPassword('sanctuary123'),
    createdAt: '2026-11-20T08:00:00.000Z',
  };
  return {
    users: [starterUser],
    sessions: [],
    posts: INITIAL_WRITEUPS,
  };
}

function loadDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      users: Array.isArray(parsed.users) && parsed.users.length ? parsed.users : createInitialDb().users,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      posts: Array.isArray(parsed.posts) ? parsed.posts : INITIAL_WRITEUPS,
    };
  } catch {
    return createInitialDb();
  }
}

function saveDb(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

export function isUsernameAvailable(usernameRaw: string): { available: boolean; normalized: string; valid: boolean } {
  const normalized = normalizeUsername(usernameRaw);
  const valid = /^[a-z0-9_]{3,24}$/.test(normalized);
  if (!valid) return { available: false, normalized, valid: false };
  const db = loadDb();
  const exists = db.users.some((u) => u.username.toLowerCase() === normalized);
  return { available: !exists, normalized, valid: true };
}

export function createUserAccount(input: {
  email: string;
  password: string;
  username: string;
  name?: string;
  avatar?: string;
}): { token: string; user: AuthorProfile } {
  const email = input.email.trim().toLowerCase();
  const username = normalizeUsername(input.username);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!/^[a-z0-9_]{3,24}$/.test(username)) {
    throw new Error('Username must be 3–24 characters using letters, numbers, or underscores.');
  }
  if (input.password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  const db = loadDb();
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error('An account with this email already exists. Try signing in.');
  }
  if (db.users.some((u) => u.username.toLowerCase() === username)) {
    throw new Error(`The username @${username} is already taken.`);
  }

  const id = `user-${crypto.randomUUID()}`;
  const displayName = input.name?.trim() || username;
  const newUser: StoredUser = {
    id,
    email,
    username,
    name: displayName,
    role: 'Independent Writer',
    location: 'Sanctuary Member',
    aboutMe: '',
    bio: '',
    preferences: [],
    hobbies: [],
    avatar: input.avatar || '',
    profileCompleted: false,
    readingList: [],
    daysOfPractice: 1,
    wordsCrafted: 0,
    anthologiesCount: 0,
    pacing: 'Reflective',
    critiqueTone: 'Socratic',
    atmosphere: 'warm',
    fontSize: 'standard',
    passwordHash: hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };

  const token = crypto.randomBytes(32).toString('hex');
  db.users.push(newUser);
  db.sessions.push({ token, userId: id, createdAt: new Date().toISOString() });
  saveDb(db);
  return { token, user: sanitizeUser(newUser) };
}

export function loginUserAccount(identifierRaw: string, password: string): { token: string; user: AuthorProfile } {
  const identifier = identifierRaw.trim().toLowerCase().replace(/^@+/, '');
  if (!identifier || !password) {
    throw new Error('Please enter both your email/username and password.');
  }
  const db = loadDb();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === identifier || u.username.toLowerCase() === identifier,
  );
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new Error('Invalid email/username or password.');
  }
  const token = crypto.randomBytes(32).toString('hex');
  db.sessions.push({ token, userId: user.id, createdAt: new Date().toISOString() });
  saveDb(db);
  return { token, user: sanitizeUser(user) };
}

export function getUserByToken(token?: string): AuthorProfile | null {
  if (!token) return null;
  const db = loadDb();
  const session = db.sessions.find((s) => s.token === token);
  if (!session) return null;
  const user = db.users.find((u) => u.id === session.userId);
  return user ? sanitizeUser(user) : null;
}

export function logoutToken(token?: string): void {
  if (!token) return;
  const db = loadDb();
  db.sessions = db.sessions.filter((s) => s.token !== token);
  saveDb(db);
}

export function updateUserProfile(userId: string, patch: Partial<AuthorProfile>): AuthorProfile {
  const db = loadDb();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx === -1) throw new Error('Account not found.');

  const current = db.users[idx];
  const updated: StoredUser = {
    ...current,
    name: typeof patch.name === 'string' ? patch.name.trim() || current.name : current.name,
    role: typeof patch.role === 'string' ? patch.role.trim() || current.role : current.role,
    location: typeof patch.location === 'string' ? patch.location.trim() : current.location,
    aboutMe: typeof patch.aboutMe === 'string' ? patch.aboutMe.trim() : current.aboutMe,
    bio: typeof patch.bio === 'string' ? patch.bio.trim() : current.bio,
    preferences: Array.isArray(patch.preferences) ? patch.preferences : current.preferences,
    hobbies: Array.isArray(patch.hobbies) ? patch.hobbies : current.hobbies,
    avatar: typeof patch.avatar === 'string' ? patch.avatar : current.avatar,
    profileCompleted: typeof patch.profileCompleted === 'boolean' ? patch.profileCompleted : current.profileCompleted,
    readingList: Array.isArray(patch.readingList) ? patch.readingList : current.readingList,
    pacing: patch.pacing || current.pacing,
    critiqueTone: patch.critiqueTone || current.critiqueTone,
    atmosphere: patch.atmosphere || current.atmosphere,
    fontSize: patch.fontSize || current.fontSize,
  };
  db.users[idx] = updated;

  db.posts = db.posts.map((post) =>
    post.authorId === userId
      ? { ...post, authorName: updated.name, authorAvatar: updated.avatar, authorRole: updated.role }
      : post,
  );
  saveDb(db);
  return sanitizeUser(updated);
}

export function listPosts(): WriteUpPost[] {
  const db = loadDb();
  return [...db.posts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function createWriteUpPost(
  author: AuthorProfile,
  input: {
    title: string;
    content: string;
    category?: string;
    tags?: string[];
    image?: string;
    paperTheme?: WriteUpPost['paperTheme'];
  },
): WriteUpPost {
  const content = input.content.trim();
  const title = input.title.trim() || 'Untitled Reflection';
  if (!content) {
    throw new Error('Please write something before publishing your post.');
  }
  const words = `${title} ${content}`.trim().split(/\s+/).filter(Boolean).length;
  const readTime = `${Math.max(1, Math.round(words / 180))} min read`;

  const post: WriteUpPost = {
    id: `post-${crypto.randomUUID()}`,
    authorId: author.id || `user-${author.username}`,
    authorName: author.name || author.username,
    authorUsername: author.username,
    authorAvatar: author.avatar,
    authorRole: author.role || 'EliXR Writer',
    title,
    content,
    category: input.category?.trim() || 'Personal Essay',
    tags: Array.isArray(input.tags) ? input.tags.filter(Boolean).slice(0, 6) : [],
    image: input.image || undefined,
    paperTheme: input.paperTheme || 'warm',
    readTime,
    createdAt: new Date().toISOString(),
    likes: [],
    bookmarks: [],
    comments: [],
  };

  const db = loadDb();
  db.posts.unshift(post);
  saveDb(db);
  return post;
}

export function togglePostLike(postId: string, userId: string): WriteUpPost {
  const db = loadDb();
  const post = db.posts.find((p) => p.id === postId);
  if (!post) throw new Error('Write-up post not found.');
  const exists = post.likes.includes(userId);
  post.likes = exists ? post.likes.filter((id) => id !== userId) : [...post.likes, userId];
  saveDb(db);
  return post;
}

export function togglePostBookmark(postId: string, userId: string): WriteUpPost {
  const db = loadDb();
  const post = db.posts.find((p) => p.id === postId);
  if (!post) throw new Error('Write-up post not found.');
  const exists = post.bookmarks.includes(userId);
  post.bookmarks = exists ? post.bookmarks.filter((id) => id !== userId) : [...post.bookmarks, userId];
  saveDb(db);
  return post;
}

export function addPostComment(postId: string, author: AuthorProfile, textRaw: string): WriteUpPost {
  const text = textRaw.trim();
  if (!text) throw new Error('Comment cannot be empty.');
  const db = loadDb();
  const post = db.posts.find((p) => p.id === postId);
  if (!post) throw new Error('Write-up post not found.');
  const comment: WriteUpComment = {
    id: `cmt-${crypto.randomUUID()}`,
    authorId: author.id || `user-${author.username}`,
    authorName: author.name || author.username,
    authorUsername: author.username,
    authorAvatar: author.avatar,
    text,
    createdAt: new Date().toISOString(),
  };
  post.comments.push(comment);
  saveDb(db);
  return post;
}

export function deleteWriteUpPost(postId: string, userId: string): void {
  const db = loadDb();
  const post = db.posts.find((p) => p.id === postId);
  if (!post) throw new Error('Post not found.');
  if (post.authorId !== userId) throw new Error('You can only delete your own write-up posts.');
  db.posts = db.posts.filter((p) => p.id !== postId);
  saveDb(db);
}
