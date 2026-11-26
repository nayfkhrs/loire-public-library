import React, { useState } from 'react';
import { LogOut, ShieldCheck, Bookmark, History } from 'lucide-react';
import { CollectionCard } from '../components/CollectionCard';
import { useLibrary } from '../context/LibraryContext';
import { translateDomain } from '../i18n/translations';

export const ProfilePage: React.FC = () => {
  const { lang, t, currentUser, collections, logout, navigate } = useLibrary();
  const [tab, setTab] = useState<'favorites' | 'history'>('favorites');

  if (!currentUser) {
    return (
      <div className="max-w-lg mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-[#231F1C]">
          {t.auth.loginTitle}
        </h1>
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

  const favoriteItems = currentUser.favorites
    .map((id) => collections.find((c) => c.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const historyEntries = currentUser.readingHistory
    .map((entry) => {
      const item = collections.find((c) => c.id === entry.collectionId);
      return item ? { item, openedAt: entry.openedAt } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12">
      {/* Header */}
      <div className="p-7 rounded-xl bg-[#F3EFE6] border border-[#D7CEC0] mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-xs uppercase tracking-widest text-[#786D62]">
            {currentUser.role === 'admin' ? t.profile.roleAdmin : t.profile.roleMember}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#231F1C]">
            {currentUser.name}
          </h1>
          <p className="text-sm text-[#4A4038]">
            {currentUser.email} · {t.profile.memberSince}{' '}
            <span className="tabular-nums">{currentUser.joinedAt}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {currentUser.role === 'admin' && (
            <button
              type="button"
              onClick={() => navigate({ name: 'admin' })}
              className="px-5 py-2.5 text-xs font-semibold bg-[#231F1C] text-[#FAF7F2] rounded-lg hover:bg-[#3A332E] inline-flex items-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              {t.profile.openAdminBtn}
            </button>
          )}
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2.5 text-xs font-medium border border-[#D7CEC0] bg-[#FAF7F2] text-[#231F1C] rounded-lg hover:bg-[#E8E1D5] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t.nav.logout}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-[#D7CEC0] pb-4 mb-8">
        <button
          type="button"
          onClick={() => setTab('favorites')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg inline-flex items-center gap-2 cursor-pointer ${
            tab === 'favorites'
              ? 'bg-[#6B442A] text-[#FAF7F2]'
              : 'bg-[#F3EFE6] text-[#4A4038] border border-[#D7CEC0]'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          {t.profile.favoritesTab} ({favoriteItems.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('history')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg inline-flex items-center gap-2 cursor-pointer ${
            tab === 'history'
              ? 'bg-[#6B442A] text-[#FAF7F2]'
              : 'bg-[#F3EFE6] text-[#4A4038] border border-[#D7CEC0]'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          {t.profile.historyTab} ({historyEntries.length})
        </button>
      </div>

      {/* Tab Content */}
      {tab === 'favorites' ? (
        favoriteItems.length === 0 ? (
          <div className="p-12 rounded-xl border border-[#D7CEC0] bg-[#F3EFE6] text-center space-y-3">
            <p className="text-sm text-[#4A4038]">{t.profile.emptyFavorites}</p>
            <button
              type="button"
              onClick={() => navigate({ name: 'collections' })}
              className="px-5 py-2.5 text-xs font-medium bg-[#6B442A] text-[#FAF7F2] rounded-lg cursor-pointer"
            >
              {t.profile.exploreNow}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {favoriteItems.map((item) => (
              <CollectionCard key={item.id} item={item} />
            ))}
          </div>
        )
      ) : historyEntries.length === 0 ? (
        <div className="p-12 rounded-xl border border-[#D7CEC0] bg-[#F3EFE6] text-center space-y-3">
          <p className="text-sm text-[#4A4038]">{t.profile.emptyHistory}</p>
          <button
            type="button"
            onClick={() => navigate({ name: 'collections' })}
            className="px-5 py-2.5 text-xs font-medium bg-[#6B442A] text-[#FAF7F2] rounded-lg cursor-pointer"
          >
            {t.profile.exploreNow}
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#D7CEC0] border-t border-b border-[#D7CEC0]">
          {historyEntries.map(({ item, openedAt }) => (
            <div
              key={`${item.id}-${openedAt}`}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs text-[#786D62]">
                  {translateDomain(item.domain, lang)} · {item.category}
                </p>
                <h3 className="font-serif text-xl font-semibold text-[#231F1C]">
                  {item.dublinCore.title}
                </h3>
                <p className="text-xs text-[#4A4038]">{item.dublinCore.creator}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs text-[#786D62] tabular-nums">
                  {t.profile.openedAt}: {openedAt.slice(0, 10)}
                </span>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'detail', id: item.id })}
                  className="px-4 py-2 text-xs font-semibold bg-[#6B442A] text-[#FAF7F2] rounded-lg cursor-pointer"
                >
                  {t.collections.details}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
