import React from 'react';
import { ArrowLeft, ClipboardList, Gem, RotateCcw } from 'lucide-react';
import { isDocumentLtr, tr } from '../utils/i18nCatalog';

interface EmptyStateAction {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
  icon?: 'reset' | 'arrow';
}

interface VaultEmptyStateProps {
  variant: 'catalog' | 'inquiry';
  title: string;
  description: string;
  eyebrow?: string;
  compact?: boolean;
  actions?: EmptyStateAction[];
}

/**
 * حالت خالی (Empty State) آرام و متناسب با پالت سفید شیری و کرمی ملایم (#FAF9F6 / #F5F1E8)
 * همراه با نشان برنجی ظریف و پیش‌نمایش سایه‌روشن غیرمزاحم به‌جای فضای خالی سرد
 */
export const VaultEmptyState: React.FC<VaultEmptyStateProps> = ({
  variant,
  title,
  description,
  eyebrow,
  compact = false,
  actions = [],
}) => {
  const isLtr = isDocumentLtr();

  return (
    <div
      className={`rounded-2xl border border-[#E9E6E0] bg-gradient-to-b from-[#F6F3EC] to-[#FAF9F6] text-center ${
        compact ? 'px-6 py-10' : 'px-6 py-14 sm:px-10 sm:py-16'
      }`}
    >
      <div className="max-w-md mx-auto flex flex-col items-center">
        {/* نشان هندسی ظریف برنجی */}
        <div className="w-12 h-12 rounded-full bg-[#EFEAE0] flex items-center justify-center text-[#B08246] mb-5">
          {variant === 'inquiry' ? (
            <ClipboardList className="w-5 h-5" strokeWidth={1.75} />
          ) : (
            <Gem className="w-5 h-5" strokeWidth={1.75} />
          )}
        </div>

        <span className="block w-10 h-[1.5px] bg-[#C89D62]/75 mb-4" aria-hidden="true" />

        {eyebrow && (
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#B08246] mb-2">
            {eyebrow}
          </p>
        )}

        <h3 className="font-heading-doran text-base sm:text-lg font-extrabold text-[#0E1724] leading-snug mb-2.5">
          {title}
        </h3>

        <p className="text-xs sm:text-sm text-[#616B7A] leading-relaxed mb-7">
          {description}
        </p>

        {/* سایه‌نمای آرام کرمی از ردیف‌ها/کارت‌ها برای پر کردن فضای خالی با حس معماری */}
        <div
          aria-hidden="true"
          className={`w-full mb-7 ${
            variant === 'catalog'
              ? 'grid grid-cols-3 gap-3 max-w-sm'
              : 'space-y-2.5 max-w-xs'
          }`}
        >
          {variant === 'catalog' ? (
            [0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#FFFFFF]/80 p-2.5 space-y-2"
              >
                <div className="aspect-[4/3] rounded-lg bg-[#EFECE4]" />
                <div className="h-2 w-3/4 rounded-full bg-[#ECE7DD]" />
                <div className="h-1.5 w-1/2 rounded-full bg-[#F2EFE8]" />
              </div>
            ))
          ) : (
            [0, 1].map((idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#FFFFFF]/80 px-3.5 py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 flex-1">
                  <div className="w-7 h-7 rounded-lg bg-[#EFECE4] shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-2 w-2/3 rounded-full bg-[#EAE4D9]" />
                    <div className="h-1.5 w-2/5 rounded-full bg-[#F2EFE8]" />
                  </div>
                </div>
                <div className="h-2 w-10 rounded-full bg-[#E6D9C2]" />
              </div>
            ))
          )}
        </div>

        {actions.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                className={
                  action.variant === 'secondary'
                    ? 'px-5 py-2.5 rounded-lg bg-white hover:bg-[#F3EFE6] text-[#0E1724] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer'
                    : 'btn-gold-gradient px-5 py-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer'
                }
              >
                {action.icon === 'reset' && <RotateCcw className="w-3.5 h-3.5" />}
                <span>{action.label}</span>
                {action.icon === 'arrow' && (
                  <ArrowLeft className={`w-3.5 h-3.5 ${isLtr ? 'rotate-180' : ''}`} />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface VaultCatalogLoadingPlaceholderProps {
  count?: number;
  label?: string;
}

/**
 * حالت بارگذاری کرمی ملایم (Creamy Skeleton) برای کاتالوگ و صفحات داخلی
 */
export const VaultCatalogLoadingPlaceholder: React.FC<VaultCatalogLoadingPlaceholderProps> = ({
  count = 6,
  label,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full space-y-6"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#C89D62] animate-pulse" />
          <span className="text-xs font-medium text-[#7C7466]">
            {label ||
              tr(
                'در حال آماده‌سازی آثار خزانه...',
                'Preparing vault catalog...',
                'Préparation du catalogue...'
              )}
          </span>
        </div>
        <div className="h-2 w-24 rounded-full bg-[#EFEBE2] animate-pulse" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl bg-[#FFFFFF] p-4 space-y-4 animate-pulse"
          >
            <div className="aspect-[4/3] w-full rounded-xl bg-[#F3EFE7]" />
            <div className="space-y-2.5 px-1">
              <div className="flex items-center justify-between gap-4">
                <div className="h-2.5 w-24 rounded-full bg-[#ECE6DA]" />
                <div className="h-2.5 w-16 rounded-full bg-[#F1ECE2]" />
              </div>
              <div className="h-4 w-4/5 rounded-full bg-[#EAE4D8]" />
              <div className="h-3 w-full rounded-full bg-[#F3EFE7]" />
              <div className="pt-3 flex items-center justify-between">
                <div className="h-3 w-20 rounded-full bg-[#ECE6DA]" />
                <div className="h-7 w-24 rounded-lg bg-[#EFE9DC]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
