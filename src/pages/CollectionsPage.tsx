import React, { useMemo, useState, useEffect } from 'react';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { CollectionCard } from '../components/CollectionCard';
import { useLibrary } from '../context/LibraryContext';
import { translateAccessLevel, translateCategory, translateDomain } from '../i18n/translations';
import type { AccessLevel, CollectionDomain, SortOption } from '../types/library';
import { filterAndSortCollections } from '../utils/libraryLogic';

interface CollectionsPageProps {
  initialDomain?: CollectionDomain;
  initialCategory?: string;
}

export const CollectionsPage: React.FC<CollectionsPageProps> = ({
  initialDomain,
  initialCategory,
}) => {
  const { lang, t, collections, categories, navigate } = useLibrary();

  const [domain, setDomain] = useState<CollectionDomain | 'all'>(initialDomain ?? 'all');
  const [category, setCategory] = useState<string>(initialCategory ?? 'all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [accessFilter, setAccessFilter] = useState<AccessLevel | 'all'>('all');

  useEffect(() => {
    setDomain(initialDomain ?? 'all');
    setCategory(initialCategory ?? 'all');
  }, [initialDomain, initialCategory]);

  const availableCategories = useMemo(() => {
    if (domain === 'all') {
      return [...categories.ebook, ...categories.magazine, ...categories.heritage];
    }
    return categories[domain];
  }, [domain, categories]);

  const results = useMemo(
    () =>
      filterAndSortCollections(collections, {
        domain,
        category,
        query,
        sortBy,
        accessLevel: accessFilter,
      }),
    [collections, domain, category, query, sortBy, accessFilter]
  );

  const handleDomainSelect = (next: CollectionDomain | 'all') => {
    setDomain(next);
    setCategory('all');
    navigate({
      name: 'collections',
      domain: next === 'all' ? undefined : next,
    });
  };

  const resetAll = () => {
    setDomain('all');
    setCategory('all');
    setQuery('');
    setSortBy('newest');
    setAccessFilter('all');
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12">
      {/* Page Header */}
      <div className="pb-8 border-b border-[#D7CEC0] mb-8">
        <p className="text-xs uppercase tracking-widest text-[#786D62] mb-2">
          Loire Public Library · {domain === 'all' ? t.collections.hubTitle : translateDomain(domain, lang)}
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#231F1C]">
          {domain === 'all' ? t.collections.hubTitle : translateDomain(domain, lang)}
        </h1>
        <p className="text-base text-[#4A4038] mt-2 max-w-2xl">
          {t.collections.hubSubtitle}
        </p>
      </div>

      {/* Domain Tabs (each domain has dedicated view) */}
      <div
        role="tablist"
        aria-label="Collection domains"
        className="flex flex-wrap items-center gap-2 mb-6"
      >
        {(
          [
            { key: 'all', label: t.collections.allDomains },
            { key: 'ebook', label: translateDomain('ebook', lang) },
            { key: 'magazine', label: translateDomain('magazine', lang) },
            { key: 'heritage', label: translateDomain('heritage', lang) },
          ] as const
        ).map((tab) => {
          const isActive = domain === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleDomainSelect(tab.key)}
              className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#6B442A] text-[#FAF7F2] border-[#6B442A]'
                  : 'bg-[#F3EFE6] text-[#4A4038] border-[#D7CEC0] hover:text-[#231F1C]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-[#F3EFE6] border border-[#D7CEC0] rounded-xl p-4 sm:p-5 mb-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <label htmlFor="catalog-search" className="sr-only">
              {t.collections.searchPlaceholder}
            </label>
            <Search className="w-4 h-4 text-[#786D62] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.collections.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FAF7F2] border border-[#D7CEC0] rounded-lg text-[#231F1C] placeholder:text-[#786D62] focus:outline-2 focus:outline-[#6B442A]"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="access-filter" className="sr-only">
              {t.collections.accessFilterLabel}
            </label>
            <select
              id="access-filter"
              value={accessFilter}
              onChange={(e) => setAccessFilter(e.target.value as AccessLevel | 'all')}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#D7CEC0] rounded-lg text-[#231F1C] focus:outline-2 focus:outline-[#6B442A]"
            >
              <option value="all">{t.collections.allAccess}</option>
              <option value="open_access">{translateAccessLevel('open_access', lang)}</option>
              <option value="member_access">{translateAccessLevel('member_access', lang)}</option>
              <option value="archival_restricted">
                {translateAccessLevel('archival_restricted', lang)}
              </option>
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="sort-select" className="sr-only">
              {t.collections.sortLabel}
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#D7CEC0] rounded-lg text-[#231F1C] focus:outline-2 focus:outline-[#6B442A]"
            >
              <option value="newest">
                {t.collections.sortLabel}: {t.collections.sortNewest}
              </option>
              <option value="title">
                {t.collections.sortLabel}: {t.collections.sortTitle}
              </option>
            </select>
          </div>
        </div>

        {/* Sub-category Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#D7CEC0]/70">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#786D62] mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </span>
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              category === 'all'
                ? 'bg-[#231F1C] text-[#FAF7F2]'
                : 'bg-[#FAF7F2] text-[#4A4038] border border-[#D7CEC0] hover:text-[#231F1C]'
            }`}
          >
            {t.collections.allCategories}
          </button>
          {availableCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                category === cat
                  ? 'bg-[#231F1C] text-[#FAF7F2]'
                  : 'bg-[#FAF7F2] text-[#4A4038] border border-[#D7CEC0] hover:text-[#231F1C]'
              }`}
            >
              {translateCategory(cat, lang)}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6 text-xs text-[#786D62]">
        <span className="tabular-nums font-medium">
          {results.length} {t.collections.resultsFound}
        </span>
        {(domain !== 'all' || category !== 'all' || query || accessFilter !== 'all') && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 text-[#6B442A] hover:underline font-medium cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t.collections.resetFilters}
          </button>
        )}
      </div>

      {/* Results Grid */}
      {results.length === 0 ? (
        <div className="border border-[#D7CEC0] bg-[#F3EFE6] rounded-xl p-12 text-center space-y-3">
          <h2 className="font-serif text-2xl font-semibold text-[#231F1C]">
            {t.collections.noResultsTitle}
          </h2>
          <p className="text-sm text-[#4A4038] max-w-md mx-auto">
            {t.collections.noResultsBody}
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-2 px-5 py-2.5 text-xs font-medium bg-[#6B442A] text-[#FAF7F2] rounded-lg hover:bg-[#54331E] transition-colors cursor-pointer"
          >
            {t.collections.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {results.map((item) => (
            <CollectionCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
};
