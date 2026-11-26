import React from 'react';
import { ArrowRight } from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage';
import { useLibrary } from '../context/LibraryContext';
import { ASSET_IMAGES } from '../data/seedData';
import { translateDomain } from '../i18n/translations';

export const AboutPage: React.FC = () => {
  const { lang, t, navigate } = useLibrary();

  return (
    <div className="max-w-5xl mx-auto px-6 lg:px-10 py-14 space-y-14">
      {/* Header */}
      <header className="border-b border-[#D7CEC0] pb-10 space-y-3">
        <p className="text-xs uppercase tracking-widest text-[#786D62]">
          Loire Public Library
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#231F1C]">
          {t.about.title}
        </h1>
        <p className="text-lg text-[#4A4038] max-w-2xl leading-relaxed">
          {t.about.subtitle}
        </p>
      </header>

      {/* Editorial Image + Mission */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-6 rounded-xl overflow-hidden border border-[#D7CEC0] bg-[#E8E1D5] aspect-[4/3]">
          <EditorialImage
            src={ASSET_IMAGES.heroReading}
            alt="Loire Public Library reading pavilion"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="md:col-span-6 space-y-4">
          <h2 className="font-serif text-3xl font-semibold text-[#231F1C]">
            {t.about.missionTitle}
          </h2>
          <p className="text-base text-[#4A4038] leading-relaxed">{t.about.missionBody}</p>
        </div>
      </section>

      {/* Pillars */}
      <section className="border-t border-[#D7CEC0] pt-12 space-y-6">
        <h2 className="font-serif text-3xl font-semibold text-[#231F1C]">
          {t.about.pillarsTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(['ebook', 'magazine', 'heritage'] as const).map((domain, idx) => (
            <div
              key={domain}
              className="p-6 rounded-xl bg-[#F3EFE6] border border-[#D7CEC0] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <p className="text-xs text-[#786D62] tabular-nums">0{idx + 1}.</p>
                <h3 className="font-serif text-2xl font-semibold text-[#231F1C]">
                  {translateDomain(domain, lang)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => navigate({ name: 'collections', domain })}
                className="self-start text-xs font-semibold text-[#6B442A] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                {t.home.viewAll}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Dublin Core Stewardship & Demo Notice */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[#D7CEC0] pt-12">
        <div className="space-y-3">
          <h2 className="font-serif text-2xl font-semibold text-[#231F1C]">
            {t.about.dcSectionTitle}
          </h2>
          <p className="text-sm text-[#4A4038] leading-relaxed">
            {t.about.dcSectionBody}
          </p>
        </div>
        <div className="p-6 rounded-xl bg-[#F3EFE6] border border-[#D7CEC0] space-y-2">
          <h2 className="font-serif text-2xl font-semibold text-[#231F1C]">
            {t.about.demoStorageTitle}
          </h2>
          <p className="text-sm text-[#4A4038] leading-relaxed">
            {t.about.demoStorageBody}
          </p>
        </div>
      </section>
    </div>
  );
};
