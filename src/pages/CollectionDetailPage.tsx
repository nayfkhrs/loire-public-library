import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  Lock,
  Compass,
} from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage';
import { useLibrary } from '../context/LibraryContext';
import {
  translateAccessLevel,
  translateCategory,
  translateDomain,
} from '../i18n/translations';
import { canUserAccessFullContent, resolveTrailSteps } from '../utils/libraryLogic';

interface CollectionDetailPageProps {
  collectionId: string;
  trailId?: string;
}

export const CollectionDetailPage: React.FC<CollectionDetailPageProps> = ({
  collectionId,
  trailId,
}) => {
  const {
    lang,
    t,
    collections,
    trails,
    currentUser,
    toggleFavorite,
    recordReadingHistory,
    navigate,
  } = useLibrary();

  const [readerOpen, setReaderOpen] = useState(false);

  const item = collections.find((c) => c.id === collectionId);

  if (!item) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-[#231F1C]">
          {t.collections.noResultsTitle}
        </h1>
        <button
          type="button"
          onClick={() => navigate({ name: 'collections' })}
          className="px-5 py-2.5 text-sm font-medium bg-[#6B442A] text-[#FAF7F2] rounded-lg"
        >
          {t.detail.backToCatalog}
        </button>
      </div>
    );
  }

  const isFavorited = Boolean(currentUser?.favorites.includes(item.id));
  const hasAccess = canUserAccessFullContent(item, currentUser);

  // Trail context resolution
  const activeTrail =
    (trailId ? trails.find((tr) => tr.id === trailId) : undefined) ??
    trails.find((tr) => tr.steps.some((st) => st.collectionId === item.id));

  const trailSteps = activeTrail ? resolveTrailSteps(activeTrail, collections) : [];
  const currentTrailPos = trailSteps.findIndex((s) => s.item.id === item.id);
  const prevTrailItem = currentTrailPos > 0 ? trailSteps[currentTrailPos - 1].item : null;
  const nextTrailItem =
    currentTrailPos >= 0 && currentTrailPos < trailSteps.length - 1
      ? trailSteps[currentTrailPos + 1].item
      : null;

  const handleOpenReader = () => {
    setReaderOpen(true);
    recordReadingHistory(item.id);
  };

  const dc = item.dublinCore;
  const dcRows: { label: string; value: string }[] = [
    { label: t.detail.dcLabels.title, value: dc.title },
    { label: t.detail.dcLabels.creator, value: dc.creator },
    { label: t.detail.dcLabels.subject, value: dc.subject.join(' · ') },
    { label: t.detail.dcLabels.description, value: dc.description[lang] },
    { label: t.detail.dcLabels.publisher, value: dc.publisher },
    { label: t.detail.dcLabels.date, value: dc.date },
    { label: t.detail.dcLabels.type, value: dc.type },
    { label: t.detail.dcLabels.format, value: dc.format },
    { label: t.detail.dcLabels.identifier, value: dc.identifier },
    { label: t.detail.dcLabels.language, value: dc.language },
    { label: t.detail.dcLabels.source, value: dc.source },
    { label: t.detail.dcLabels.coverage, value: dc.coverage },
    { label: t.detail.dcLabels.rights, value: dc.rights },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 lg:px-10 py-10">
      <button
        type="button"
        onClick={() => navigate({ name: 'collections', domain: item.domain })}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#6B442A] hover:text-[#54331E] mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.detail.backToCatalog}
      </button>

      {/* Main Split Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-[#D7CEC0]">
        <div className="lg:col-span-5">
          <div className="rounded-xl overflow-hidden border border-[#D7CEC0] bg-[#E8E1D5]">
            <EditorialImage
              src={item.coverUrl}
              alt={dc.title}
              fallbackTitle={dc.title}
              className="w-full h-auto object-cover"
            />
          </div>
          {item.digitalFileName && (
            <p className="font-mono text-[11px] text-[#786D62] mt-2.5">
              {dc.identifier} · {item.digitalFileName}
            </p>
          )}
        </div>

        <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#786D62]">
            <span className="font-semibold text-[#6B442A]">
              {translateDomain(item.domain, lang)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{translateCategory(item.category, lang)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{dc.date}</span>
            <span aria-hidden="true">·</span>
            <span>{translateAccessLevel(item.accessLevel, lang)}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#231F1C] leading-[1.12]">
            {dc.title}
          </h1>

          <p className="text-base font-medium text-[#4A4038]">
            {dc.creator}
            {item.edition ? ` · ${item.edition}` : ''}
            {item.originRegion ? ` · ${item.originRegion}` : ''}
          </p>

          <p className="text-base text-[#231F1C]/90 leading-relaxed max-w-2xl">
            {dc.description[lang]}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {hasAccess ? (
              <button
                type="button"
                onClick={handleOpenReader}
                className="px-6 py-3 text-sm font-medium bg-[#6B442A] text-[#FAF7F2] rounded-lg hover:bg-[#54331E] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                {readerOpen ? t.detail.readerHeading : t.detail.readCollection}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate({ name: 'auth', mode: 'login' })}
                className="px-6 py-3 text-sm font-medium bg-[#231F1C] text-[#FAF7F2] rounded-lg hover:bg-[#3A332E] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                {t.detail.signInToRead}
              </button>
            )}

            <button
              type="button"
              onClick={() => toggleFavorite(item.id)}
              className={`px-5 py-3 text-sm font-medium rounded-lg border transition-colors inline-flex items-center gap-2 cursor-pointer ${
                isFavorited
                  ? 'bg-[#F3EFE6] border-[#6B442A] text-[#6B442A]'
                  : 'bg-transparent border-[#D7CEC0] text-[#231F1C] hover:bg-[#F3EFE6]'
              }`}
            >
              <Bookmark className="w-4 h-4" fill={isFavorited ? 'currentColor' : 'none'} />
              {isFavorited ? t.collections.removeFavorite : t.collections.addFavorite}
            </button>
          </div>

          {!hasAccess && (
            <div className="p-4 rounded-xl bg-[#F3EFE6] border border-[#D7CEC0] text-sm text-[#4A4038] space-y-1">
              <p className="font-semibold text-[#231F1C]">
                {item.accessLevel === 'archival_restricted'
                  ? t.detail.restrictedTitle
                  : t.detail.memberRequiredTitle}
              </p>
              <p className="leading-relaxed">
                {item.accessLevel === 'archival_restricted'
                  ? t.detail.restrictedBody
                  : t.detail.memberRequiredBody}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Digital Reader / Document Viewer */}
      {readerOpen && hasAccess && (
        <section
          aria-label={t.detail.readerHeading}
          className="my-10 bg-[#F3EFE6] border border-[#D7CEC0] rounded-xl p-6 sm:p-10"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#D7CEC0]">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#786D62]">
                {t.detail.readerHeading} · {dc.format}
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[#231F1C] mt-1">
                {dc.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setReaderOpen(false)}
              className="self-start sm:self-auto px-4 py-2 text-xs font-medium border border-[#D7CEC0] bg-[#FAF7F2] text-[#231F1C] rounded-lg hover:bg-[#E8E1D5] cursor-pointer"
            >
              {t.detail.closeReader}
            </button>
          </div>

          <div className="max-w-prose mx-auto space-y-5 font-serif text-lg leading-[1.85] text-[#231F1C]">
            {item.digitalFileContent[lang].map((paragraph, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'font-semibold text-xl text-[#6B442A]'
                    : idx === 1
                    ? 'drop-cap'
                    : ''
                }
              >
                {paragraph}
              </p>
            ))}
          </div>

          <p className="text-center text-xs text-[#786D62] mt-8 pt-4 border-t border-[#D7CEC0]/70">
            {t.detail.readerPageNote} · {dc.rights}
          </p>
        </section>
      )}

      {/* Trail Continuity Panel */}
      {activeTrail && (
        <section className="my-10 p-6 rounded-xl bg-[#F3EFE6] border border-[#D7CEC0]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#6B442A]">
                <Compass className="w-3.5 h-3.5" />
                <span>{t.detail.relatedTrailHeading}</span>
              </div>
              <h2 className="font-serif text-2xl font-semibold text-[#231F1C]">
                {activeTrail.themeTitle}
              </h2>
              <p className="text-xs text-[#786D62] tabular-nums">
                {t.services.trailStepLabel} {currentTrailPos + 1} / {trailSteps.length}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {prevTrailItem && (
                <button
                  type="button"
                  onClick={() => {
                    setReaderOpen(false);
                    navigate({ name: 'detail', id: prevTrailItem.id, trailId: activeTrail.id });
                  }}
                  className="px-4 py-2 text-xs font-medium border border-[#D7CEC0] bg-[#FAF7F2] text-[#231F1C] rounded-lg hover:bg-[#E8E1D5] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  {t.detail.prevInTrail}
                </button>
              )}
              {nextTrailItem && (
                <button
                  type="button"
                  onClick={() => {
                    setReaderOpen(false);
                    navigate({ name: 'detail', id: nextTrailItem.id, trailId: activeTrail.id });
                  }}
                  className="px-4 py-2 text-xs font-medium bg-[#6B442A] text-[#FAF7F2] rounded-lg hover:bg-[#54331E] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {t.detail.nextInTrail}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 13-Element Dublin Core Metadata Table */}
      <section className="pt-8">
        <div className="mb-6">
          <h2 className="font-serif text-3xl font-semibold text-[#231F1C]">
            {t.detail.dublinCoreHeading}
          </h2>
          <p className="text-sm text-[#786D62] mt-1">{t.detail.dublinCoreNote}</p>
        </div>

        <dl className="divide-y divide-[#D7CEC0] border-t border-b border-[#D7CEC0]">
          {dcRows.map((row) => (
            <div
              key={row.label}
              className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
            >
              <dt className="sm:col-span-3 text-xs font-semibold uppercase tracking-wider text-[#786D62]">
                {row.label}
              </dt>
              <dd className="sm:col-span-9 text-sm text-[#231F1C] leading-relaxed">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
};
