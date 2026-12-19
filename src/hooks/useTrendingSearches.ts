import { useState, useEffect, useCallback, useMemo } from 'react';
import { SiteLanguage } from '../config/siteConfig';

export type SearchTrackSource = 'homeStrip' | 'catalogSearch' | 'headerSearch' | 'trendingChip';

export interface TrendingSearchEntry {
  query: string;
  normalizedQuery: string;
  count: number;
  lastSearchedAt: number;
  source: SearchTrackSource;
}

export interface TrendingSearchAnalyticsState {
  entries: TrendingSearchEntry[];
  totalSearchesTracked: number;
  lastUpdated: number | null;
}

const TRENDING_SEARCHES_STORAGE_KEY = 'gpa_trending_searches_v1';
const TRENDING_SEARCHES_SYNC_EVENT = 'gpa:trending-searches-updated';

const DEFAULT_TRENDING_BY_LANG: Record<SiteLanguage, string[]> = {
  fa: [
    'گارنت دمانتوئید کرمان',
    'فیروزه نیشابور شجری',
    'زمرد کلمبیا و پنجشیر',
    'مرواریدهای پرورشی و جواهرات',
    'زعفران سرگل صادراتی',
    'گزارش گوهرشناسی GIA',
  ],
  en: [
    'Demantoid Garnet',
    'Colombian Emerald',
    'Nishapur Turquoise',
    'Cultured Pearls',
    'Fine Jewelry',
    'GIA & GRS Reports',
  ],
  fr: [
    'Grenat démantoïde',
    'Émeraude de Colombie',
    'Turquoise de Nichapour',
    'Perles de culture',
    'Haute Joaillerie',
    'Rapports GIA & GRS',
  ],
};

const EN_TO_FA_QUERY_MAP: Record<string, string> = {
  'demantoid garnet': 'گارنت دمانتوئید کرمان',
  'colombian emerald': 'زمرد کلمبیا و پنجشیر',
  'nishapur turquoise': 'فیروزه نیشابور شجری',
  turquoise: 'فیروزه نیشابور شجری',
  emerald: 'زمرد کلمبیا و پنجشیر',
  'cultured pearls': 'مرواریدهای پرورشی و جواهرات',
  'fine jewelry': 'انگشتر طلا و جواهر دست‌ساز',
  'persian saffron': 'زعفران سرگل صادراتی',
  rings: 'انگشتر طلا و جواهر دست‌ساز',
  'gia & grs reports': 'گزارش گوهرشناسی GIA',
  'gia & gpa reports': 'گزارش گوهرشناسی GIA',
  'international gemological reports': 'گزارش گوهرشناسی GIA',
  'lapis lazuli': 'لاجورد ممتاز',
  spinel: 'اسپینل (لعل)',
  ruby: 'یاقوت سرخ',
  pearls: 'مرواریدهای پرورشی',
  'mineral specimens': 'نمونه‌های کانی و کلکسیونی',
  'corporate gifts': 'هدایای سازمانی نفیس',
};

const FR_TO_FA_QUERY_MAP: Record<string, string> = {
  'grenat démantoïde': 'گارنت دمانتوئید کرمان',
  'émeraude de colombie': 'زمرد کلمبیا و پنجشیر',
  'turquoise de nichapour': 'فیروزه نیشابور شجری',
  'perles de culture': 'مرواریدهای پرورشی و جواهرات',
  'haute joaillerie': 'انگشتر طلا و جواهر سفارشی',
  'rapports gia & grs': 'گزارش گوهرشناسی GIA',
  'rapports gia & gpa': 'گزارش گوهرشناسی GIA',
  'safran de perse': 'زعفران سرگل صادراتی',
  'lapis-lazuli': 'لاجورد ممتاز',
  spinelle: 'اسپینل (لعل)',
  rubis: 'یاقوت سرخ',
  émeraude: 'زمرد کلمبیا و پنجشیر',
  turquoise: 'فیروزه نیشابور شجری',
  'spécimens minéraux': 'نمونه‌های کانی و کلکسیونی',
  "cadeaux d'affaires": 'هدایای سازمانی نفیس',
};

const EN_TO_FR_QUERY_MAP: Record<string, string> = {
  'demantoid garnet': 'Grenat démantoïde',
  'colombian emerald': 'Émeraude de Colombie',
  'nishapur turquoise': 'Turquoise de Nichapour',
  turquoise: 'Turquoise de Nichapour',
  emerald: 'Émeraude de Colombie',
  'cultured pearls': 'Perles de culture',
  'fine jewelry': 'Haute Joaillerie',
  'persian saffron': 'Safran de Perse',
  rings: 'Bagues & Solitaires',
  'gia & grs reports': 'Rapports GIA & GRS',
  'gia & gpa reports': 'Rapports GIA & GRS',
  'international gemological reports': 'Rapports gemmologiques internationaux',
  'lapis lazuli': 'Lapis-lazuli',
  spinel: 'Spinelle',
  ruby: 'Rubis',
  pearls: 'Perles de culture',
  'mineral specimens': 'Spécimens minéraux',
  'corporate gifts': "Cadeaux d'affaires",
};

const FA_TO_EN_QUERY_MAP: Record<string, string> = Object.entries(EN_TO_FA_QUERY_MAP).reduce(
  (acc, [enKey, faVal]) => {
    acc[faVal.trim().toLowerCase()] = enKey
      .split(' ')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    return acc;
  },
  {} as Record<string, string>
);

const FA_TO_FR_QUERY_MAP: Record<string, string> = Object.entries(FR_TO_FA_QUERY_MAP).reduce(
  (acc, [frKey, faVal]) => {
    const formatted = frKey.charAt(0).toUpperCase() + frKey.slice(1);
    acc[faVal.trim().toLowerCase()] = formatted;
    return acc;
  },
  {} as Record<string, string>
);

const FR_TO_EN_QUERY_MAP: Record<string, string> = Object.entries(EN_TO_FR_QUERY_MAP).reduce(
  (acc, [enKey, frVal]) => {
    acc[frVal.trim().toLowerCase()] = enKey
      .split(' ')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    return acc;
  },
  {} as Record<string, string>
);

function normalizeSearchTerm(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLowerCase();
}

function localizeQueryForLanguage(query: string, language: SiteLanguage): string {
  const norm = normalizeSearchTerm(query);
  if (language === 'fa') {
    return EN_TO_FA_QUERY_MAP[norm] || FR_TO_FA_QUERY_MAP[norm] || query;
  }
  if (language === 'fr') {
    return EN_TO_FR_QUERY_MAP[norm] || FA_TO_FR_QUERY_MAP[norm] || query;
  }
  return FA_TO_EN_QUERY_MAP[norm] || FR_TO_EN_QUERY_MAP[norm] || query;
}

function createInitialAnalyticsState(seedQueries: string[]): TrendingSearchAnalyticsState {
  const now = Date.now();
  const baseSeeds = seedQueries.length > 0 ? seedQueries : DEFAULT_TRENDING_BY_LANG.fa;
  const entries: TrendingSearchEntry[] = baseSeeds.map((q, index) => ({
    query: q.trim(),
    normalizedQuery: normalizeSearchTerm(q),
    count: Math.max(1, baseSeeds.length - index + 2),
    lastSearchedAt: now - index * 60_000,
    source: 'trendingChip',
  }));

  return {
    entries,
    totalSearchesTracked: entries.reduce((acc, item) => acc + item.count, 0),
    lastUpdated: now,
  };
}

function readStoredAnalyticsState(seedQueries: string[]): TrendingSearchAnalyticsState {
  if (typeof window === 'undefined') {
    return createInitialAnalyticsState(seedQueries);
  }

  try {
    const raw = window.localStorage.getItem(TRENDING_SEARCHES_STORAGE_KEY);
    if (!raw) {
      return createInitialAnalyticsState(seedQueries);
    }
    const parsed = JSON.parse(raw) as Partial<TrendingSearchAnalyticsState>;
    if (!parsed || !Array.isArray(parsed.entries) || parsed.entries.length === 0) {
      return createInitialAnalyticsState(seedQueries);
    }

    const validEntries = parsed.entries.filter(
      (item): item is TrendingSearchEntry =>
        Boolean(item && typeof item.query === 'string' && item.query.trim().length > 0)
    );

    if (validEntries.length === 0) {
      return createInitialAnalyticsState(seedQueries);
    }

    return {
      entries: validEntries,
      totalSearchesTracked:
        typeof parsed.totalSearchesTracked === 'number'
          ? parsed.totalSearchesTracked
          : validEntries.reduce((sum, item) => sum + (item.count || 1), 0),
      lastUpdated: typeof parsed.lastUpdated === 'number' ? parsed.lastUpdated : Date.now(),
    };
  } catch {
    return createInitialAnalyticsState(seedQueries);
  }
}

function writeStoredAnalyticsState(state: TrendingSearchAnalyticsState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TRENDING_SEARCHES_STORAGE_KEY, JSON.stringify(state));
    const notifySubscribers = () => {
      window.dispatchEvent(new CustomEvent(TRENDING_SEARCHES_SYNC_EVENT, { detail: state }));
    };
    if (typeof queueMicrotask === 'function') {
      queueMicrotask(notifySubscribers);
    } else {
      window.setTimeout(notifySubscribers, 0);
    }
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function useTrendingSearches(
  seedQueries: string[] = DEFAULT_TRENDING_BY_LANG.fa,
  language: SiteLanguage = 'fa',
  maxTrendingItems = 6
) {
  const effectiveSeeds = useMemo(() => {
    if (language === 'en') {
      return DEFAULT_TRENDING_BY_LANG.en;
    }
    if (language === 'fr') {
      return DEFAULT_TRENDING_BY_LANG.fr;
    }
    return seedQueries.length > 0 ? seedQueries : DEFAULT_TRENDING_BY_LANG.fa;
  }, [seedQueries, language]);

  const [analyticsState, setAnalyticsState] = useState<TrendingSearchAnalyticsState>(() =>
    readStoredAnalyticsState(effectiveSeeds)
  );

  // Sync across multiple hook instances (Header, Hero homeStripQuery, ProductDirectoryView)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleSync = (event: Event) => {
      const customEvent = event as CustomEvent<TrendingSearchAnalyticsState>;
      if (customEvent.detail && Array.isArray(customEvent.detail.entries)) {
        setAnalyticsState(customEvent.detail);
      } else {
        setAnalyticsState(readStoredAnalyticsState(effectiveSeeds));
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === TRENDING_SEARCHES_STORAGE_KEY) {
        setAnalyticsState(readStoredAnalyticsState(effectiveSeeds));
      }
    };

    window.addEventListener(TRENDING_SEARCHES_SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(TRENDING_SEARCHES_SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, [effectiveSeeds]);

  const trackSearchQuery = useCallback(
    (rawQuery: string, source: SearchTrackSource = 'homeStrip') => {
      const trimmed = rawQuery.trim();
      if (trimmed.length < 2) return;

      const normalized = normalizeSearchTerm(trimmed);
      const now = Date.now();
      const prev = readStoredAnalyticsState(effectiveSeeds);

      const existingIndex = prev.entries.findIndex(
        (entry) => entry.normalizedQuery === normalized
      );

      let updatedEntries: TrendingSearchEntry[];
      if (existingIndex >= 0) {
        updatedEntries = prev.entries.map((entry, idx) =>
          idx === existingIndex
            ? {
                ...entry,
                query: trimmed,
                count: entry.count + 1,
                lastSearchedAt: now,
                source,
              }
            : entry
        );
      } else {
        const newEntry: TrendingSearchEntry = {
          query: trimmed,
          normalizedQuery: normalized,
          count: 3,
          lastSearchedAt: now,
          source,
        };
        updatedEntries = [newEntry, ...prev.entries];
      }

      updatedEntries.sort((a, b) => {
        if (b.count !== a.count) return b.count - a.count;
        return b.lastSearchedAt - a.lastSearchedAt;
      });

      const nextState: TrendingSearchAnalyticsState = {
        entries: updatedEntries.slice(0, 20),
        totalSearchesTracked: prev.totalSearchesTracked + 1,
        lastUpdated: now,
      };

      setAnalyticsState(nextState);
      writeStoredAnalyticsState(nextState);
    },
    [effectiveSeeds]
  );

  const trendingSearches = useMemo(() => {
    const sorted = [...analyticsState.entries].sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return b.lastSearchedAt - a.lastSearchedAt;
    });

    const userTracked = sorted
      .filter((item) => item.source !== 'trendingChip')
      .map((item) => {
        const localized = localizeQueryForLanguage(item.query, language);
        return {
          ...item,
          query: localized,
          normalizedQuery: normalizeSearchTerm(localized),
        };
      });

    const result: TrendingSearchEntry[] = [];
    for (const item of userTracked) {
      if (!result.some((r) => r.normalizedQuery === item.normalizedQuery)) {
        result.push(item);
      }
    }

    for (const seed of effectiveSeeds) {
      const localizedSeed = localizeQueryForLanguage(seed, language);
      const norm = normalizeSearchTerm(localizedSeed);
      if (!result.some((r) => r.normalizedQuery === norm)) {
        const existingSeed = sorted.find(
          (s) =>
            normalizeSearchTerm(localizeQueryForLanguage(s.query, language)) === norm
        );
        result.push({
          query: localizedSeed,
          normalizedQuery: norm,
          count: existingSeed ? existingSeed.count : 1,
          lastSearchedAt: existingSeed ? existingSeed.lastSearchedAt : 0,
          source: 'trendingChip',
        });
      }
    }

    return result.slice(0, maxTrendingItems);
  }, [analyticsState.entries, effectiveSeeds, language, maxTrendingItems]);

  const trendingQueries = useMemo(
    () => trendingSearches.map((item) => item.query),
    [trendingSearches]
  );

  return {
    trendingSearches,
    trendingQueries,
    analyticsState,
    trackSearchQuery,
  };
}
