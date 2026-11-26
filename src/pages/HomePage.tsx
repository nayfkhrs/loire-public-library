import React from 'react';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import { CollectionCard } from '../components/CollectionCard';
import { EditorialImage } from '../components/EditorialImage';
import { useLibrary } from '../context/LibraryContext';
import { ASSET_IMAGES } from '../data/seedData';
import { translateCategory, translateDomain } from '../i18n/translations';
import { filterAndSortCollections } from '../utils/libraryLogic';
import type { CollectionDomain } from '../types/library';

export const HomePage: React.FC = () => {
  const { lang, t, navigate, collections, categories } = useLibrary();

  const featuredCollections = collections.filter((c) => c.featured).slice(0, 4);
  const recentCollections = filterAndSortCollections(collections, { sortBy: 'newest' }).slice(0, 4);

  const domains: { key: CollectionDomain; image: string; desc: { en: string; id: string } }[] = [
    {
      key: 'ebook',
      image: ASSET_IMAGES.ebookRomance,
      desc: {
        en: 'Literary fiction, epistolary romance, atmospheric mysteries, and contemporary drama.',
        id: 'Fiksi sastra, romansa epistolari, misteri atmosferik, dan drama kontemporer.',
      },
    },
    {
      key: 'magazine',
      image: ASSET_IMAGES.magazineFashion,
      desc: {
        en: 'Independent periodicals covering slow fashion, culinary terroir, architecture, and cultural shifts.',
        id: 'Majalah independen seputar mode lambat, kuliner daerah, arsitektur, dan tren budaya.',
      },
    },
    {
      key: 'heritage',
      image: ASSET_IMAGES.heritageBatik,
      desc: {
        en: 'Digitized glass-plate photography, historic buildings, oral folklore, and textile preservation.',
        id: 'Foto pelat kaca bersejarah, bangunan cagar budaya, cerita rakyat lisan, dan pelestarian tekstil.',
      },
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-[#D7CEC0] bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium uppercase tracking-widest text-[#786D62]">
              {t.hero.eyebrow}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold text-[#231F1C] leading-[1.08] tracking-tight">
              {t.hero.headline}
            </h1>
            <p className="text-base sm:text-lg text-[#4A4038] leading-relaxed max-w-xl">
              {t.hero.subheadline}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate({ name: 'collections' })}
                className="px-6 py-3 text-sm font-medium bg-[#6B442A] text-[#FAF7F2] rounded-lg hover:bg-[#54331E] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                {t.hero.ctaCollections}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate({ name: 'mood' })}
                className="px-6 py-3 text-sm font-medium border border-[#6B442A] text-[#6B442A] bg-transparent rounded-lg hover:bg-[#F3EFE6] transition-colors whitespace-nowrap cursor-pointer"
              >
                {t.hero.ctaServices}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <div className="relative flex-1 min-h-[280px] lg:min-h-[420px] rounded-xl overflow-hidden border border-[#D7CEC0] bg-[#E8E1D5]">
              <EditorialImage
                src={ASSET_IMAGES.heroReading}
                alt="Loire Public Library main sunlit reading pavilion"
                fallbackTitle="Loire Public Library"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs font-serif italic text-[#786D62] mt-2.5">
              Fig. 1 — {t.hero.imageCaption}
            </p>
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-[#D7CEC0]">
          <div>
            <h2 className="font-serif text-3xl font-semibold text-[#231F1C]">
              {t.home.featuredTitle}
            </h2>
            <p className="text-sm text-[#4A4038] mt-1">{t.home.featuredSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'collections' })}
            className="text-sm font-medium text-[#6B442A] hover:text-[#54331E] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            {t.home.viewAll}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredCollections.map((item) => (
            <CollectionCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Explore by Category */}
      <section className="bg-[#F3EFE6] border-y border-[#D7CEC0]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-serif text-3xl font-semibold text-[#231F1C]">
              {t.home.exploreCategoryTitle}
            </h2>
            <p className="text-sm text-[#4A4038] mt-1">{t.home.exploreCategorySubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {domains.map((dom, index) => {
              const count = collections.filter((c) => c.domain === dom.key).length;
              const subcats = categories[dom.key];
              return (
                <div
                  key={dom.key}
                  className="flex flex-col bg-[#FAF7F2] border border-[#D7CEC0] rounded-xl overflow-hidden"
                >
                  <div className="aspect-[4/3] bg-[#E8E1D5] overflow-hidden">
                    <EditorialImage
                      src={dom.image}
                      alt={translateDomain(dom.key, lang)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center justify-between text-xs text-[#786D62] mb-2">
                      <span>0{index + 1}.</span>
                      <span className="tabular-nums">
                        {count} {t.home.itemsCount}
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl font-semibold text-[#231F1C] mb-2">
                      {translateDomain(dom.key, lang)}
                    </h3>
                    <p className="text-sm text-[#4A4038] leading-relaxed mb-5">
                      {dom.desc[lang]}
                    </p>
                    <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-[#6B442A] mb-6">
                      {subcats.map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() =>
                            navigate({ name: 'collections', domain: dom.key, category: sub })
                          }
                          className="hover:underline cursor-pointer"
                        >
                          {translateCategory(sub, lang)}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate({ name: 'collections', domain: dom.key })}
                      className="mt-auto w-full py-2.5 px-4 text-xs font-medium border border-[#D7CEC0] text-[#231F1C] rounded-lg hover:bg-[#F3EFE6] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {t.home.viewAll}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recently Added */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-[#D7CEC0]">
          <div>
            <h2 className="font-serif text-3xl font-semibold text-[#231F1C]">
              {t.home.recentlyAddedTitle}
            </h2>
            <p className="text-sm text-[#4A4038] mt-1">{t.home.recentlyAddedSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'collections' })}
            className="text-sm font-medium text-[#6B442A] hover:text-[#54331E] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            {t.home.viewAll}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recentCollections.map((item) => (
            <CollectionCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Discover Loire Services */}
      <section className="bg-[#231F1C] text-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <div className="max-w-2xl mb-10">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#FAF7F2]">
              {t.home.servicesTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#D7CEC0] mt-2 tracking-wide">
              {t.home.servicesSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Loire, by The Mood */}
            <div className="bg-[#2E2824] border border-[#4A4038] rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/9] overflow-hidden bg-[#38312C]">
                <EditorialImage
                  src={ASSET_IMAGES.moodCozy}
                  alt="Loire, by The Mood"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-7 flex flex-col flex-1">
                <div className="flex items-center gap-2 text-xs text-[#D7CEC0] uppercase tracking-widest mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#C6A36A]" />
                  <span>01 · Visual Curation</span>
                </div>
                <h3 className="font-serif text-3xl font-semibold text-[#FAF7F2] mb-1">
                  {t.services.moodName}
                </h3>
                <p className="font-serif italic text-base text-[#D7CEC0] mb-4">
                  “{t.services.moodTagline}”
                </p>
                <p className="text-sm text-[#D7CEC0]/90 leading-relaxed mb-6">
                  {t.services.moodIntro}
                </p>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'mood' })}
                  className="mt-auto self-start px-5 py-2.5 text-xs font-semibold bg-[#FAF7F2] text-[#231F1C] rounded-lg hover:bg-[#E8E1D5] transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  {t.services.openMoodService}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Loire Reading Trail */}
            <div className="bg-[#2E2824] border border-[#4A4038] rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/9] overflow-hidden bg-[#38312C]">
                <EditorialImage
                  src={ASSET_IMAGES.moodDarkAcademia}
                  alt="Loire Reading Trail"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-7 flex flex-col flex-1">
                <div className="flex items-center gap-2 text-xs text-[#D7CEC0] uppercase tracking-widest mb-2">
                  <Compass className="w-3.5 h-3.5 text-[#C6A36A]" />
                  <span>02 · Thematic Pathways</span>
                </div>
                <h3 className="font-serif text-3xl font-semibold text-[#FAF7F2] mb-1">
                  {t.services.trailName}
                </h3>
                <p className="font-serif italic text-base text-[#D7CEC0] mb-4">
                  “{t.services.trailTagline}”
                </p>
                <p className="text-sm text-[#D7CEC0]/90 leading-relaxed mb-6">
                  {t.services.trailIntro}
                </p>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'trail' })}
                  className="mt-auto self-start px-5 py-2.5 text-xs font-semibold bg-[#FAF7F2] text-[#231F1C] rounded-lg hover:bg-[#E8E1D5] transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  {t.services.openTrailService}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Loire Public Library */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center border-t border-b border-[#D7CEC0] py-12">
          <div className="lg:col-span-5">
            <p className="text-xs uppercase tracking-widest text-[#786D62] mb-2">
              Loire Public Library
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#231F1C]">
              {t.home.aboutTitle}
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-5">
            <p className="text-base text-[#4A4038] leading-relaxed">{t.home.aboutBody}</p>
            <button
              type="button"
              onClick={() => navigate({ name: 'about' })}
              className="px-5 py-2.5 text-xs font-semibold border border-[#6B442A] text-[#6B442A] rounded-lg hover:bg-[#F3EFE6] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              {t.home.aboutCta}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
