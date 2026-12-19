import React, { useState, useCallback, useEffect } from 'react';
import { Grid3x3, LayoutGrid, List } from 'lucide-react';
import type { SiteLanguage } from '../config/siteConfig';
import { getDocumentLang, tr } from '../utils/i18nCatalog';

export type CatalogLayoutMode = 'standard' | 'compact' | 'list';

const LAYOUT_STORAGE_KEY = 'gpa_catalog_layout_v1';
const LAYOUT_SYNC_EVENT = 'gpa:catalog-layout-changed';

function readStoredLayout(): CatalogLayoutMode {
  if (typeof window === 'undefined') return 'standard';
  try {
    const saved = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (saved === 'standard' || saved === 'compact' || saved === 'list') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'standard';
}

export function useCatalogLayoutMode(): [CatalogLayoutMode, (mode: CatalogLayoutMode) => void] {
  const [layoutMode, setLayoutModeState] = useState<CatalogLayoutMode>(readStoredLayout);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleSync = (event: Event) => {
      const next = (event as CustomEvent<CatalogLayoutMode>).detail;
      if (next === 'standard' || next === 'compact' || next === 'list') {
        setLayoutModeState(next);
      }
    };
    window.addEventListener(LAYOUT_SYNC_EVENT, handleSync);
    return () => window.removeEventListener(LAYOUT_SYNC_EVENT, handleSync);
  }, []);

  const setLayoutMode = useCallback((mode: CatalogLayoutMode) => {
    setLayoutModeState(mode);
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(LAYOUT_STORAGE_KEY, mode);
      queueMicrotask(() => {
        window.dispatchEvent(new CustomEvent(LAYOUT_SYNC_EVENT, { detail: mode }));
      });
    } catch {
      // ignore storage errors
    }
  }, []);

  return [layoutMode, setLayoutMode];
}

export function getCatalogGridClasses(
  layoutMode: CatalogLayoutMode,
  variant: 'directory' | 'wide' = 'wide'
): string {
  if (layoutMode === 'list') {
    return 'flex flex-col gap-4 sm:gap-5';
  }
  if (layoutMode === 'compact') {
    return variant === 'directory'
      ? 'grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4'
      : 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4';
  }
  return variant === 'directory'
    ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 xl:gap-7'
    : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-7';
}

interface CatalogLayoutToggleProps {
  value: CatalogLayoutMode;
  onChange: (mode: CatalogLayoutMode) => void;
  language?: SiteLanguage;
}

export const CatalogLayoutToggle: React.FC<CatalogLayoutToggleProps> = ({
  value,
  onChange,
  language,
}) => {
  const activeLang = language ?? getDocumentLang();

  const options: {
    id: CatalogLayoutMode;
    label: string;
    Icon: React.FC<{ className?: string }>;
  }[] = [
    {
      id: 'standard',
      label: tr('شبکه استاندارد', 'Standard', 'Classique', activeLang),
      Icon: LayoutGrid,
    },
    {
      id: 'compact',
      label: tr('شبکه فشرده', 'Compact Grid', 'Grille compacte', activeLang),
      Icon: Grid3x3,
    },
    {
      id: 'list',
      label: tr('فهرست باز', 'Expanded List', 'Liste détaillée', activeLang),
      Icon: List,
    },
  ];

  return (
    <div
      role="group"
      aria-label={tr('تغییر چینش کاتالوگ', 'Catalog layout', 'Disposition du catalogue', activeLang)}
      className="inline-flex items-center p-1 rounded-xl border border-[#E9E6E0] bg-[#F3EFE7] shrink-0"
    >
      {options.map(({ id, label, Icon }) => {
        const isActive = value === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isActive}
            title={label}
            onClick={() => onChange(id)}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer ${
              isActive
                ? 'bg-[#08111C] text-[#DDB47B] shadow-xs'
                : 'text-[#5A626E] hover:text-[#0E1724]'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
};
