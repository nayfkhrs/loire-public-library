import type {
  AccessLevel,
  CollectionDomain,
  CollectionItem,
  DublinCoreMetadata,
  Moodboard,
  ReadingTrail,
  SortOption,
  UserAccount,
} from '../types/library';

export interface CollectionFilterOptions {
  domain?: CollectionDomain | 'all';
  category?: string;
  query?: string;
  sortBy?: SortOption;
  accessLevel?: AccessLevel | 'all';
}

export function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

export function matchesCollectionQuery(item: CollectionItem, rawQuery: string): boolean {
  const q = normalizeText(rawQuery);
  if (!q) return true;

  const terms = q.split(/\s+/).filter(Boolean);
  const searchableFields = [
    item.dublinCore.title,
    item.dublinCore.creator,
    item.dublinCore.publisher,
    item.dublinCore.coverage,
    item.dublinCore.source,
    item.dublinCore.identifier,
    item.dublinCore.description.en,
    item.dublinCore.description.id,
    item.category,
    item.domain,
    item.originRegion || '',
    item.edition || '',
    ...item.dublinCore.subject,
    ...item.keywords,
  ]
    .join(' ')
    .toLowerCase();

  return terms.every((term) => searchableFields.includes(term));
}

export function filterAndSortCollections(
  items: CollectionItem[],
  options: CollectionFilterOptions = {}
): CollectionItem[] {
  const {
    domain = 'all',
    category = 'all',
    query = '',
    sortBy = 'newest',
    accessLevel = 'all',
  } = options;

  const filtered = items.filter((item) => {
    if (domain !== 'all' && item.domain !== domain) return false;
    if (
      category &&
      category !== 'all' &&
      normalizeText(item.category) !== normalizeText(category)
    ) {
      return false;
    }
    if (accessLevel !== 'all' && item.accessLevel !== accessLevel) return false;
    if (query && !matchesCollectionQuery(item, query)) return false;
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'title') {
      return a.dublinCore.title.localeCompare(b.dublinCore.title, 'en', {
        sensitivity: 'base',
      });
    }
    const dateCompare = b.createdAt.localeCompare(a.createdAt);
    if (dateCompare !== 0) return dateCompare;
    return b.dublinCore.date.localeCompare(a.dublinCore.date);
  });
}

export interface ScoredRecommendation {
  item: CollectionItem;
  score: number;
  matchedReasons: string[];
}

export function getMoodRecommendations(
  items: CollectionItem[],
  moodboard: Moodboard,
  limit = 6
): ScoredRecommendation[] {
  const moodGenres = new Set(moodboard.matchingGenres.map(normalizeText));
  const moodSubjects = new Set(moodboard.matchingSubjects.map(normalizeText));

  const scored: ScoredRecommendation[] = items
    .map((item) => {
      let score = 0;
      const reasons: string[] = [];

      if (item.moodTags.some((tag) => normalizeText(tag) === normalizeText(moodboard.id))) {
        score += 5;
        reasons.push(moodboard.name);
      }

      if (moodGenres.has(normalizeText(item.category))) {
        score += 3;
        reasons.push(item.category);
      }

      const subjectMatches = [
        ...item.dublinCore.subject,
        ...item.keywords,
      ].filter((s) => moodSubjects.has(normalizeText(s)));

      if (subjectMatches.length > 0) {
        score += subjectMatches.length * 2;
        reasons.push(...subjectMatches.slice(0, 2));
      }

      return {
        item,
        score,
        matchedReasons: Array.from(new Set(reasons)),
      };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.item.createdAt.localeCompare(a.item.createdAt));

  // Ensure cross-domain representation across all 3 Loire collection domains
  const domains: CollectionDomain[] = ['ebook', 'magazine', 'heritage'];
  const picked: ScoredRecommendation[] = [];
  const usedIds = new Set<string>();

  for (const domain of domains) {
    const bestForDomain = scored.find((entry) => entry.item.domain === domain);
    if (bestForDomain) {
      picked.push(bestForDomain);
      usedIds.add(bestForDomain.item.id);
    }
  }

  for (const entry of scored) {
    if (picked.length >= limit) break;
    if (!usedIds.has(entry.item.id)) {
      picked.push(entry);
      usedIds.add(entry.item.id);
    }
  }

  return picked.slice(0, limit);
}

export interface ResolvedTrailStep {
  stepIndex: number;
  item: CollectionItem;
  curatorNote: { en: string; id: string };
}

export function resolveTrailSteps(
  trail: ReadingTrail,
  items: CollectionItem[]
): ResolvedTrailStep[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  const resolved: ResolvedTrailStep[] = [];

  for (const step of trail.steps) {
    const found = byId.get(step.collectionId);
    if (found) {
      resolved.push({
        stepIndex: resolved.length,
        item: found,
        curatorNote: step.curatorNote,
      });
    }
  }

  return resolved;
}

export function canUserAccessFullContent(
  item: CollectionItem,
  user: UserAccount | null
): boolean {
  if (item.accessLevel === 'open_access') return true;
  if (item.accessLevel === 'member_access') return Boolean(user && user.active);
  if (item.accessLevel === 'archival_restricted') return Boolean(user && user.role === 'admin');
  return false;
}

export interface DublinCoreValidationResult {
  valid: boolean;
  missingFields: (keyof DublinCoreMetadata)[];
}

export function validateDublinCoreMetadata(
  dc: DublinCoreMetadata
): DublinCoreValidationResult {
  const missingFields: (keyof DublinCoreMetadata)[] = [];

  if (!dc.title.trim()) missingFields.push('title');
  if (!dc.creator.trim()) missingFields.push('creator');
  if (dc.subject.length === 0) missingFields.push('subject');
  if (!dc.description.en.trim() || !dc.description.id.trim()) {
    missingFields.push('description');
  }
  if (!dc.publisher.trim()) missingFields.push('publisher');
  if (!dc.date.trim()) missingFields.push('date');
  if (!dc.type.trim()) missingFields.push('type');
  if (!dc.format.trim()) missingFields.push('format');
  if (!dc.identifier.trim()) missingFields.push('identifier');
  if (!dc.language.trim()) missingFields.push('language');
  if (!dc.source.trim()) missingFields.push('source');
  if (!dc.coverage.trim()) missingFields.push('coverage');
  if (!dc.rights.trim()) missingFields.push('rights');

  return {
    valid: missingFields.length === 0,
    missingFields,
  };
}

export interface LibraryStats {
  totalCollections: number;
  ebookCount: number;
  magazineCount: number;
  heritageCount: number;
  openAccessCount: number;
  memberAccessCount: number;
  restrictedCount: number;
  totalUsers: number;
  totalMoodboards: number;
  totalTrails: number;
}

export function computeLibraryStats(
  items: CollectionItem[],
  users: UserAccount[],
  moodboards: Moodboard[],
  trails: ReadingTrail[]
): LibraryStats {
  return {
    totalCollections: items.length,
    ebookCount: items.filter((i) => i.domain === 'ebook').length,
    magazineCount: items.filter((i) => i.domain === 'magazine').length,
    heritageCount: items.filter((i) => i.domain === 'heritage').length,
    openAccessCount: items.filter((i) => i.accessLevel === 'open_access').length,
    memberAccessCount: items.filter((i) => i.accessLevel === 'member_access').length,
    restrictedCount: items.filter((i) => i.accessLevel === 'archival_restricted').length,
    totalUsers: users.length,
    totalMoodboards: moodboards.length,
    totalTrails: trails.length,
  };
}
