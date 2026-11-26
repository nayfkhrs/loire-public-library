import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookCopy,
  Compass,
  FolderTree,
  Palette,
  Plus,
  Trash2,
  Edit3,
  Users,
  ArrowLeft,
  Upload,
} from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { ASSET_IMAGES } from '../data/seedData';
import { translateAccessLevel, translateDomain } from '../i18n/translations';
import type {
  AccessLevel,
  CollectionDomain,
  CollectionItem,
  Moodboard,
  ReadingTrail,
} from '../types/library';
import {
  computeLibraryStats,
  validateDublinCoreMetadata,
} from '../utils/libraryLogic';

type AdminTab = 'stats' | 'collections' | 'categories' | 'moodboards' | 'trails' | 'users';

function createBlankCollection(defaultCategory: string): CollectionItem {
  return {
    id: `col-${Date.now()}`,
    domain: 'ebook',
    category: defaultCategory,
    coverUrl: ASSET_IMAGES.ebookRomance,
    featured: false,
    keywords: ['literature'],
    moodTags: ['cozy-afternoon'],
    accessLevel: 'open_access',
    digitalFileName: 'new-edition.txt',
    digitalFileContent: {
      en: ['Chapter I — Opening Paragraph'],
      id: ['Bab I — Paragraf Pembuka'],
    },
    createdAt: new Date().toISOString().slice(0, 10),
    dublinCore: {
      title: '',
      creator: '',
      subject: ['Literature'],
      description: { en: '', id: '' },
      publisher: 'Loire Public Library Press',
      date: new Date().toISOString().slice(0, 10),
      type: 'Text',
      format: 'EPUB',
      identifier: `LPL-${Date.now().toString().slice(-6)}`,
      language: 'English',
      source: 'Loire Digital Repository',
      coverage: 'Contemporary',
      rights: 'Open Access · Creative Commons CC BY-NC 4.0',
    },
  };
}

export const AdminDashboardPage: React.FC = () => {
  const {
    lang,
    t,
    currentUser,
    collections,
    categories,
    moodboards,
    trails,
    users,
    navigate,
    upsertCollection,
    deleteCollection,
    addCategory,
    removeCategory,
    updateMoodboard,
    updateTrail,
    updateUserAccount,
    showToast,
  } = useLibrary();

  const [activeTab, setActiveTab] = useState<AdminTab>('stats');
  const [editingItem, setEditingItem] = useState<CollectionItem | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [subjectText, setSubjectText] = useState('');
  const [keywordsText, setKeywordsText] = useState('');
  const [bodyEnText, setBodyEnText] = useState('');
  const [bodyIdText, setBodyIdText] = useState('');
  const [newCategoryName, setNewCategoryName] = useState<Record<CollectionDomain, string>>({
    ebook: '',
    magazine: '',
    heritage: '',
  });
  const [editingMood, setEditingMood] = useState<Moodboard | null>(null);
  const [editingTrail, setEditingTrail] = useState<ReadingTrail | null>(null);
  const [newTrailStepId, setNewTrailStepId] = useState('');

  const stats = useMemo(
    () => computeLibraryStats(collections, users, moodboards, trails),
    [collections, users, moodboards, trails]
  );

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-[#231F1C]">
          {t.admin.title}
        </h1>
        <p className="text-sm text-[#4A4038]">{t.auth.loginSubtitle}</p>
        <button
          type="button"
          onClick={() => navigate({ name: 'auth', mode: 'login' })}
          className="px-6 py-2.5 text-sm font-medium bg-[#6B442A] text-[#FAF7F2] rounded-lg cursor-pointer"
        >
          {t.nav.login}
        </button>
      </div>
    );
  }

  const startEditCollection = (item: CollectionItem) => {
    setFormError(null);
    setEditingItem(structuredClone(item));
    setSubjectText(item.dublinCore.subject.join(', '));
    setKeywordsText(item.keywords.join(', '));
    setBodyEnText(item.digitalFileContent.en.join('\n\n'));
    setBodyIdText(item.digitalFileContent.id.join('\n\n'));
  };

  const startNewCollection = () => {
    const blank = createBlankCollection(categories.ebook[0] ?? 'Romance');
    startEditCollection(blank);
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingItem) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditingItem({ ...editingItem, coverUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDigitalFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingItem) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const text = reader.result.trim();
        setBodyEnText(text);
        if (!bodyIdText.trim()) setBodyIdText(text);
        setEditingItem({ ...editingItem, digitalFileName: file.name });
      }
    };
    reader.readAsText(file);
  };

  const handleSaveCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const prepared: CollectionItem = {
      ...editingItem,
      keywords: keywordsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      digitalFileContent: {
        en: bodyEnText
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean),
        id: bodyIdText
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean),
      },
      dublinCore: {
        ...editingItem.dublinCore,
        subject: subjectText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      },
    };

    const validation = validateDublinCoreMetadata(prepared.dublinCore);
    if (!validation.valid) {
      setFormError(
        `${t.admin.validationError} (${validation.missingFields.join(', ')})`
      );
      return;
    }

    upsertCollection(prepared);
    setEditingItem(null);
    setFormError(null);
  };

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'stats', label: t.admin.tabs.stats, icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'collections', label: t.admin.tabs.collections, icon: <BookCopy className="w-4 h-4" /> },
    { id: 'categories', label: t.admin.tabs.categories, icon: <FolderTree className="w-4 h-4" /> },
    { id: 'moodboards', label: t.admin.tabs.moodboards, icon: <Palette className="w-4 h-4" /> },
    { id: 'trails', label: t.admin.tabs.trails, icon: <Compass className="w-4 h-4" /> },
    { id: 'users', label: t.admin.tabs.users, icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-[82vh] bg-[#EFE9DF]">
      {/* Distinct Dark Espresso Admin Top Strip */}
      <div className="bg-[#231F1C] text-[#FAF7F2] border-b border-[#4A4038]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#C6A36A]">
              Loire Public Library · {currentUser.name}
            </p>
            <h1 className="font-serif text-3xl font-semibold text-[#FAF7F2] mt-1">
              {t.admin.title}
            </h1>
            <p className="text-xs text-[#D7CEC0] mt-1">{t.admin.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="self-start sm:self-auto px-4 py-2 text-xs font-medium border border-[#786D62] text-[#FAF7F2] rounded-lg hover:bg-[#38312C] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t.admin.backToPortal}
          </button>
        </div>
      </div>

      {/* Main Console Layout */}
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-1.5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setEditingItem(null);
                }}
                className={`w-full px-4 py-3 rounded-lg text-left text-xs font-semibold flex items-center gap-3 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#6B442A] text-[#FAF7F2]'
                    : 'bg-[#FAF7F2] text-[#231F1C] border border-[#D7CEC0] hover:bg-[#F3EFE6]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Panel */}
        <div className="lg:col-span-9">
          {/* TAB 1: STATISTICS */}
          {activeTab === 'stats' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: t.admin.stats.totalCollections, val: stats.totalCollections },
                  { label: t.admin.stats.ebooks, val: stats.ebookCount },
                  { label: t.admin.stats.magazines, val: stats.magazineCount },
                  { label: t.admin.stats.heritage, val: stats.heritageCount },
                  { label: t.admin.stats.openAccess, val: stats.openAccessCount },
                  { label: t.admin.stats.memberAccess, val: stats.memberAccessCount },
                  { label: t.admin.stats.users, val: stats.totalUsers },
                  {
                    label: t.admin.stats.trailsAndMoods,
                    val: stats.totalTrails + stats.totalMoodboards,
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="p-5 rounded-xl bg-[#FAF7F2] border border-[#D7CEC0]"
                  >
                    <p className="text-xs text-[#786D62] mb-2">{kpi.label}</p>
                    <p className="font-sans text-3xl font-semibold text-[#231F1C] tabular-nums tracking-tight">
                      {kpi.val}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: COLLECTIONS & DUBLIN CORE */}
          {activeTab === 'collections' && (
            <div className="space-y-6">
              {!editingItem ? (
                <>
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-serif text-2xl font-semibold text-[#231F1C]">
                      {t.admin.tabs.collections} ({collections.length})
                    </h2>
                    <button
                      type="button"
                      onClick={startNewCollection}
                      className="px-4 py-2.5 text-xs font-semibold bg-[#6B442A] text-[#FAF7F2] rounded-lg hover:bg-[#54331E] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      {t.admin.addCollection}
                    </button>
                  </div>

                  <div className="bg-[#FAF7F2] border border-[#D7CEC0] rounded-xl overflow-hidden divide-y divide-[#D7CEC0]">
                    {collections.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-0.5">
                          <p className="font-serif text-lg font-semibold text-[#231F1C]">
                            {item.dublinCore.title}
                          </p>
                          <p className="text-xs text-[#786D62]">
                            {item.dublinCore.identifier} · {translateDomain(item.domain, lang)} ·{' '}
                            {item.category} · {translateAccessLevel(item.accessLevel, lang)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditCollection(item)}
                            className="px-3 py-1.5 text-xs font-medium border border-[#D7CEC0] bg-[#F3EFE6] text-[#231F1C] rounded-lg hover:border-[#6B442A] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            {t.admin.editCollection}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCollection(item.id)}
                            aria-label={`${t.admin.deleteCollection} ${item.dublinCore.title}`}
                            className="px-3 py-1.5 text-xs font-medium border border-[#9A3412]/30 text-[#9A3412] rounded-lg hover:bg-[#9A3412]/10 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {t.admin.deleteCollection}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <form
                  onSubmit={handleSaveCollection}
                  className="bg-[#FAF7F2] border border-[#D7CEC0] rounded-xl p-6 space-y-6"
                >
                  <div className="flex items-center justify-between border-b border-[#D7CEC0] pb-4">
                    <h2 className="font-serif text-2xl font-semibold text-[#231F1C]">
                      {editingItem.dublinCore.title || t.admin.addCollection}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditingItem(null)}
                      className="text-xs font-medium text-[#786D62] hover:text-[#231F1C] cursor-pointer"
                    >
                      {t.admin.cancel}
                    </button>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="p-3 rounded-lg bg-[#9A3412]/10 border border-[#9A3412]/30 text-xs font-medium text-[#9A3412]"
                    >
                      {formError}
                    </div>
                  )}

                  {/* Classification & Access */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                        {t.admin.domainLabel}
                      </label>
                      <select
                        value={editingItem.domain}
                        onChange={(e) => {
                          const dom = e.target.value as CollectionDomain;
                          setEditingItem({
                            ...editingItem,
                            domain: dom,
                            category: categories[dom][0] ?? '',
                          });
                        }}
                        className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                      >
                        <option value="ebook">{translateDomain('ebook', lang)}</option>
                        <option value="magazine">{translateDomain('magazine', lang)}</option>
                        <option value="heritage">{translateDomain('heritage', lang)}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                        {t.admin.categoryLabel}
                      </label>
                      <select
                        value={editingItem.category}
                        onChange={(e) =>
                          setEditingItem({ ...editingItem, category: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                      >
                        {categories[editingItem.domain].map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                        {t.admin.accessRightsLabel}
                      </label>
                      <select
                        value={editingItem.accessLevel}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            accessLevel: e.target.value as AccessLevel,
                          })
                        }
                        className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                      >
                        <option value="open_access">
                          {translateAccessLevel('open_access', lang)}
                        </option>
                        <option value="member_access">
                          {translateAccessLevel('member_access', lang)}
                        </option>
                        <option value="archival_restricted">
                          {translateAccessLevel('archival_restricted', lang)}
                        </option>
                      </select>
                    </div>
                  </div>

                  {/* Cover & File Upload */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="p-4 rounded-lg bg-[#F3EFE6] border border-[#D7CEC0] space-y-2">
                      <label className="block text-xs font-semibold text-[#4A4038]">
                        {t.admin.uploadCover}
                      </label>
                      <div className="flex items-center gap-3">
                        <label className="px-3 py-2 text-xs font-medium bg-[#FAF7F2] border border-[#D7CEC0] rounded-lg inline-flex items-center gap-1.5 cursor-pointer hover:border-[#6B442A]">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Choose Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleCoverUpload}
                            className="sr-only"
                          />
                        </label>
                        <select
                          value={editingItem.coverUrl}
                          onChange={(e) =>
                            setEditingItem({ ...editingItem, coverUrl: e.target.value })
                          }
                          className="flex-1 px-2.5 py-2 text-xs bg-[#FAF7F2] border border-[#D7CEC0] rounded-lg"
                        >
                          <option value={ASSET_IMAGES.ebookRomance}>Botanical Folio</option>
                          <option value={ASSET_IMAGES.ebookMystery}>Cloister Lantern</option>
                          <option value={ASSET_IMAGES.magazineFashion}>Linen Editorial</option>
                          <option value={ASSET_IMAGES.heritageBuilding}>1926 Pavilion</option>
                          <option value={ASSET_IMAGES.heritageBatik}>Soga Batik</option>
                          <option value={ASSET_IMAGES.moodCozy}>Warm Reading Chair</option>
                          <option value={ASSET_IMAGES.moodDarkAcademia}>Walnut Study</option>
                        </select>
                      </div>
                    </div>

                    <div className="p-4 rounded-lg bg-[#F3EFE6] border border-[#D7CEC0] space-y-2">
                      <label className="block text-xs font-semibold text-[#4A4038]">
                        {t.admin.uploadDigitalFile}
                      </label>
                      <div className="flex items-center gap-3">
                        <label className="px-3 py-2 text-xs font-medium bg-[#FAF7F2] border border-[#D7CEC0] rounded-lg inline-flex items-center gap-1.5 cursor-pointer hover:border-[#6B442A]">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload File</span>
                          <input
                            type="file"
                            accept=".txt,.md"
                            onChange={handleDigitalFileUpload}
                            className="sr-only"
                          />
                        </label>
                        <span className="text-xs text-[#786D62] truncate">
                          {editingItem.digitalFileName}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Dublin Core 13 Elements */}
                  <div className="space-y-4 pt-2 border-t border-[#D7CEC0]">
                    <h3 className="font-serif text-xl font-semibold text-[#231F1C]">
                      {t.admin.dublinCoreGroup}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                          Title *
                        </label>
                        <input
                          type="text"
                          value={editingItem.dublinCore.title}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              dublinCore: { ...editingItem.dublinCore, title: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                          Creator *
                        </label>
                        <input
                          type="text"
                          value={editingItem.dublinCore.creator}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              dublinCore: { ...editingItem.dublinCore, creator: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                          Subject (comma-separated) *
                        </label>
                        <input
                          type="text"
                          value={subjectText}
                          onChange={(e) => setSubjectText(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                          Publisher *
                        </label>
                        <input
                          type="text"
                          value={editingItem.dublinCore.publisher}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              dublinCore: {
                                ...editingItem.dublinCore,
                                publisher: e.target.value,
                              },
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                          Date *
                        </label>
                        <input
                          type="text"
                          value={editingItem.dublinCore.date}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              dublinCore: { ...editingItem.dublinCore, date: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                          Type *
                        </label>
                        <input
                          type="text"
                          value={editingItem.dublinCore.type}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              dublinCore: { ...editingItem.dublinCore, type: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                          Format *
                        </label>
                        <input
                          type="text"
                          value={editingItem.dublinCore.format}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              dublinCore: { ...editingItem.dublinCore, format: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                          Identifier *
                        </label>
                        <input
                          type="text"
                          value={editingItem.dublinCore.identifier}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              dublinCore: {
                                ...editingItem.dublinCore,
                                identifier: e.target.value,
                              },
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                          Language *
                        </label>
                        <input
                          type="text"
                          value={editingItem.dublinCore.language}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              dublinCore: {
                                ...editingItem.dublinCore,
                                language: e.target.value,
                              },
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                          Source *
                        </label>
                        <input
                          type="text"
                          value={editingItem.dublinCore.source}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              dublinCore: { ...editingItem.dublinCore, source: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                          Coverage *
                        </label>
                        <input
                          type="text"
                          value={editingItem.dublinCore.coverage}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              dublinCore: {
                                ...editingItem.dublinCore,
                                coverage: e.target.value,
                              },
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                          Rights *
                        </label>
                        <input
                          type="text"
                          value={editingItem.dublinCore.rights}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              dublinCore: { ...editingItem.dublinCore, rights: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                          Description (English) *
                        </label>
                        <textarea
                          rows={3}
                          value={editingItem.dublinCore.description.en}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              dublinCore: {
                                ...editingItem.dublinCore,
                                description: {
                                  ...editingItem.dublinCore.description,
                                  en: e.target.value,
                                },
                              },
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                          Description (Bahasa Indonesia) *
                        </label>
                        <textarea
                          rows={3}
                          value={editingItem.dublinCore.description.id}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              dublinCore: {
                                ...editingItem.dublinCore,
                                description: {
                                  ...editingItem.dublinCore.description,
                                  id: e.target.value,
                                },
                              },
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                        {t.admin.keywordsLabel}
                      </label>
                      <input
                        type="text"
                        value={keywordsText}
                        onChange={(e) => setKeywordsText(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                      />
                    </div>

                    {/* Moodboard association & Featured */}
                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[#4A4038]">
                        {t.admin.moodTagsLabel}
                      </span>
                      <div className="flex flex-wrap gap-3">
                        {moodboards.map((mb) => {
                          const checked = editingItem.moodTags.includes(mb.id);
                          return (
                            <label
                              key={mb.id}
                              className="inline-flex items-center gap-1.5 text-xs text-[#231F1C] cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => {
                                  const next = e.target.checked
                                    ? [...editingItem.moodTags, mb.id]
                                    : editingItem.moodTags.filter((id) => id !== mb.id);
                                  setEditingItem({ ...editingItem, moodTags: next });
                                }}
                              />
                              <span>{mb.name}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[#231F1C] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingItem.featured)}
                        onChange={(e) =>
                          setEditingItem({ ...editingItem, featured: e.target.checked })
                        }
                      />
                      <span>{t.admin.featuredLabel}</span>
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                          {t.admin.digitalBodyLabel} (EN)
                        </label>
                        <textarea
                          rows={4}
                          value={bodyEnText}
                          onChange={(e) => setBodyEnText(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                          {t.admin.digitalBodyLabel} (ID)
                        </label>
                        <textarea
                          rows={4}
                          value={bodyIdText}
                          onChange={(e) => setBodyIdText(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#D7CEC0]">
                    <button
                      type="button"
                      onClick={() => setEditingItem(null)}
                      className="px-4 py-2 text-xs font-medium border border-[#D7CEC0] rounded-lg cursor-pointer"
                    >
                      {t.admin.cancel}
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-xs font-semibold bg-[#6B442A] text-[#FAF7F2] rounded-lg hover:bg-[#54331E] cursor-pointer"
                    >
                      {t.admin.saveCollection}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 3: CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(['ebook', 'magazine', 'heritage'] as const).map((dom) => (
                <div
                  key={dom}
                  className="bg-[#FAF7F2] border border-[#D7CEC0] rounded-xl p-5 space-y-4"
                >
                  <h2 className="font-serif text-xl font-semibold text-[#231F1C]">
                    {translateDomain(dom, lang)}
                  </h2>
                  <ul className="divide-y divide-[#E8E1D5]">
                    {categories[dom].map((cat) => (
                      <li
                        key={cat}
                        className="py-2 flex items-center justify-between text-xs text-[#231F1C]"
                      >
                        <span>{cat}</span>
                        <button
                          type="button"
                          onClick={() => removeCategory(dom, cat)}
                          aria-label={`Remove ${cat}`}
                          className="text-[#9A3412] hover:underline cursor-pointer"
                        >
                          {t.admin.deleteCollection}
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="flex gap-2 pt-2">
                    <input
                      type="text"
                      value={newCategoryName[dom]}
                      onChange={(e) =>
                        setNewCategoryName({ ...newCategoryName, [dom]: e.target.value })
                      }
                      placeholder={t.admin.categoryAddPlaceholder}
                      className="flex-1 px-2.5 py-1.5 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        addCategory(dom, newCategoryName[dom]);
                        setNewCategoryName({ ...newCategoryName, [dom]: '' });
                      }}
                      className="px-3 py-1.5 text-xs font-semibold bg-[#6B442A] text-[#FAF7F2] rounded-lg cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: MOODBOARDS */}
          {activeTab === 'moodboards' && (
            <div className="space-y-4">
              {moodboards.map((mb) => {
                const isEditing = editingMood?.id === mb.id;
                const current = isEditing && editingMood ? editingMood : mb;
                return (
                  <div
                    key={mb.id}
                    className="bg-[#FAF7F2] border border-[#D7CEC0] rounded-xl p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif text-2xl font-semibold text-[#231F1C]">
                        {mb.name}
                      </h2>
                      {!isEditing ? (
                        <button
                          type="button"
                          onClick={() => setEditingMood(structuredClone(mb))}
                          className="px-3 py-1.5 text-xs font-medium border border-[#D7CEC0] rounded-lg cursor-pointer"
                        >
                          {t.admin.editCollection}
                        </button>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingMood(null)}
                            className="px-3 py-1.5 text-xs border border-[#D7CEC0] rounded-lg cursor-pointer"
                          >
                            {t.admin.cancel}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (editingMood) {
                                updateMoodboard(editingMood);
                                setEditingMood(null);
                                showToast(t.admin.savedToast);
                              }
                            }}
                            className="px-3 py-1.5 text-xs font-semibold bg-[#6B442A] text-[#FAF7F2] rounded-lg cursor-pointer"
                          >
                            {t.admin.saveMoodboard}
                          </button>
                        </div>
                      )}
                    </div>

                    {isEditing && editingMood ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                            Description (EN)
                          </label>
                          <textarea
                            rows={2}
                            value={editingMood.description.en}
                            onChange={(e) =>
                              setEditingMood({
                                ...editingMood,
                                description: {
                                  ...editingMood.description,
                                  en: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#4A4038] mb-1">
                            Description (ID)
                          </label>
                          <textarea
                            rows={2}
                            value={editingMood.description.id}
                            onChange={(e) =>
                              setEditingMood({
                                ...editingMood,
                                description: {
                                  ...editingMood.description,
                                  id: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                          />
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-[#4A4038]">{current.description[lang]}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 5: READING TRAILS */}
          {activeTab === 'trails' && (
            <div className="space-y-4">
              {trails.map((trail) => {
                const isEditing = editingTrail?.id === trail.id;
                const current = isEditing && editingTrail ? editingTrail : trail;
                return (
                  <div
                    key={trail.id}
                    className="bg-[#FAF7F2] border border-[#D7CEC0] rounded-xl p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="font-serif text-2xl font-semibold text-[#231F1C]">
                          {trail.themeTitle}
                        </h2>
                        <p className="text-xs text-[#786D62]">
                          {current.steps.length} {t.services.trailStepLabel}
                        </p>
                      </div>
                      {!isEditing ? (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTrail(structuredClone(trail));
                            setNewTrailStepId(collections[0]?.id ?? '');
                          }}
                          className="px-3 py-1.5 text-xs font-medium border border-[#D7CEC0] rounded-lg cursor-pointer"
                        >
                          {t.admin.editCollection}
                        </button>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingTrail(null)}
                            className="px-3 py-1.5 text-xs border border-[#D7CEC0] rounded-lg cursor-pointer"
                          >
                            {t.admin.cancel}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (editingTrail) {
                                updateTrail(editingTrail);
                                setEditingTrail(null);
                                showToast(t.admin.savedToast);
                              }
                            }}
                            className="px-3 py-1.5 text-xs font-semibold bg-[#6B442A] text-[#FAF7F2] rounded-lg cursor-pointer"
                          >
                            {t.admin.saveTrail}
                          </button>
                        </div>
                      )}
                    </div>

                    {isEditing && editingTrail ? (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <p className="text-xs font-semibold text-[#4A4038]">
                            {t.admin.trailStepsLabel}
                          </p>
                          {editingTrail.steps.map((st, idx) => {
                            const col = collections.find((c) => c.id === st.collectionId);
                            return (
                              <div
                                key={`${st.collectionId}-${idx}`}
                                className="p-3 rounded-lg bg-[#F3EFE6] border border-[#D7CEC0] flex items-center justify-between gap-3"
                              >
                                <span className="text-xs font-medium text-[#231F1C]">
                                  0{idx + 1}. {col?.dublinCore.title ?? st.collectionId}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingTrail({
                                      ...editingTrail,
                                      steps: editingTrail.steps.filter((_, i) => i !== idx),
                                    })
                                  }
                                  className="text-xs text-[#9A3412] hover:underline cursor-pointer"
                                >
                                  {t.admin.deleteCollection}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                        <div className="flex gap-2">
                          <select
                            value={newTrailStepId}
                            onChange={(e) => setNewTrailStepId(e.target.value)}
                            className="flex-1 px-3 py-2 text-xs bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg"
                          >
                            {collections.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.dublinCore.title} ({translateDomain(c.domain, lang)})
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              if (!newTrailStepId) return;
                              setEditingTrail({
                                ...editingTrail,
                                steps: [
                                  ...editingTrail.steps,
                                  {
                                    collectionId: newTrailStepId,
                                    curatorNote: {
                                      en: 'Curated trail connection.',
                                      id: 'Keterhubungan jalur kuratorial.',
                                    },
                                  },
                                ],
                              });
                            }}
                            className="px-4 py-2 text-xs font-semibold bg-[#6B442A] text-[#FAF7F2] rounded-lg cursor-pointer"
                          >
                            {t.admin.addStep}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-[#4A4038]">{current.description[lang]}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 6: USERS & ACCESS */}
          {activeTab === 'users' && (
            <div className="bg-[#FAF7F2] border border-[#D7CEC0] rounded-xl overflow-hidden divide-y divide-[#D7CEC0]">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-serif text-lg font-semibold text-[#231F1C]">
                      {u.name}
                    </p>
                    <p className="text-xs text-[#786D62]">
                      {u.email} · {t.admin.userRoleLabel}: {u.role} · {t.admin.userStatusLabel}:{' '}
                      {u.active ? t.admin.activeStatus : t.admin.suspendedStatus}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateUserAccount(u.id, {
                          role: u.role === 'admin' ? 'member' : 'admin',
                        })
                      }
                      className="px-3 py-1.5 text-xs font-medium border border-[#D7CEC0] bg-[#F3EFE6] rounded-lg hover:border-[#6B442A] cursor-pointer"
                    >
                      {t.admin.toggleRole}
                    </button>
                    <button
                      type="button"
                      disabled={u.id === currentUser.id}
                      onClick={() => updateUserAccount(u.id, { active: !u.active })}
                      className="px-3 py-1.5 text-xs font-medium border border-[#D7CEC0] bg-[#F3EFE6] rounded-lg disabled:opacity-40 cursor-pointer"
                    >
                      {t.admin.toggleStatus}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
