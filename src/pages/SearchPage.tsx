import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { CollectionCard } from '../components/CollectionCard';
import { useLibrary } from '../context/LibraryContext';
import { filterAndSortCollections } from '../utils/libraryLogic';

interface SearchPageProps {
  initialQuery?: string;
}

export const SearchPage: React.FC<SearchPageProps> = ({ initialQuery = '' }) => {
  const { t, collections } = useLibrary();
  const [query, setQuery] = useState(initialQuery);

  const quickTopics = [
    'Batik',
    'Claire Beaumont',
    'Mystery',
    'Linen',
    '1926',
    'Folklore',
    'Culinary',
    'Clocktower',
  ];

  const results = useMemo(
    () => filterAndSortCollections(collections, { query, sortBy: 'newest' }),
    [collections, query]
  );

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12">
      <div className="max-w-3xl mx-auto text-center space-y-4 mb-12">
        <p className="text-xs uppercase tracking-widest text-[#786D62]">
          Loire Public Library
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#231F1C]">
          {t.search.title}
        </h1>
        <p className="text-base text-[#4A4038] leading-relaxed">{t.search.subtitle}</p>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="pt-4 flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <label htmlFor="global-archive-search" className="sr-only">
              {t.search.title}
            </label>
            <Search className="w-4 h-4 text-[#786D62] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="global-archive-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search.placeholder}
              className="w-full pl-11 pr-4 py-3 text-sm bg-[#F3EFE6] border border-[#D7CEC0] rounded-lg text-[#231F1C] placeholder:text-[#786D62] focus:outline-2 focus:outline-[#6B442A]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 text-sm font-medium bg-[#6B442A] text-[#FAF7F2] rounded-lg hover:bg-[#54331E] transition-colors whitespace-nowrap cursor-pointer"
          >
            {t.search.button}
          </button>
        </form>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-[#786D62]">{t.search.quickTopics}:</span>
          {quickTopics.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setQuery(topic)}
              className="px-2.5 py-1 rounded-md border border-[#D7CEC0] bg-[#F3EFE6] text-[#4A4038] hover:text-[#231F1C] hover:border-[#6B442A] transition-colors cursor-pointer"
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between border-b border-[#D7CEC0] pb-3 mb-8 text-xs text-[#786D62]">
        <span>
          {query.trim()
            ? `${t.search.resultsFor} “${query.trim()}”`
            : t.collections.allDomains}
        </span>
        <span className="tabular-nums font-medium">
          {results.length} {t.collections.resultsFound}
        </span>
      </div>

      {results.length === 0 ? (
        <div className="border border-[#D7CEC0] bg-[#F3EFE6] rounded-xl p-12 text-center space-y-3">
          <h2 className="font-serif text-2xl font-semibold text-[#231F1C]">
            {t.collections.noResultsTitle}
          </h2>
          <p className="text-sm text-[#4A4038]">{t.collections.noResultsBody}</p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="px-5 py-2.5 text-xs font-medium bg-[#6B442A] text-[#FAF7F2] rounded-lg cursor-pointer"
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
