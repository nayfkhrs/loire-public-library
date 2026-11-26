import React from 'react';
import { Bookmark, ArrowUpRight } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import {
  translateAccessLevel,
  translateCategory,
  translateDomain,
} from '../i18n/translations';
import type { CollectionItem } from '../types/library';
import { EditorialImage } from './EditorialImage';

interface CollectionCardProps {
  item: CollectionItem;
  matchReason?: string;
}

export const CollectionCard: React.FC<CollectionCardProps> = ({ item, matchReason }) => {
  const { lang, t, navigate, currentUser, toggleFavorite } = useLibrary();
  const isFavorited = Boolean(currentUser?.favorites.includes(item.id));

  const aspectClass =
    item.domain === 'heritage' ? 'aspect-[4/3]' : 'aspect-[3/4]';

  return (
    <article className="group flex flex-col bg-[#F3EFE6] border border-[#D7CEC0] rounded-xl overflow-hidden transition-colors duration-200 hover:border-[#9D8A73]">
      <div className={`relative w-full ${aspectClass} overflow-hidden bg-[#E8E1D5]`}>
        <EditorialImage
          src={item.coverUrl}
          alt={item.dublinCore.title}
          fallbackTitle={item.dublinCore.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(item.id);
          }}
          aria-label={
            isFavorited
              ? `${t.collections.removeFavorite}: ${item.dublinCore.title}`
              : `${t.collections.addFavorite}: ${item.dublinCore.title}`
          }
          className={`absolute top-3 right-3 p-2 rounded-lg border transition-colors cursor-pointer ${
            isFavorited
              ? 'bg-[#6B442A] text-[#FAF7F2] border-[#6B442A]'
              : 'bg-[#FAF7F2]/90 text-[#231F1C] border-[#D7CEC0] hover:bg-[#FAF7F2]'
          }`}
        >
          <Bookmark className="w-4 h-4" fill={isFavorited ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="flex flex-col flex-1 p-5">
        {/* Zero-pill unboxed metadata with typographic separators */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#786D62] mb-2">
          <span className="font-medium text-[#6B442A]">
            {translateCategory(item.category, lang)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{item.dublinCore.date.slice(0, 4)}</span>
          <span aria-hidden="true">·</span>
          <span>{translateAccessLevel(item.accessLevel, lang)}</span>
        </div>

        <h3 className="font-serif text-xl font-semibold text-[#231F1C] leading-snug mb-1.5">
          {item.dublinCore.title}
        </h3>

        <p className="text-xs font-medium text-[#4A4038] mb-3">
          {item.dublinCore.creator}
          {item.edition ? ` · ${item.edition}` : ''}
          {item.originRegion ? ` · ${item.originRegion}` : ''}
        </p>

        <p className="text-sm text-[#4A4038] leading-relaxed line-clamp-3 mb-4">
          {item.dublinCore.description[lang]}
        </p>

        {matchReason && (
          <p className="text-xs italic text-[#6B442A] mb-3">
            {t.services.moodMatchReason}: {matchReason}
          </p>
        )}

        <div className="mt-auto pt-3 border-t border-[#D7CEC0]/70 flex items-center justify-between gap-3">
          <span className="text-xs text-[#786D62] truncate">
            {translateDomain(item.domain, lang)}
          </span>
          <button
            type="button"
            onClick={() => navigate({ name: 'detail', id: item.id })}
            aria-label={`${t.collections.details}: ${item.dublinCore.title}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B442A] hover:text-[#54331E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.collections.details}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};
