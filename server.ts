import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { Type } from '@google/genai';
import {
  askJson,
  discoverBooks,
  generateWriteUpSuggestions,
  getActiveModelLabel,
  str,
} from './server/gemini.ts';
import {
  addPostComment,
  createUserAccount,
  createWriteUpPost,
  deleteWriteUpPost,
  getUserByToken,
  isUsernameAvailable,
  listPosts,
  loginUserAccount,
  logoutToken,
  togglePostBookmark,
  togglePostLike,
  updateUserProfile,
} from './server/store.ts';
import type { AuthorProfile } from './src/types.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

function extractToken(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return undefined;
  return auth.slice(7).trim() || undefined;
}

function requireUser(req: Request, res: Response): AuthorProfile | null {
  const user = getUserByToken(extractToken(req));
  if (!user) {
    res.status(401).json({ error: 'Please sign in to perform this action.' });
    return null;
  }
  return user;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      model: getActiveModelLabel(),
      geminiConfigured: !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY',
    });
  });

  // --- Authentication & Profile Setup ---
  app.get('/api/auth/check-username', (req, res) => {
    const username = String(req.query.username || '');
    res.json(isUsernameAvailable(username));
  });

  app.post('/api/auth/signup', (req, res) => {
    try {
      const { email, password, username, name, avatar } = req.body ?? {};
      const result = createUserAccount({
        email: String(email || ''),
        password: String(password || ''),
        username: String(username || ''),
        name: typeof name === 'string' ? name : undefined,
        avatar: typeof avatar === 'string' ? avatar : undefined,
      });
      res.status(201).json(result);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to create account.' });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    try {
      const { identifier, password } = req.body ?? {};
      const result = loginUserAccount(String(identifier || ''), String(password || ''));
      res.json(result);
    } catch (err) {
      res.status(401).json({ error: err instanceof Error ? err.message : 'Invalid credentials.' });
    }
  });

  app.get('/api/auth/me', (req, res) => {
    const user = getUserByToken(extractToken(req));
    if (!user) {
      res.status(401).json({ error: 'Session expired or not signed in.' });
      return;
    }
    res.json({ user });
  });

  app.post('/api/auth/logout', (req, res) => {
    logoutToken(extractToken(req));
    res.json({ ok: true });
  });

  app.put('/api/profile', (req, res) => {
    const user = requireUser(req, res);
    if (!user || !user.id) return;
    try {
      const updated = updateUserProfile(user.id, req.body ?? {});
      res.json({ user: updated });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to update profile.' });
    }
  });

  // --- Instagram-style Write-Up Posts ---
  app.get('/api/posts', (_req, res) => {
    res.json({ posts: listPosts() });
  });

  app.post('/api/posts', (req, res) => {
    const user = requireUser(req, res);
    if (!user) return;
    try {
      const { title, content, category, tags, image, paperTheme } = req.body ?? {};
      const post = createWriteUpPost(user, {
        title: String(title || ''),
        content: String(content || ''),
        category: typeof category === 'string' ? category : undefined,
        tags: Array.isArray(tags) ? tags.map(String) : undefined,
        image: typeof image === 'string' ? image : undefined,
        paperTheme,
      });
      res.status(201).json({ post });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to publish write-up.' });
    }
  });

  app.post('/api/posts/:id/like', (req, res) => {
    const user = requireUser(req, res);
    if (!user?.id) return;
    try {
      const post = togglePostLike(req.params.id, user.id);
      res.json({ post });
    } catch (err) {
      res.status(404).json({ error: err instanceof Error ? err.message : 'Post not found.' });
    }
  });

  app.post('/api/posts/:id/bookmark', (req, res) => {
    const user = requireUser(req, res);
    if (!user?.id) return;
    try {
      const post = togglePostBookmark(req.params.id, user.id);
      res.json({ post });
    } catch (err) {
      res.status(404).json({ error: err instanceof Error ? err.message : 'Post not found.' });
    }
  });

  app.post('/api/posts/:id/comments', (req, res) => {
    const user = requireUser(req, res);
    if (!user) return;
    try {
      const post = addPostComment(req.params.id, user, String(req.body?.text || ''));
      res.status(201).json({ post });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to add comment.' });
    }
  });

  app.delete('/api/posts/:id', (req, res) => {
    const user = requireUser(req, res);
    if (!user?.id) return;
    try {
      deleteWriteUpPost(req.params.id, user.id);
      res.json({ ok: true });
    } catch (err) {
      res.status(403).json({ error: err instanceof Error ? err.message : 'Unable to delete post.' });
    }
  });

  // --- Discover: Books from Web + Gemini Literary Index & Write-Up Reels ---
  app.get('/api/discover/books', async (req, res) => {
    try {
      const query = String(req.query.q || '');
      const preferences = String(req.query.preferences || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const hobbies = String(req.query.hobbies || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const data = await discoverBooks({ query, preferences, hobbies });
      res.json(data);
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Unable to fetch books.' });
    }
  });

  app.post('/api/discover/writeups', async (req, res) => {
    try {
      const { preferences, hobbies, query } = req.body ?? {};
      const suggestions = await generateWriteUpSuggestions({
        preferences: Array.isArray(preferences) ? preferences : [],
        hobbies: Array.isArray(hobbies) ? hobbies : [],
        query: typeof query === 'string' ? query : '',
      });
      res.json({ writeups: suggestions });
    } catch (err) {
      console.error('discover writeups error:', err);
      res.status(502).json({ error: err instanceof Error ? err.message : 'Unable to curate write-up suggestions.' });
    }
  });

  // --- Gemini Literary Mentor ---
  app.post('/api/mentor/analyze', async (req, res) => {
    try {
      const { title, genre, passage, fullText, sensibility } = req.body ?? {};
      if (!passage || typeof passage !== 'string') {
        res.status(400).json({ error: 'A passage of prose is required for editorial contemplation.' });
        return;
      }
      const parsed = await askJson(
        `You are Elena Vance, Senior Prose Reader and Literary Mentor at EliXR Literary Sanctuary.
Analyze the following passage from the manuscript "${title || 'Untitled Reflection'}" (${genre || 'Personal Essay'}).

Sensibility settings:
- Pacing preference: ${sensibility?.pacing || 'Reflective'}
- Critique tone: ${sensibility?.critiqueTone || 'Socratic'}

Passage in contemplation:
"""
${passage}
"""

Broader manuscript context:
"""
${String(fullText || passage).slice(0, 2000)}
"""

Provide thoughtful, literary editorial mentorship honoring the author's sovereign voice. Pick one exact short phrase (3 to 6 words) verbatim from the "Passage in contemplation" as targetPhrase, and suggest a nuanced literary refinement as suggestedPhrase.`,
        'You are a refined literary editor with the sensibility of Kinfolk, Joan Didion, and Gaston Bachelard. Be warm, perceptive, never mechanical or formulaic. Return valid JSON matching the schema.',
        {
          resonanceLabel: str('Short 2-word editorial assessment such as High Resonance or Quiet Tension.'),
          voiceAssessment: str('Two to three sentences analyzing acoustic pacing, syntax, and voice.'),
          targetPhrase: str('An exact 3 to 6 word phrase taken verbatim from the passage.'),
          suggestedPhrase: str('A refined literary alternative for targetPhrase.'),
          tuningRationale: str('One to two sentences explaining why the tuning deepens sensory cadence.'),
          sensoryTitle: str('Short 3-4 word sensory exploration heading.'),
          sensorySubtitle: str('Short tactile subtitle.'),
          sensoryPrompt: str('Two sentences inviting deeper tactile or olfactory detail.'),
          sensorySeeds: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Three short evocative sensory phrases (2-4 words each).' },
          metaphorTitle: str('Short heading unpacking a motif in the passage.'),
          metaphorSubtitle: str('Short thematic subtitle.'),
          metaphorQuestion: str('Two sentences offering a Socratic reflection on the passage tension.'),
          marginaliaPrompts: {
            type: Type.ARRAY,
            items: { type: Type.OBJECT, properties: { prompt: { type: Type.STRING }, effect: { type: Type.STRING } } },
            description: 'Two concrete marginalia prompts for the next paragraph.',
          },
        },
      );
      res.json(parsed);
    } catch (err) {
      console.error('analyze error:', err);
      res.status(502).json({ error: err instanceof Error ? err.message : 'Unable to consult the Literary Mentor.' });
    }
  });

  app.post('/api/mentor/epigraph', async (req, res) => {
    try {
      const { title, genre, excerpt } = req.body ?? {};
      const parsed = await askJson(
        `Compose an original, restrained literary epigraph (1-2 poetic sentences) to open a ${genre || 'Personal Essay'} titled "${title || 'Untitled'}".
Context excerpt:
"""
${String(excerpt || '').slice(0, 1000)}
"""`,
        'You are a literary curator. Return a concise JSON object with an evocative epigraph and a brief editorial note on its resonance.',
        { epigraph: { type: Type.STRING }, note: { type: Type.STRING } },
      );
      res.json(parsed);
    } catch (err) {
      console.error('epigraph error:', err);
      res.status(502).json({ error: err instanceof Error ? err.message : 'Unable to generate epigraph.' });
    }
  });

  app.post('/api/mentor/prompt', async (req, res) => {
    try {
      const { previousPrompt } = req.body ?? {};
      const parsed = await askJson(
        `Offer one fresh, contemplative morning writing prompt for a literary journal sanctuary. Avoid repeating: "${previousPrompt || ''}".`,
        'Craft an evocative, sensory-driven writing prompt in the spirit of personal memoir and quiet observation.',
        { prompt: str('One evocative sentence prompt.'), guidance: str('One sentence of craft guidance.'), estimatedMinutes: { type: Type.INTEGER } },
      );
      res.json(parsed);
    } catch (err) {
      console.error('prompt error:', err);
      res.status(502).json({ error: err instanceof Error ? err.message : 'Unable to generate prompt.' });
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => res.sendFile(path.join(distPath, 'index.html')));
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => console.log(`EliXR running at http://localhost:${PORT}`));
}

startServer();
