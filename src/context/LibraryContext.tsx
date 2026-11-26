import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_COLLECTIONS,
  INITIAL_MOODBOARDS,
  INITIAL_READING_TRAILS,
  INITIAL_USERS,
} from '../data/seedData';
import { UI_TEXT } from '../i18n/translations';
import type {
  CategoryDirectory,
  CollectionDomain,
  CollectionItem,
  Language,
  Moodboard,
  PageRoute,
  ReadingTrail,
  UserAccount,
} from '../types/library';

const STORAGE_KEYS = {
  lang: 'loire_lang_v1',
  collections: 'loire_collections_v1',
  categories: 'loire_categories_v1',
  moodboards: 'loire_moodboards_v1',
  trails: 'loire_trails_v1',
  users: 'loire_users_v1',
  currentUserId: 'loire_current_user_id_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface ToastMessage {
  id: number;
  text: string;
}

interface LibraryContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (typeof UI_TEXT)['en'] | (typeof UI_TEXT)['id'];
  route: PageRoute;
  navigate: (next: PageRoute) => void;
  collections: CollectionItem[];
  categories: CategoryDirectory;
  moodboards: Moodboard[];
  trails: ReadingTrail[];
  users: UserAccount[];
  currentUser: UserAccount | null;
  toast: ToastMessage | null;
  showToast: (text: string) => void;
  // Auth
  login: (email: string, password: string) => { ok: boolean; error?: string };
  register: (name: string, email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  toggleFavorite: (collectionId: string) => void;
  recordReadingHistory: (collectionId: string) => void;
  // Admin mutations
  upsertCollection: (item: CollectionItem) => void;
  deleteCollection: (id: string) => void;
  addCategory: (domain: CollectionDomain, categoryName: string) => void;
  removeCategory: (domain: CollectionDomain, categoryName: string) => void;
  updateMoodboard: (moodboard: Moodboard) => void;
  updateTrail: (trail: ReadingTrail) => void;
  updateUserAccount: (userId: string, patch: Partial<Pick<UserAccount, 'role' | 'active'>>) => void;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => loadFromStorage<Language>(STORAGE_KEYS.lang, 'en'));
  const [collections, setCollections] = useState<CollectionItem[]>(() =>
    loadFromStorage<CollectionItem[]>(STORAGE_KEYS.collections, INITIAL_COLLECTIONS)
  );
  const [categories, setCategories] = useState<CategoryDirectory>(() =>
    loadFromStorage<CategoryDirectory>(STORAGE_KEYS.categories, INITIAL_CATEGORIES)
  );
  const [moodboards, setMoodboards] = useState<Moodboard[]>(() =>
    loadFromStorage<Moodboard[]>(STORAGE_KEYS.moodboards, INITIAL_MOODBOARDS)
  );
  const [trails, setTrails] = useState<ReadingTrail[]>(() =>
    loadFromStorage<ReadingTrail[]>(STORAGE_KEYS.trails, INITIAL_READING_TRAILS)
  );
  const [users, setUsers] = useState<UserAccount[]>(() =>
    loadFromStorage<UserAccount[]>(STORAGE_KEYS.users, INITIAL_USERS)
  );
  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    loadFromStorage<string | null>(STORAGE_KEYS.currentUserId, null)
  );
  const [route, setRoute] = useState<PageRoute>({ name: 'home' });
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(lang));
    } catch {
      // ignore storage quota errors
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.collections, JSON.stringify(collections));
    } catch {
      // ignore
    }
  }, [collections]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
    } catch {
      // ignore
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.moodboards, JSON.stringify(moodboards));
    } catch {
      // ignore
    }
  }, [moodboards]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.trails, JSON.stringify(trails));
    } catch {
      // ignore
    }
  }, [trails]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
    } catch {
      // ignore
    }
  }, [users]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.currentUserId, JSON.stringify(currentUserId));
    } catch {
      // ignore
    }
  }, [currentUserId]);

  const t = UI_TEXT[lang];

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? null,
    [users, currentUserId]
  );

  const showToast = (text: string) => {
    const id = Date.now();
    setToast({ id, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  };

  const navigate = (next: PageRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setLang = (nextLang: Language) => {
    setLangState(nextLang);
  };

  const login = (email: string, password: string) => {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPass = password.trim();
    if (!trimmedEmail || !trimmedPass) {
      return { ok: false, error: t.auth.errorEmpty };
    }
    const found = users.find(
      (u) => u.email.toLowerCase() === trimmedEmail && u.password === trimmedPass && u.active
    );
    if (!found) {
      return { ok: false, error: t.auth.errorInvalid };
    }
    setCurrentUserId(found.id);
    showToast(t.auth.welcomeBack);
    return { ok: true };
  };

  const register = (name: string, email: string, password: string) => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPass = password.trim();
    if (!trimmedName || !trimmedEmail || !trimmedPass) {
      return { ok: false, error: t.auth.errorEmpty };
    }
    if (users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
      return { ok: false, error: t.auth.errorExists };
    }
    const newUser: UserAccount = {
      id: `user-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      password: trimmedPass,
      role: 'member',
      active: true,
      favorites: [],
      readingHistory: [],
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUserId(newUser.id);
    showToast(t.auth.accountCreated);
    return { ok: true };
  };

  const logout = () => {
    setCurrentUserId(null);
    showToast(t.notifications.signedOut);
    if (route.name === 'profile' || route.name === 'admin') {
      navigate({ name: 'home' });
    }
  };

  const toggleFavorite = (collectionId: string) => {
    if (!currentUser) {
      showToast(t.notifications.loginForFavorites);
      navigate({ name: 'auth', mode: 'login' });
      return;
    }
    const exists = currentUser.favorites.includes(collectionId);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              favorites: exists
                ? u.favorites.filter((id) => id !== collectionId)
                : [collectionId, ...u.favorites],
            }
          : u
      )
    );
    showToast(exists ? t.notifications.removedFavorite : t.notifications.addedFavorite);
  };

  const recordReadingHistory = (collectionId: string) => {
    if (!currentUser) return;
    const now = new Date().toISOString();
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== currentUser.id) return u;
        const filtered = u.readingHistory.filter((entry) => entry.collectionId !== collectionId);
        return {
          ...u,
          readingHistory: [{ collectionId, openedAt: now }, ...filtered].slice(0, 30),
        };
      })
    );
  };

  const upsertCollection = (item: CollectionItem) => {
    setCollections((prev) => {
      const idx = prev.findIndex((c) => c.id === item.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = item;
        return next;
      }
      return [item, ...prev];
    });
    showToast(t.admin.savedToast);
  };

  const deleteCollection = (id: string) => {
    setCollections((prev) => prev.filter((c) => c.id !== id));
    showToast(t.admin.deletedToast);
  };

  const addCategory = (domain: CollectionDomain, categoryName: string) => {
    const clean = categoryName.trim();
    if (!clean) return;
    setCategories((prev) => {
      if (prev[domain].includes(clean)) return prev;
      return { ...prev, [domain]: [...prev[domain], clean] };
    });
  };

  const removeCategory = (domain: CollectionDomain, categoryName: string) => {
    setCategories((prev) => ({
      ...prev,
      [domain]: prev[domain].filter((c) => c !== categoryName),
    }));
  };

  const updateMoodboard = (moodboard: Moodboard) => {
    setMoodboards((prev) => prev.map((m) => (m.id === moodboard.id ? moodboard : m)));
  };

  const updateTrail = (trail: ReadingTrail) => {
    setTrails((prev) => prev.map((tr) => (tr.id === trail.id ? trail : tr)));
  };

  const updateUserAccount = (
    userId: string,
    patch: Partial<Pick<UserAccount, 'role' | 'active'>>
  ) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...patch } : u)));
  };

  return (
    <LibraryContext.Provider
      value={{
        lang,
        setLang,
        t,
        route,
        navigate,
        collections,
        categories,
        moodboards,
        trails,
        users,
        currentUser,
        toast,
        showToast,
        login,
        register,
        logout,
        toggleFavorite,
        recordReadingHistory,
        upsertCollection,
        deleteCollection,
        addCategory,
        removeCategory,
        updateMoodboard,
        updateTrail,
        updateUserAccount,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
};

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return ctx;
}
