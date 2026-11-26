import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canUserAccessFullContent,
  computeLibraryStats,
  filterAndSortCollections,
  getMoodRecommendations,
  resolveTrailSteps,
  validateDublinCoreMetadata,
} from './libraryLogic';
import type { CollectionItem, Moodboard, ReadingTrail, UserAccount } from '../types/library';

const sampleItems: CollectionItem[] = [
  {
    id: 'ebook-1',
    domain: 'ebook',
    category: 'Romance',
    coverUrl: '/cover1.jpg',
    keywords: ['letters', 'conservatory', 'botany'],
    moodTags: ['cozy-afternoon', 'dreamy-romance'],
    accessLevel: 'open_access',
    digitalFileContent: { en: ['Chapter 1'], id: ['Bab 1'] },
    createdAt: '2026-10-01',
    dublinCore: {
      title: 'Letters from the Loire Conservatory',
      creator: 'Claire Beaumont',
      subject: ['Epistolary Fiction', 'Botanical Romance'],
      description: { en: 'An epistolary romance.', id: 'Roman epistolari.' },
      publisher: 'Loire Literary Press',
      date: '2024',
      type: 'Text',
      format: 'EPUB',
      identifier: 'LPL-EB-001',
      language: 'English',
      source: 'Loire Digital Press',
      coverage: 'Loire Valley, Contemporary',
      rights: 'Open Access CC BY-NC',
    },
  },
  {
    id: 'mag-1',
    domain: 'magazine',
    category: 'Fashion',
    coverUrl: '/cover2.jpg',
    edition: 'Issue 14',
    keywords: ['linen', 'tailoring', 'minimalist'],
    moodTags: ['cozy-afternoon'],
    accessLevel: 'member_access',
    digitalFileContent: { en: ['Editorial'], id: ['Editorial'] },
    createdAt: '2026-11-01',
    dublinCore: {
      title: 'ATELIER NO. 14: Linen & Quiet Form',
      creator: 'Maison Loire Editorial',
      subject: ['Slow Fashion', 'Textiles'],
      description: { en: 'Autumn linen study.', id: 'Kajian linen musim gugur.' },
      publisher: 'Atelier Loire',
      date: '2026-11',
      type: 'Periodical',
      format: 'PDF Magazine',
      identifier: 'LPL-MG-014',
      language: 'English / Bilingual Notes',
      source: 'Loire Periodicals',
      coverage: '2026',
      rights: 'Member Access Only',
    },
  },
  {
    id: 'her-1',
    domain: 'heritage',
    category: 'Local Heritage',
    coverUrl: '/cover3.jpg',
    originRegion: 'Surakarta, Central Java',
    keywords: ['batik', 'soga', 'natural dye', 'textiles'],
    moodTags: ['cozy-afternoon', 'vintage-memories'],
    accessLevel: 'open_access',
    digitalFileContent: { en: ['Archive study'], id: ['Kajian arsip'] },
    createdAt: '2026-09-15',
    dublinCore: {
      title: 'Soga Parang Textile Study',
      creator: 'Museum Conservation Unit',
      subject: ['Batik Heritage', 'Textiles'],
      description: { en: 'Traditional batik study.', id: 'Studi batik tradisional.' },
      publisher: 'Loire Heritage Archive',
      date: '1938',
      type: 'Image / Monograph',
      format: 'Archival Monograph',
      identifier: 'LPL-HR-002',
      language: 'Indonesian / English',
      source: 'Surakarta Textile Repository',
      coverage: 'Surakarta, 1938',
      rights: 'Public Domain',
    },
  },
];

test('filterAndSortCollections filters by domain, query across multilingual descriptions, and sorts accurately', () => {
  const byTitle = filterAndSortCollections(sampleItems, { sortBy: 'title' });
  assert.equal(byTitle[0].id, 'mag-1');
  assert.equal(byTitle[2].id, 'her-1');

  const batikSearch = filterAndSortCollections(sampleItems, { query: 'batik' });
  assert.equal(batikSearch.length, 1);
  assert.equal(batikSearch[0].id, 'her-1');

  const idDescSearch = filterAndSortCollections(sampleItems, { query: 'epistolari' });
  assert.equal(idDescSearch.length, 1);
  assert.equal(idDescSearch[0].id, 'ebook-1');
});

test('getMoodRecommendations returns cross-domain scored matches without randomness', () => {
  const cozyMood: Moodboard = {
    id: 'cozy-afternoon',
    name: 'Cozy Afternoon',
    imageUrl: '/mood.jpg',
    palette: ['#FAF7F2', '#6B442A'],
    description: { en: 'Warm tea and calm reading.', id: 'Teh hangat dan bacaan tenang.' },
    matchingGenres: ['Romance', 'Fashion'],
    matchingSubjects: ['Textiles'],
  };

  const recs = getMoodRecommendations(sampleItems, cozyMood, 3);
  assert.equal(recs.length, 3);
  const domains = new Set(recs.map((r) => r.item.domain));
  assert.ok(domains.has('ebook'));
  assert.ok(domains.has('magazine'));
  assert.ok(domains.has('heritage'));
});

test('resolveTrailSteps resolves ordered collection steps and skips missing IDs safely', () => {
  const trail: ReadingTrail = {
    id: 'trail-1',
    themeTitle: 'Fashion Through Time',
    description: { en: 'Textile connections.', id: 'Jejak tekstil.' },
    steps: [
      { collectionId: 'her-1', curatorNote: { en: 'Step 1', id: 'Langkah 1' } },
      { collectionId: 'missing-id', curatorNote: { en: 'Skip', id: 'Lewati' } },
      { collectionId: 'mag-1', curatorNote: { en: 'Step 2', id: 'Langkah 2' } },
    ],
  };

  const resolved = resolveTrailSteps(trail, sampleItems);
  assert.equal(resolved.length, 2);
  assert.equal(resolved[0].item.id, 'her-1');
  assert.equal(resolved[1].item.id, 'mag-1');
  assert.equal(resolved[1].stepIndex, 1);
});

test('canUserAccessFullContent enforces Open Access vs Member Access vs Admin Restricted', () => {
  const memberUser: UserAccount = {
    id: 'u1',
    name: 'Reader',
    email: 'reader@loirelibrary.org',
    password: 'pw',
    role: 'member',
    active: true,
    favorites: [],
    readingHistory: [],
    joinedAt: '2026-01-01',
  };
  const adminUser: UserAccount = { ...memberUser, id: 'u2', role: 'admin' };

  assert.equal(canUserAccessFullContent(sampleItems[0], null), true);
  assert.equal(canUserAccessFullContent(sampleItems[1], null), false);
  assert.equal(canUserAccessFullContent(sampleItems[1], memberUser), true);
  assert.equal(canUserAccessFullContent(sampleItems[1], adminUser), true);
});

test('validateDublinCoreMetadata detects missing required metadata fields', () => {
  const validResult = validateDublinCoreMetadata(sampleItems[0].dublinCore);
  assert.equal(validResult.valid, true);
  assert.equal(validResult.missingFields.length, 0);

  const invalidResult = validateDublinCoreMetadata({
    ...sampleItems[0].dublinCore,
    title: '',
    identifier: '  ',
  });
  assert.equal(invalidResult.valid, false);
  assert.deepEqual(invalidResult.missingFields, ['title', 'identifier']);
});

test('computeLibraryStats summarizes counts accurately', () => {
  const stats = computeLibraryStats(sampleItems, [], [], []);
  assert.equal(stats.totalCollections, 3);
  assert.equal(stats.ebookCount, 1);
  assert.equal(stats.magazineCount, 1);
  assert.equal(stats.heritageCount, 1);
  assert.equal(stats.openAccessCount, 2);
  assert.equal(stats.memberAccessCount, 1);
});
