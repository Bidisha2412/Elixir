import { GoogleGenAI, Type } from '@google/genai';
import { INITIAL_DISCOVER_BOOKS } from '../src/data/initialData.ts';
import type { DiscoveredBook, PaperTheme, WriteUpPost } from '../src/types.ts';

export const str = (description: string) => ({ type: Type.STRING, description });

function getCandidateModels(): string[] {
  const configured = process.env.GEMINI_MODEL?.trim();
  const deprecated = new Set(['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash']);
  const candidates = [
    configured && !deprecated.has(configured) ? configured : null,
    'gemini-3.5-flash-lite',
    'gemini-3.8-flash',
  ].filter((m): m is string => Boolean(m));
  return [...new Set(candidates)];
}

export function getActiveModelLabel(): string {
  return getCandidateModels()[0] || 'gemini-3.5-flash-lite';
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not set. Add your key in .env to enable Gemini features.');
  }
  return new GoogleGenAI({ apiKey });
}

export async function askJson<T = Record<string, unknown>>(
  contents: string,
  systemInstruction: string,
  properties: Record<string, unknown>,
): Promise<T> {
  const ai = getGeminiClient();
  const models = getCandidateModels();
  let lastError: unknown;

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: { type: Type.OBJECT, properties: properties as never },
        },
      });
      return JSON.parse((response.text ?? '{}').trim()) as T;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Gemini request failed.');
}

interface OpenLibraryDoc {
  key?: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  subject?: string[];
  first_sentence?: string[];
}

async function fetchOpenLibraryBooks(searchTerm: string): Promise<DiscoveredBook[]> {
  try {
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(searchTerm)}&limit=6`;
    const res = await fetch(url, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) return [];
    const data = (await res.json()) as { docs?: OpenLibraryDoc[] };
    const docs = Array.isArray(data.docs) ? data.docs : [];
    return docs
      .filter((d) => d.title)
      .slice(0, 6)
      .map((d, i) => ({
        id: d.key ? `ol-${d.key.replace(/\W+/g, '-')}` : `ol-${Date.now()}-${i}`,
        title: d.title || 'Untitled Book',
        author: d.author_name?.[0] || 'Unknown Author',
        year: d.first_publish_year ? String(d.first_publish_year) : undefined,
        description:
          d.first_sentence?.[0] ||
          `Published work indexed in Open Library${d.subject?.length ? ` exploring ${d.subject.slice(0, 3).join(', ')}` : ''}.`,
        subjects: (d.subject || []).slice(0, 3),
        coverUrl: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : undefined,
        infoUrl: d.key ? `https://openlibrary.org${d.key}` : `https://openlibrary.org/search?q=${encodeURIComponent(d.title || '')}`,
        source: 'Open Library',
      }));
  } catch {
    return [];
  }
}

export async function discoverBooks(params: {
  query?: string;
  preferences?: string[];
  hobbies?: string[];
}): Promise<{ books: DiscoveredBook[]; usedSource: string }> {
  const query = params.query?.trim() || '';
  const prefs = (params.preferences || []).filter(Boolean);
  const hobbies = (params.hobbies || []).filter(Boolean);

  const webSearchTerm =
    query ||
    (prefs.length ? prefs.slice(0, 2).join(' ') : 'literary essays poetics memory');

  const webBooks = await fetchOpenLibraryBooks(webSearchTerm);

  if (webBooks.length > 0) {
    try {
      const enriched = await askJson<{
        notes: { title: string; description: string; whyItFits: string }[];
      }>(
        `Given these real books found via Open Library for "${webSearchTerm}":
${webBooks.map((b, i) => `${i + 1}. "${b.title}" by ${b.author} (${b.year || 'n.d.'})`).join('\n')}

Reader preferences: ${prefs.join(', ') || 'Personal Essays, Literary Fiction, Poetry'}
Reader hobbies: ${hobbies.join(', ') || 'Quiet reading, journaling'}

For each book, provide a concise 2-sentence literary synopsis and a 1-sentence "whyItFits" explaining why it resonates with this reader.`,
        'You are an erudite bookseller and literary curator. Return valid JSON matching the schema.',
        {
          notes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: str('Book title'),
                description: str('Concise 2-sentence literary synopsis.'),
                whyItFits: str('One sentence linking the book to the reader taste.'),
              },
            },
          },
        },
      );
      const merged = webBooks.map((b, i) => ({
        ...b,
        description: enriched.notes?.[i]?.description || b.description,
        whyItFits: enriched.notes?.[i]?.whyItFits,
        source: 'Open Library + Gemini',
      }));
      return { books: merged, usedSource: 'Open Library + Gemini' };
    } catch {
      return { books: webBooks, usedSource: 'Open Library' };
    }
  }

  try {
    const promptTopic = query
      ? `Books specifically matching the search "${query}".`
      : `A curated shelf of real, notable books aligned with these literary preferences (${prefs.join(', ') || 'Personal Essays, Literary Fiction, Poetry'}) and personal hobbies (${hobbies.join(', ') || 'Journaling, Quiet Observation'}).`;

    const result = await askJson<{
      books: {
        title: string;
        author: string;
        year: string;
        description: string;
        whyItFits: string;
        subjects: string[];
      }[];
    }>(
      `${promptTopic}
Recommend 6 real, published, verifiable books (no invented titles or fake authors). Mix timeless literary classics and acclaimed contemporary works.`,
      'You are EliXR’s Literary Bookshelf Curator powered by Gemini. Only recommend real published books with accurate authors and years.',
      {
        books: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: str('Exact title of the real published book.'),
              author: str('Full name of the real author.'),
              year: str('Original publication year as 4 digits.'),
              description: str('Evocative 2-sentence synopsis of the book.'),
              whyItFits: str('1-sentence reason why it matches the query, preferences, or hobbies.'),
              subjects: { type: Type.ARRAY, items: { type: Type.STRING }, description: '2 to 3 short subject tags.' },
            },
          },
        },
      },
    );

    const books: DiscoveredBook[] = (result.books || []).slice(0, 6).map((b, i) => ({
      id: `gem-book-${Date.now()}-${i}`,
      title: b.title,
      author: b.author,
      year: b.year,
      description: b.description,
      whyItFits: b.whyItFits,
      subjects: Array.isArray(b.subjects) ? b.subjects.slice(0, 3) : [],
      infoUrl: `https://openlibrary.org/search?q=${encodeURIComponent(`${b.title} ${b.author}`)}`,
      source: 'Gemini Literary Index',
    }));

    if (books.length > 0) {
      return { books, usedSource: 'Gemini Literary Index' };
    }
  } catch (err) {
    console.warn('Gemini book discovery fallback:', err instanceof Error ? err.message : err);
  }

  const qLower = query.toLowerCase();
  const filteredFallback = qLower
    ? INITIAL_DISCOVER_BOOKS.filter((b) =>
        [b.title, b.author, b.description, ...b.subjects].some((f) => f.toLowerCase().includes(qLower)),
      )
    : INITIAL_DISCOVER_BOOKS;

  return {
    books: filteredFallback.length ? filteredFallback : INITIAL_DISCOVER_BOOKS,
    usedSource: 'EliXR Archive Fallback',
  };
}

const THEMES: PaperTheme[] = ['warm', 'sepia', 'nocturne', 'sage', 'blush'];

export async function generateWriteUpSuggestions(params: {
  preferences?: string[];
  hobbies?: string[];
  query?: string;
}): Promise<WriteUpPost[]> {
  const prefs = (params.preferences || []).filter(Boolean);
  const hobbies = (params.hobbies || []).filter(Boolean);
  const query = params.query?.trim() || '';

  const result = await askJson<{
    writeups: {
      title: string;
      authorName: string;
      authorUsername: string;
      authorRole: string;
      category: string;
      content: string;
      tags: string[];
      suggestionReason: string;
    }[];
  }>(
    `Create 5 distinct, evocative short literary write-ups (each 2–3 tight paragraphs, 70–140 words) for a reader's Discover Write-Up Stream.
${query ? `Focus theme/search: "${query}"` : ''}
Reader's literary preferences: ${prefs.join(', ') || 'Personal Essays, Lyric Poetry, Quiet Reflections'}
Reader's hobbies: ${hobbies.join(', ') || 'Espresso, Morning Walks, Photography'}

Vary the voices and genres (e.g., Personal Essay, Lyric Poetry, Fieldnote, Book Note, Literary Fiction). Make every piece feel intimate, textured, and human—like literary Instagram write-up reels.`,
    'You are an anthology editor curating short, resonant literary write-ups for EliXR. Write luminous, concrete prose without clichés.',
    {
      writeups: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: str('Short evocative title (3-7 words).'),
            authorName: str('Realistic writer pen name.'),
            authorUsername: str('Lowercase handle without @, e.g. soren_lind.'),
            authorRole: str('Short literary descriptor, e.g. Poet · Lisbon.'),
            category: str('One of: Personal Essay, Lyric Poetry, Fieldnote, Reflection, Book Note, Literary Fiction.'),
            content: str('2-3 short paragraphs separated by double newlines.'),
            tags: { type: Type.ARRAY, items: { type: Type.STRING }, description: '2-3 lowercase single-word tags without #.' },
            suggestionReason: str('Short phrase explaining why this was suggested, e.g. Inspired by your interest in Calligraphy.'),
          },
        },
      },
    },
  );

  const now = Date.now();
  return (result.writeups || []).slice(0, 6).map((w, i) => {
    const words = `${w.title} ${w.content}`.trim().split(/\s+/).filter(Boolean).length;
    return {
      id: `ai-reel-${now}-${i}`,
      authorId: `fellow-${w.authorUsername || i}`,
      authorName: w.authorName || 'EliXR Fellow',
      authorUsername: (w.authorUsername || `fellow_${i}`).toLowerCase().replace(/[^a-z0-9_]/g, '_'),
      authorAvatar: '',
      authorRole: w.authorRole || 'Contributing Writer',
      title: w.title || 'Untitled Note',
      content: w.content || '',
      category: w.category || 'Reflection',
      tags: Array.isArray(w.tags) ? w.tags.slice(0, 3) : ['elixr'],
      paperTheme: THEMES[i % THEMES.length],
      readTime: `${Math.max(1, Math.round(words / 160))} min read`,
      createdAt: new Date(now - i * 3600_000).toISOString(),
      likes: [],
      bookmarks: [],
      comments: [],
      isAiSuggested: true,
      suggestionReason: w.suggestionReason || 'Curated for your literary palate',
    };
  });
}
