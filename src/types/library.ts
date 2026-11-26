export type Language = 'en' | 'id';

export type CollectionDomain = 'ebook' | 'magazine' | 'heritage';

export type AccessLevel = 'open_access' | 'member_access' | 'archival_restricted';

export type SortOption = 'newest' | 'title';

export type PageRoute =
  | { name: 'home' }
  | { name: 'collections'; domain?: CollectionDomain; category?: string }
  | { name: 'detail'; id: string; trailId?: string }
  | { name: 'mood'; selectedMoodId?: string }
  | { name: 'trail'; selectedTrailId?: string }
  | { name: 'search'; query?: string }
  | { name: 'about' }
  | { name: 'auth'; mode?: 'login' | 'register' }
  | { name: 'profile' }
  | { name: 'admin' };

export interface BilingualText {
  en: string;
  id: string;
}

export interface DublinCoreMetadata {
  title: string; // Original title (never translated)
  creator: string;
  subject: string[];
  description: BilingualText;
  publisher: string;
  date: string; // YYYY or YYYY-MM-DD
  type: string;
  format: string;
  identifier: string;
  language: string;
  source: string;
  coverage: string;
  rights: string;
}

export interface CollectionItem {
  id: string;
  domain: CollectionDomain;
  category: string;
  coverUrl: string;
  featured?: boolean;
  edition?: string;
  originRegion?: string;
  keywords: string[];
  moodTags: string[];
  accessLevel: AccessLevel;
  digitalFileName?: string;
  digitalFileContent: {
    en: string[];
    id: string[];
  };
  createdAt: string;
  dublinCore: DublinCoreMetadata;
}

export interface Moodboard {
  id: string;
  name: string;
  imageUrl: string;
  palette: string[];
  description: BilingualText;
  matchingGenres: string[];
  matchingSubjects: string[];
}

export interface ReadingTrailStep {
  collectionId: string;
  curatorNote: BilingualText;
}

export interface ReadingTrail {
  id: string;
  themeTitle: string;
  description: BilingualText;
  steps: ReadingTrailStep[];
}

export interface CategoryDirectory {
  ebook: string[];
  magazine: string[];
  heritage: string[];
}

export interface ReadingHistoryEntry {
  collectionId: string;
  openedAt: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'member' | 'admin';
  active: boolean;
  favorites: string[];
  readingHistory: ReadingHistoryEntry[];
  joinedAt: string;
}
