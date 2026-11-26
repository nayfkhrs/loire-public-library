import React, { useMemo, useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Compass, Sparkles } from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage';
import { useLibrary } from '../context/LibraryContext';
import { translateCategory, translateDomain } from '../i18n/translations';
import { resolveTrailSteps } from '../utils/libraryLogic';

interface ServicesTrailPageProps {
  initialTrailId?: string;
}

export const ServicesTrailPage: React.FC<ServicesTrailPageProps> = ({ initialTrailId }) => {
  const { lang, t, trails, collections, navigate } = useLibrary();
  const [selectedTrailId, setSelectedTrailId] = useState<string>(
    initialTrailId ?? trails[0]?.id ?? ''
  );
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);

  useEffect(() => {
    if (initialTrailId) {
      setSelectedTrailId(initialTrailId);
      setActiveStepIdx(0);
    }
  }, [initialTrailId]);

  const activeTrail = trails.find((tr) => tr.id === selectedTrailId) ?? trails[0];

  const steps = useMemo(() => {
    if (!activeTrail) return [];
    return resolveTrailSteps(activeTrail, collections);
  }, [activeTrail, collections]);

  const focusedStep = steps[activeStepIdx] ?? steps[0];

  const handleSelectTrail = (id: string) => {
    setSelectedTrailId(id);
    setActiveStepIdx(0);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12">
      {/* Service Sub-navigation */}
      <div className="flex flex-wrap items-center gap-3 mb-8">
        <button
          type="button"
          onClick={() => navigate({ name: 'mood' })}
          className="px-4 py-2 text-xs font-medium rounded-lg border border-[#D7CEC0] bg-[#F3EFE6] text-[#231F1C] hover:bg-[#E8E1D5] inline-flex items-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          {t.services.moodName}
        </button>
        <button
          type="button"
          onClick={() => navigate({ name: 'trail' })}
          className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#6B442A] text-[#FAF7F2] inline-flex items-center gap-2 cursor-pointer"
        >
          <Compass className="w-3.5 h-3.5" />
          {t.services.trailName}
        </button>
      </div>

      {/* Header */}
      <div className="pb-8 border-b border-[#D7CEC0] mb-10 max-w-3xl space-y-2">
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#231F1C]">
          {t.services.trailName}
        </h1>
        <p className="font-serif italic text-xl text-[#6B442A]">
          “{t.services.trailTagline}”
        </p>
        <p className="text-base text-[#4A4038] leading-relaxed pt-1">
          {t.services.trailIntro}
        </p>
      </div>

      {/* Theme Selector Tabs */}
      <div className="flex flex-wrap gap-2.5 mb-10">
        {trails.map((trail) => {
          const active = trail.id === activeTrail?.id;
          return (
            <button
              key={trail.id}
              type="button"
              onClick={() => handleSelectTrail(trail.id)}
              aria-pressed={active}
              className={`px-4 py-2.5 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#231F1C] text-[#FAF7F2] border-[#231F1C]'
                  : 'bg-[#F3EFE6] text-[#4A4038] border-[#D7CEC0] hover:text-[#231F1C]'
              }`}
            >
              {trail.themeTitle}
            </button>
          );
        })}
      </div>

      {activeTrail && (
        <div className="space-y-10">
          {/* Theme Narrative Banner */}
          <div className="p-6 sm:p-8 rounded-xl bg-[#F3EFE6] border border-[#D7CEC0] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs uppercase tracking-widest text-[#6B442A]">
                {t.services.trailName} · {steps.length}{' '}
                {lang === 'en' ? (steps.length === 1 ? 'Stop' : 'Stops') : t.services.trailStepLabel}
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#231F1C]">
                {activeTrail.themeTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#4A4038] leading-relaxed">
                {activeTrail.description[lang]}
              </p>
            </div>

            {steps.length > 0 && (
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  disabled={activeStepIdx <= 0}
                  onClick={() => setActiveStepIdx((i) => Math.max(0, i - 1))}
                  className="px-4 py-2 text-xs font-medium border border-[#D7CEC0] bg-[#FAF7F2] text-[#231F1C] rounded-lg disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 inline mr-1" />
                  {t.services.trailPrev}
                </button>
                <button
                  type="button"
                  disabled={activeStepIdx >= steps.length - 1}
                  onClick={() => setActiveStepIdx((i) => Math.min(steps.length - 1, i + 1))}
                  className="px-4 py-2 text-xs font-medium bg-[#6B442A] text-[#FAF7F2] rounded-lg disabled:opacity-40 cursor-pointer"
                >
                  {t.services.trailNext}
                  <ArrowRight className="w-3.5 h-3.5 inline ml-1" />
                </button>
              </div>
            )}
          </div>

          {/* Connected Timeline Cards */}
          <div className="relative space-y-6">
            {steps.map((step, idx) => {
              const isFocused = focusedStep?.item.id === step.item.id;
              return (
                <div
                  key={`${activeTrail.id}-${step.item.id}`}
                  className={`grid grid-cols-1 md:grid-cols-12 gap-6 p-6 rounded-xl border transition-colors ${
                    isFocused
                      ? 'bg-[#FAF7F2] border-[#6B442A] ring-1 ring-[#6B442A]/30'
                      : 'bg-[#F3EFE6] border-[#D7CEC0]'
                  }`}
                >
                  {/* Step Marker & Cover */}
                  <div className="md:col-span-3 flex gap-4 items-start">
                    <div className="shrink-0 w-9 h-9 rounded-full border border-[#6B442A] flex items-center justify-center font-serif font-semibold text-sm text-[#6B442A] tabular-nums bg-[#FAF7F2]">
                      0{idx + 1}
                    </div>
                    <div className="w-full aspect-[4/3] rounded-lg overflow-hidden border border-[#D7CEC0] bg-[#E8E1D5]">
                      <EditorialImage
                        src={step.item.coverUrl}
                        alt={step.item.dublinCore.title}
                        fallbackTitle={step.item.dublinCore.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Details & Curatorial Note */}
                  <div className="md:col-span-9 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#786D62] mb-1.5">
                        <span className="font-semibold text-[#6B442A]">
                          {translateDomain(step.item.domain, lang)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{translateCategory(step.item.category, lang)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{step.item.dublinCore.date}</span>
                      </div>

                      <h3 className="font-serif text-2xl font-semibold text-[#231F1C]">
                        {step.item.dublinCore.title}
                      </h3>
                      <p className="text-xs font-medium text-[#4A4038] mt-0.5">
                        {step.item.dublinCore.creator}
                      </p>
                    </div>

                    <div className="py-2.5 border-t border-b border-[#D7CEC0]/70">
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-[#786D62] mb-1">
                        {t.services.trailCuratorNote}
                      </p>
                      <p className="text-sm text-[#231F1C] leading-relaxed">
                        {step.curatorNote[lang]}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveStepIdx(idx)}
                        className="text-xs font-medium text-[#786D62] hover:text-[#231F1C] cursor-pointer"
                      >
                        {t.services.trailStepLabel} 0{idx + 1}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigate({
                            name: 'detail',
                            id: step.item.id,
                            trailId: activeTrail.id,
                          })
                        }
                        className="px-4 py-2 text-xs font-semibold bg-[#6B442A] text-[#FAF7F2] rounded-lg hover:bg-[#54331E] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {t.services.trailBegin}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
