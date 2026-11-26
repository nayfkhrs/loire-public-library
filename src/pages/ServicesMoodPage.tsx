import React, { useMemo, useState, useEffect } from 'react';
import { Sparkles, Compass } from 'lucide-react';
import { CollectionCard } from '../components/CollectionCard';
import { EditorialImage } from '../components/EditorialImage';
import { useLibrary } from '../context/LibraryContext';
import { getMoodRecommendations } from '../utils/libraryLogic';

interface ServicesMoodPageProps {
  initialMoodId?: string;
}

export const ServicesMoodPage: React.FC<ServicesMoodPageProps> = ({ initialMoodId }) => {
  const { lang, t, moodboards, collections, navigate } = useLibrary();
  const [selectedMoodId, setSelectedMoodId] = useState<string>(
    initialMoodId ?? moodboards[0]?.id ?? ''
  );

  useEffect(() => {
    if (initialMoodId) setSelectedMoodId(initialMoodId);
  }, [initialMoodId]);

  const activeMood =
    moodboards.find((m) => m.id === selectedMoodId) ?? moodboards[0];

  const recommendations = useMemo(() => {
    if (!activeMood) return [];
    return getMoodRecommendations(collections, activeMood, 6);
  }, [collections, activeMood]);

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12">
      {/* Service Sub-navigation */}
      <div className="flex flex-wrap items-center gap-3 mb-8">
        <button
          type="button"
          onClick={() => navigate({ name: 'mood' })}
          className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#6B442A] text-[#FAF7F2] inline-flex items-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          {t.services.moodName}
        </button>
        <button
          type="button"
          onClick={() => navigate({ name: 'trail' })}
          className="px-4 py-2 text-xs font-medium rounded-lg border border-[#D7CEC0] bg-[#F3EFE6] text-[#231F1C] hover:bg-[#E8E1D5] inline-flex items-center gap-2 cursor-pointer"
        >
          <Compass className="w-3.5 h-3.5" />
          {t.services.trailName}
        </button>
      </div>

      {/* Header */}
      <div className="pb-8 border-b border-[#D7CEC0] mb-10 max-w-3xl space-y-2">
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#231F1C]">
          {t.services.moodName}
        </h1>
        <p className="font-serif italic text-xl text-[#6B442A]">
          “{t.services.moodTagline}”
        </p>
        <p className="text-base text-[#4A4038] leading-relaxed pt-1">
          {t.services.moodIntro}
        </p>
      </div>

      {/* Moodboard Visual Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
        {moodboards.map((mood) => {
          const isSelected = mood.id === activeMood?.id;
          return (
            <button
              key={mood.id}
              type="button"
              onClick={() => setSelectedMoodId(mood.id)}
              aria-pressed={isSelected}
              className={`text-left rounded-xl overflow-hidden border transition-all cursor-pointer flex flex-col ${
                isSelected
                  ? 'border-[#6B442A] ring-2 ring-[#6B442A]/30 bg-[#F3EFE6]'
                  : 'border-[#D7CEC0] bg-[#FAF7F2] hover:border-[#9D8A73]'
              }`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#E8E1D5]">
                <EditorialImage
                  src={mood.imageUrl}
                  alt={mood.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif text-2xl font-semibold text-[#231F1C]">
                    {mood.name}
                  </h2>
                  {/* Swatch Strip */}
                  <div className="flex items-center gap-1" aria-label={t.services.moodPaletteLabel}>
                    {mood.palette.map((hex) => (
                      <span
                        key={hex}
                        className="w-3.5 h-3.5 rounded-full border border-[#231F1C]/15"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-[#4A4038] leading-relaxed">
                  {mood.description[lang]}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Matched Recommendations Across All 3 Collection Domains */}
      {activeMood && (
        <section aria-live="polite" className="pt-8 border-t border-[#D7CEC0]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#786D62] mb-1">
                {t.services.moodName}
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#231F1C]">
                {t.services.moodRecommendationsTitle} “{activeMood.name}”
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#786D62]">{t.services.moodPaletteLabel}:</span>
              <div className="flex items-center gap-1.5">
                {activeMood.palette.map((hex) => (
                  <span
                    key={hex}
                    className="w-5 h-5 rounded-md border border-[#D7CEC0]"
                    style={{ backgroundColor: hex }}
                    title={hex}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.map(({ item, matchedReasons }) => (
              <CollectionCard
                key={item.id}
                item={item}
                matchReason={matchedReasons.join(' · ')}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
