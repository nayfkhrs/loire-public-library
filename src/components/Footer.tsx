import React from 'react';
import { useLibrary } from '../context/LibraryContext';

export const Footer: React.FC = () => {
  const { t, navigate } = useLibrary();

  return (
    <footer className="border-t border-[#D7CEC0] bg-[#F3EFE6] mt-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-3">
          <p className="font-serif text-2xl font-semibold text-[#231F1C]">
            Loire Public Library
          </p>
          <p className="font-serif italic text-base text-[#4A4038]">
            “{t.footer.tagline}”
          </p>
          <p className="text-xs text-[#786D62] leading-relaxed max-w-sm">
            {t.footer.standards}
          </p>
        </div>

        <div className="md:col-span-3 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#786D62]">
            {t.footer.sections}
          </p>
          <ul className="space-y-2 text-sm text-[#4A4038]">
            <li>
              <button
                type="button"
                onClick={() => navigate({ name: 'collections', domain: 'ebook' })}
                className="hover:text-[#6B442A] transition-colors cursor-pointer"
              >
                E-Book Fiction & Novels
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate({ name: 'collections', domain: 'magazine' })}
                className="hover:text-[#6B442A] transition-colors cursor-pointer"
              >
                Digital Magazines
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate({ name: 'collections', domain: 'heritage' })}
                className="hover:text-[#6B442A] transition-colors cursor-pointer"
              >
                Local History & Culture
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate({ name: 'about' })}
                className="hover:text-[#6B442A] transition-colors cursor-pointer"
              >
                {t.nav.about}
              </button>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#786D62]">
            {t.footer.services}
          </p>
          <ul className="space-y-2 text-sm text-[#4A4038]">
            <li>
              <button
                type="button"
                onClick={() => navigate({ name: 'mood' })}
                className="hover:text-[#6B442A] transition-colors cursor-pointer"
              >
                Loire, by The Mood
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate({ name: 'trail' })}
                className="hover:text-[#6B442A] transition-colors cursor-pointer"
              >
                Loire Reading Trail
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate({ name: 'search' })}
                className="hover:text-[#6B442A] transition-colors cursor-pointer"
              >
                {t.nav.search}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate({ name: 'auth', mode: 'login' })}
                className="hover:text-[#6B442A] transition-colors cursor-pointer"
              >
                {t.nav.login} / {t.nav.profile}
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#D7CEC0]/80 py-5 px-6 lg:px-10 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#786D62]">
        <span>{t.footer.rights}</span>
        <span>Dublin Core · EN / ID</span>
      </div>
    </footer>
  );
};
