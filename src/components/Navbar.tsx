import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';

export const Navbar: React.FC = () => {
  const { lang, setLang, t, route, navigate, currentUser } = useLibrary();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'home' as const, label: t.nav.home, active: route.name === 'home' },
    {
      id: 'collections' as const,
      label: t.nav.collections,
      active: route.name === 'collections' || route.name === 'detail',
    },
    {
      id: 'mood' as const,
      label: t.nav.services,
      active: route.name === 'mood' || route.name === 'trail',
    },
    { id: 'about' as const, label: t.nav.about, active: route.name === 'about' },
    { id: 'search' as const, label: t.nav.search, active: route.name === 'search' },
  ];

  const handleNav = (id: 'home' | 'collections' | 'mood' | 'about' | 'search') => {
    setMobileOpen(false);
    if (id === 'home') navigate({ name: 'home' });
    else if (id === 'collections') navigate({ name: 'collections', domain: undefined });
    else if (id === 'mood') navigate({ name: 'mood' });
    else if (id === 'about') navigate({ name: 'about' });
    else if (id === 'search') navigate({ name: 'search' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#D7CEC0]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-18 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark (single-line, no descriptors/badges) */}
        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B442A] cursor-pointer"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-[#6B442A] shrink-0"
          >
            <path
              d="M5 20V10a7 7 0 0 1 14 0v10"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path d="M3 20h18M9 20v-7a3 3 0 0 1 6 0v7" stroke="currentColor" strokeWidth="1.25" />
          </svg>
          <span className="font-serif text-xl font-semibold tracking-tight text-[#231F1C]">
            Loire Public Library
          </span>
        </button>

        {/* Zone 2: Clean single-line text navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B442A] ${
                item.active
                  ? 'text-[#231F1C] border-[#6B442A]'
                  : 'text-[#4A4038] border-transparent hover:text-[#231F1C] hover:border-[#D7CEC0]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Language Switcher + Primary Account Action */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          <div
            role="group"
            aria-label="Language switcher"
            className="flex items-center border border-[#D7CEC0] rounded-lg p-0.5 bg-[#F3EFE6]"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#FAF7F2] text-[#231F1C] shadow-xs'
                  : 'text-[#786D62] hover:text-[#231F1C]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('id')}
              aria-pressed={lang === 'id'}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'id'
                  ? 'bg-[#FAF7F2] text-[#231F1C] shadow-xs'
                  : 'text-[#786D62] hover:text-[#231F1C]'
              }`}
            >
              ID
            </button>
          </div>

          {currentUser ? (
            <button
              type="button"
              onClick={() => navigate({ name: 'profile' })}
              className="px-4 py-2 text-xs font-medium bg-[#6B442A] text-[#FAF7F2] rounded-lg hover:bg-[#54331E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B442A]"
            >
              {(currentUser.name.split(' ').find((part) => !part.endsWith('.')) ??
                currentUser.name.split(' ')[0])}{' '}
              · {t.nav.profile}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate({ name: 'auth', mode: 'login' })}
              className="px-4 py-2 text-xs font-medium bg-[#6B442A] text-[#FAF7F2] rounded-lg hover:bg-[#54331E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B442A]"
            >
              {t.nav.login}
            </button>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-3">
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'id' : 'en')}
            aria-label="Toggle language"
            className="px-2.5 py-1.5 text-xs font-medium border border-[#D7CEC0] rounded-lg bg-[#F3EFE6] text-[#231F1C] whitespace-nowrap"
          >
            {lang.toUpperCase()}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#231F1C] border border-[#D7CEC0] rounded-lg"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#D7CEC0] bg-[#FAF7F2] px-6 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`block w-full text-left py-2.5 text-sm font-medium border-b border-[#E8E1D5] ${
                item.active ? 'text-[#6B442A]' : 'text-[#231F1C]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 flex flex-col gap-2">
            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate({ name: 'profile' });
                  }}
                  className="w-full py-2.5 px-4 text-sm font-medium bg-[#6B442A] text-[#FAF7F2] rounded-lg text-center"
                >
                  {t.nav.profile} ({currentUser.name})
                </button>
                {currentUser.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      navigate({ name: 'admin' });
                    }}
                    className="w-full py-2.5 px-4 text-sm font-medium border border-[#6B442A] text-[#6B442A] rounded-lg text-center"
                  >
                    {t.nav.admin}
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate({ name: 'auth', mode: 'login' });
                }}
                className="w-full py-2.5 px-4 text-sm font-medium bg-[#6B442A] text-[#FAF7F2] rounded-lg text-center"
              >
                {t.nav.login}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
