export type ScreenId =
  | 'splash'
  | 'onboarding'
  | 'auth'
  | 'profile-setup'
  | 'home'
  | 'discover'
  | 'studio'
  | 'mentor'
  | 'archive'
  | 'folio';

export type AtmosphereMode = 'warm' | 'candlelit' | 'nocturne';
export type PrivacyState = 'Private Draft' | 'Shared with Mentor' | 'Ready for Review';
export type PaperTheme = 'warm' | 'sepia' | 'nocturne' | 'sage' | 'blush';

export interface SavedBook {
  id: string;
  title: string;
  author: string;
  year?: string;
  status: string;
  coverUrl?: string;
  infoUrl?: string;
}

export interface DiscoveredBook {
  id: string;
  title: string;
  author: string;
  year?: string;
  description: string;
  whyItFits?: string;
  subjects: string[];
  coverUrl?: string;
  infoUrl?: string;
  source: string;
}

export interface Manuscript {
  id: string;
  title: string;
  genre: string;
  folioId: string;
  folioName: string;
  dateLabel: string;
  updatedLabel: string;
  status: 'draft' | 'published';
  privacy: PrivacyState;
  progressPercent?: number;
  draftVersion: string;
  reflectionCount: number;
  image?: string;
  imageCaption?: string;
  pullQuote?: string;
  pullQuoteSource?: string;
  paragraphs: string[];
  highlightedPhrase?: string;
  craftNoteTitle?: string;
  craftNoteBody?: string;
  reads?: number;
  highlights?: number;
  issueLabel?: string;
  seasonLabel?: string;
}

export interface CuratedStory {
  id: string;
  title: string;
  author: string;
  authorRole?: string;
  authorInitials?: string;
  category: string;
  readTime: string;
  excerpt: string;
  fullText: string[];
  image: string;
  badge?: string;
  highlightsCount?: number;
  bookmarked: boolean;
  isFeatured?: boolean;
}

export interface WriteUpComment {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  text: string;
  createdAt: string;
}

export interface WriteUpPost {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  authorRole?: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  image?: string;
  paperTheme: PaperTheme;
  readTime?: string;
  createdAt: string;
  likes: string[];
  bookmarks: string[];
  comments: WriteUpComment[];
  isAiSuggested?: boolean;
  suggestionReason?: string;
}

export interface FolioCollection {
  id: string;
  name: string;
  description: string;
  essayCount: number;
  updatedLabel: string;
  icon: 'folder_special' | 'auto_stories' | 'book_2';
  accent: 'primary' | 'secondary';
}

export interface VoiceAuthor {
  id: string;
  name: string;
  username?: string;
  discipline: string;
  bio: string;
  avatar: string;
  following: boolean;
}

export interface MentorAnalysis {
  resonanceLabel: string;
  voiceAssessment: string;
  targetPhrase: string;
  suggestedPhrase: string;
  tuningRationale: string;
  sensoryTitle: string;
  sensorySubtitle: string;
  sensoryPrompt: string;
  sensorySeeds: string[];
  metaphorTitle: string;
  metaphorSubtitle: string;
  metaphorQuestion: string;
  marginaliaPrompts: { prompt: string; effect: string }[];
}

export interface AuthorProfile {
  id?: string;
  email?: string;
  username: string;
  name: string;
  role: string;
  location: string;
  aboutMe: string;
  bio: string;
  preferences: string[];
  hobbies: string[];
  avatar: string;
  profileCompleted: boolean;
  readingList: SavedBook[];
  daysOfPractice: number;
  wordsCrafted: number;
  anthologiesCount: number;
  pacing: 'Reflective' | 'Lyrical' | 'Concise';
  critiqueTone: 'Socratic' | 'Gentle' | 'Direct';
  atmosphere: AtmosphereMode;
  fontSize: 'standard' | 'generous';
}
