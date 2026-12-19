import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Scale,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import type {
  AttributeDefinition,
  CategoryItem,
  ProductItem,
} from '../data/tradeHouseData';
import { BUNDLED_STUDIO_ASSETS, type SiteConfig, type SiteLanguage } from '../config/siteConfig';
import type { TradeHouseRoute } from './TradeHouseHeader';
import { ResilientImage } from './ResilientImage';
import { GpaLogoMotion } from './GpaLogoMotion';
import { VaultEmptyState } from './VaultEmptyState';
import { Desktop3DTiltCard } from './Desktop3DTiltCard';
import {
  CatalogLayoutToggle,
  getCatalogGridClasses,
  useCatalogLayoutMode,
} from './CatalogLayoutToggle';
import { tr } from '../utils/i18nCatalog';

export type HomeCollectionFilter =
  | 'all'
  | 'faceted'
  | 'cabochon-rough'
  | 'jewelry'
  | 'collections';

interface HomePageViewProps {
  siteConfig: SiteConfig;
  language: SiteLanguage;
  heroAssetsReady: boolean;
  heroSlideIndex: number;
  onSelectHeroSlide: (index: number) => void;
  homeStripQuery: string;
  onChangeHomeStripQuery: (value: string) => void;
  isHeroSearchFocused: boolean;
  onHeroSearchFocusChange: (focused: boolean) => void;
  trendingSearches: string[];
  onSearchSubmit: (e: React.FormEvent) => void;
  onTrendingClick: (keyword: string) => void;
  categories: CategoryItem[];
  attributes: AttributeDefinition[];
  products: ProductItem[];
  homeCollectionFilter: HomeCollectionFilter;
  onChangeHomeCollectionFilter: (filter: HomeCollectionFilter) => void;
  compareProductIds: string[];
  inquiryProductIds: string[];
  onNavigate: (route: TradeHouseRoute) => void;
  onToggleCompareItem: (productId: string) => void;
  onToggleInquiryItem: (product: ProductItem) => void;
  onOpenCompareModal: () => void;
}

export const HomePageView: React.FC<HomePageViewProps> = ({
  siteConfig,
  language,
  heroAssetsReady,
  heroSlideIndex,
  onSelectHeroSlide,
  homeStripQuery,
  onChangeHomeStripQuery,
  isHeroSearchFocused,
  onHeroSearchFocusChange,
  trendingSearches,
  onSearchSubmit,
  onTrendingClick,
  categories,
  attributes,
  products,
  homeCollectionFilter,
  onChangeHomeCollectionFilter,
  compareProductIds,
  inquiryProductIds,
  onNavigate,
  onToggleCompareItem,
  onToggleInquiryItem,
  onOpenCompareModal,
}) => {
  const isLtr = language !== 'fa';
  const t = (fa: string, en: string, fr: string) => tr(fa, en, fr, language);

  const backdropRef = useRef<HTMLDivElement>(null);
  const [isViewingCatalogSections, setIsViewingCatalogSections] = useState(false);
  const [catalogLayoutMode, setCatalogLayoutMode] = useCatalogLayoutMode();
  const [heroMiniIdx, setHeroMiniIdx] = useState(0);
  const [heroMiniPaused, setHeroMiniPaused] = useState(false);

  const heroMiniSlides = useMemo(
    () => [
      {
        id: 'ms-demantoid',
        image: BUNDLED_STUDIO_ASSETS.realDemantoidFaceted,
        label: t('گارنت دمانتوئید تراش فست', 'Faceted Demantoid Garnet', 'Grenat Démantoïde Facetté'),
        sub: t('درخشش و آتش نوری بی‌همتا', 'High-Dispersion Green Gems', 'Feu & Dispersion d’Exception'),
        route: { page: 'product-detail', slug: 'certified-faceted-gemstones-collection' } as TradeHouseRoute,
      },
      {
        id: 'ms-opal-jewelry',
        image: BUNDLED_STUDIO_ASSETS.realOpalPearlJewelry,
        label: t('جواهرات فاخر، طراحی سفارشی', 'Bespoke Fine Jewelry', 'Haute Joaillerie Sur-Mesure'),
        sub: t('اوپال سیاه، دمانتوئید و مروارید', 'Black Opal, Demantoid & Pearls', 'Opale Noire, Démantoïde & Perles'),
        route: { page: 'product-detail', slug: 'handcrafted-fine-jewelry-collection' } as TradeHouseRoute,
      },
      {
        id: 'ms-turquoise',
        image: BUNDLED_STUDIO_ASSETS.realTurquoisePendant,
        label: t('فیروزه شجری نیشابور و کابوشن', 'Nishapur Turquoise', 'Turquoise de Nishapur'),
        sub: t('رگه‌های طلایی اصیل و تراش دامله', 'Natural Matrix Turquoise', 'Turquoise Matrice Naturelle'),
        route: { page: 'product-detail', slug: 'premium-cabochon-gemstones-turquoise-opal' } as TradeHouseRoute,
      },
      {
        id: 'ms-rough-tourmaline',
        image: BUNDLED_STUDIO_ASSETS.realRoughBlueTourmaline,
        label: t('راف‌های معدنی تورمالین', 'Rough Tourmaline Crystals', 'Tourmalines Brutes Naturelles'),
        sub: t('بلورهای آبی-سبز دست‌چین معدنی', 'Collector Blue-Green Rough', 'Cristaux Bleu-Vert de Collection'),
        route: { page: 'product-detail', slug: 'natural-rough-gemstones-and-mineral-specimens' } as TradeHouseRoute,
      },
      {
        id: 'ms-demantoid-loupe',
        image: BUNDLED_STUDIO_ASSETS.realDemantoidLoupe,
        label: t('راف دمانتوئید زیر لوپ ۴۰x', 'Demantoid Rough · 40x Loupe', 'Démantoïde Brut · Loupe 40x'),
        sub: t('بررسی شفافیت داخلی پیش از تراش', 'Clarity & Crystal Inspection', 'Contrôle Optique Avant Taille'),
        route: { page: 'product-detail', slug: 'natural-rough-gemstones-and-mineral-specimens' } as TradeHouseRoute,
      },
      {
        id: 'ms-pearls',
        image: BUNDLED_STUDIO_ASSETS.realPearlsSilk,
        label: t('مرواریدهای پرورشی نفیس', 'Fine Cultured Pearls', 'Perles de Culture d’Exception'),
        sub: t('آکویا، دریای جنوب و تاهیتی', 'White & Peacock Tahiti Strands', 'Perles Blanches & Tahiti'),
        route: { page: 'product-detail', slug: 'natural-persian-gulf-south-sea-pearls-accessories' } as TradeHouseRoute,
      },
      {
        id: 'ms-igi-reports',
        image: BUNDLED_STUDIO_ASSETS.realIgiReports,
        label: t('گزارش‌های آزمایشگاه‌های معتبر', 'Certified Lab Reports', 'Rapports de Laboratoires'),
        sub: 'GIA · IGI · GRS · HRD · AGSI',
        route: { page: 'product-detail', slug: 'gemological-services-international-and-gpa-reports' } as TradeHouseRoute,
      },
      {
        id: 'ms-saffron',
        image: BUNDLED_STUDIO_ASSETS.colPersianHeritage,
        label: t('کلکسیون‌های اصیل ایرانی', 'Authentic Persian Collections', 'Collections Persanes'),
        sub: t('زعفران‌های باکیفیت و اصیل ایرانی', 'Premium Iranian Saffron', 'Safran Iranien d’Origine'),
        route: { page: 'category-landing', slug: 'persian-collections' } as TradeHouseRoute,
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [language]
  );

  // جابه‌جایی خودکار ویترین کوچک زیر نوار جست‌وجو هر ۳ ثانیه
  useEffect(() => {
    if (heroMiniPaused) return;
    if (typeof window === 'undefined') return;
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMq.matches) return;

    const timer = window.setInterval(() => {
      setHeroMiniIdx((prev) => (prev + 1) % heroMiniSlides.length);
    }, 3000);

    return () => window.clearInterval(timer);
  }, [heroMiniPaused, heroMiniSlides.length]);

  const activeMiniSlide = heroMiniSlides[heroMiniIdx] || heroMiniSlides[0];

  // فعال‌سازی هوشمند اسکرول‌اسنپ دسکتاپ فقط زمانی که کاربر در حال مشاهده بخش‌های کاتالوگ است
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const container = backdropRef.current;
    if (!container) return;

    const desktopFineQuery = window.matchMedia(
      '(min-width: 1024px) and (hover: hover) and (pointer: fine)'
    );
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const catalogNodes = Array.from(
      container.querySelectorAll<HTMLElement>('[data-catalog-section]')
    );
    if (catalogNodes.length === 0) return;

    const visibleSections = new Set<Element>();

    const syncCatalogSnapState = () => {
      const canSnap = desktopFineQuery.matches && !reducedMotionQuery.matches;
      const shouldActivate = canSnap && visibleSections.size > 0;
      setIsViewingCatalogSections(shouldActivate);
      document.documentElement.classList.toggle('gpa-catalog-snap-desktop', shouldActivate);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.18) {
            visibleSections.add(entry.target);
          } else {
            visibleSections.delete(entry.target);
          }
        }
        syncCatalogSnapState();
      },
      {
        threshold: [0, 0.18, 0.35],
        rootMargin: '-12% 0px -18% 0px',
      }
    );

    catalogNodes.forEach((node) => observer.observe(node));

    const handleMediaChange = () => syncCatalogSnapState();
    desktopFineQuery.addEventListener?.('change', handleMediaChange);
    reducedMotionQuery.addEventListener?.('change', handleMediaChange);

    return () => {
      observer.disconnect();
      desktopFineQuery.removeEventListener?.('change', handleMediaChange);
      reducedMotionQuery.removeEventListener?.('change', handleMediaChange);
      document.documentElement.classList.remove('gpa-catalog-snap-desktop');
    };
  }, []);

  const heroSlides = siteConfig.hero.slides;
  const activeSlide = heroSlides[heroSlideIndex] || heroSlides[0];

  // ۶ گروه اصلی منوی گوهرسنگ‌ها، جواهرات و کلکسیون‌ها (بخش ۲)
  const homeCategoryCards = useMemo(
    () => categories.filter((cat) => cat.id !== 'cat-gemological-services').slice(0, 6),
    [categories]
  );

  // ویترین زنده آثار با فیلتر موضوعی (بخش ۳)
  const filteredHomeProducts = useMemo(() => {
    const published = products.filter((p) => p.status === 'published');
    const byTab = published.filter((product) => {
      if (homeCollectionFilter === 'all') {
        return product.primaryCategoryId !== 'cat-gemological-services';
      }
      if (homeCollectionFilter === 'faceted') {
        return product.primaryCategoryId === 'cat-faceted-gemstones';
      }
      if (homeCollectionFilter === 'cabochon-rough') {
        return (
          product.primaryCategoryId === 'cat-cabochon-gemstones' ||
          product.primaryCategoryId === 'cat-rough-gemstones'
        );
      }
      if (homeCollectionFilter === 'jewelry') {
        return product.primaryCategoryId === 'cat-fine-jewelry';
      }
      return (
        product.primaryCategoryId === 'cat-pearls-accessories' ||
        product.primaryCategoryId === 'cat-persian-collections'
      );
    });
    return byTab.slice(0, 6);
  }, [products, homeCollectionFilter]);

  const filterTabs: { id: HomeCollectionFilter; label: string }[] = [
    {
      id: 'all',
      label: t('همه آثار', 'All Pieces', 'Toutes les pièces'),
    },
    {
      id: 'faceted',
      label: t('گوهرسنگ‌های تراش فست', 'Faceted Gems', 'Gemmes facettées'),
    },
    {
      id: 'cabochon-rough',
      label: t('کابوشن و راف', 'Cabochon & Rough', 'Cabochons & Bruts'),
    },
    {
      id: 'jewelry',
      label: t('جواهرات فاخر', 'Fine Jewelry', 'Haute Joaillerie'),
    },
    {
      id: 'collections',
      label: t('مروارید و کلکسیون‌ها', 'Pearls & Collections', 'Perles & Collections'),
    },
  ];

  return (
    <div
      ref={backdropRef}
      data-catalog-snap={isViewingCatalogSections ? 'active' : 'inactive'}
      className="gpa-arch-backdrop"
    >
      {/* ================================================================ */}
      {/* بخش ۱: هیروی درخشان با اولویت LCP، کنتراست متعادل و تناسب موبایل */}
      {/* ================================================================ */}
      <section
        aria-label={t(
          'معرفی مجموعه گوهران پارس اروند',
          'GPA Universe Hero',
          'Présentation GPA Universe'
        )}
        className="relative overflow-hidden bg-[#0E1E32] text-white"
      >
        {/* لایه تصاویر پس‌زمینه: اسلاید اول با اولویت فوری LCP و کادربندی دقیق موبایل روی گوهرها */}
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
          {heroSlides.map((slide, idx) => {
            const shouldMountSlide = idx === 0 || idx === heroSlideIndex || heroAssetsReady;
            if (!shouldMountSlide) return null;

            const focalClass =
              idx === 0
                ? 'object-[26%_center] sm:object-[32%_center] lg:object-center'
                : idx === 1
                  ? 'object-[48%_center] sm:object-center'
                  : 'object-[46%_center] sm:object-center';

            return (
              <div
                key={slide.id}
                className={`absolute inset-0 ${
                  idx === 0 && heroSlideIndex === 0
                    ? 'opacity-100'
                    : `transition-opacity duration-1000 ease-out ${
                        idx === heroSlideIndex ? 'opacity-100' : 'opacity-0'
                      }`
                }`}
              >
                <ResilientImage
                  src={slide.bgImage}
                  alt={slide.bgAlt}
                  priority
                  fetchPriority={idx === 0 ? 'high' : 'low'}
                  decoding={idx === 0 ? 'sync' : 'async'}
                  width={1376}
                  height={768}
                  className={`w-full h-full object-cover ${focalClass} scale-[1.03] brightness-[1.06] contrast-[1.04] saturate-[1.06]`}
                />
              </div>
            );
          })}

          {/* گرادینت تنفس‌پذیر موبایل: بالای صحنه روشن برای درخشش گوهرها و پایین ملایم برای خوانایی متن */}
          <div
            className="absolute inset-0 lg:hidden"
            style={{
              background:
                'linear-gradient(180deg, rgba(12,26,44,0.20) 0%, rgba(12,26,44,0.44) 36%, rgba(10,21,36,0.72) 70%, rgba(10,21,36,0.84) 100%)',
            }}
          />

          {/* گرادینت جهت‌دار دسکتاپ: سمت متن خوانا و سمت ویترین گوهرها روشن و چشم‌نواز */}
          <div
            className="hidden lg:block absolute inset-0"
            style={{
              background: isLtr
                ? 'linear-gradient(96deg, rgba(10,21,36,0.74) 0%, rgba(10,21,36,0.52) 48%, rgba(12,26,44,0.18) 100%)'
                : 'linear-gradient(264deg, rgba(10,21,36,0.74) 0%, rgba(10,21,36,0.52) 48%, rgba(12,26,44,0.18) 100%)',
            }}
          />

          {/* هاله نوری ملایم شامپاینی برای عمق و درخشش لوکس گوهرها */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(62% 54% at 50% 28%, rgba(221,180,123,0.14) 0%, rgba(14,30,50,0) 75%)',
            }}
          />

          <div
            className="absolute inset-x-0 bottom-0 h-16 sm:h-24"
            style={{
              background: 'linear-gradient(to top, rgba(10,21,36,0.88) 0%, rgba(10,21,36,0) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-6 sm:pt-14 sm:pb-14 lg:pt-20 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-12 items-center">
            {/* ستون اول: تیتر، معرفی و جست‌وجوی هوشمند با ارتفاع قفل‌شده (Zero-CLS) */}
            <div className="lg:col-span-7 space-y-3.5 sm:space-y-5 text-center lg:text-start">
              {/* نام مجموعه: رندر فوری روی فریم صفر بدون اسکلت جهنده */}
              <div className="min-h-[36px] sm:min-h-[24px] flex items-center justify-center lg:justify-start">
                <p
                  className={`text-[11px] sm:text-xs font-semibold text-[#F0CC92] drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)] ${
                    isLtr ? 'tracking-[0.18em] uppercase' : 'tracking-normal'
                  }`}
                >
                  {siteConfig.identity.brandName} · {activeSlide.kicker}
                </p>
              </div>

              <h1
                className="font-heading-doran text-[24px] min-[390px]:text-[28px] sm:text-4xl lg:text-[42px] font-extrabold text-white leading-[1.32] tracking-normal lg:tracking-tight min-h-[78px] min-[390px]:min-h-[84px] sm:min-h-[96px] lg:min-h-[112px] flex flex-col justify-center drop-shadow-[0_2px_10px_rgba(4,10,18,0.55)]"
                style={{ textWrap: 'balance' }}
              >
                <span>
                  {activeSlide.titleWhite}{' '}
                  <span className="text-[#F0CC92]">{activeSlide.titleGold}</span>
                </span>
              </h1>

              <p className="text-[13px] sm:text-base text-white/90 leading-[1.68] max-w-2xl mx-auto lg:mx-0 min-h-[98px] min-[390px]:min-h-[88px] sm:min-h-[78px] drop-shadow-[0_1px_6px_rgba(4,10,18,0.55)]">
                {activeSlide.description}
              </p>

              {/* نوار جست‌وجوی واقعی کاتالوگ گوهرسنگ‌ها */}
              <form onSubmit={onSearchSubmit} className="pt-0.5 max-w-2xl mx-auto lg:mx-0" role="search">
                <div
                  className={`flex items-center rounded-xl bg-[#0D1C2E]/65 backdrop-blur-md border transition-colors duration-200 ${
                    isHeroSearchFocused
                      ? 'border-[#DDB47B]/85 bg-[#0D1C2E]/80'
                      : 'border-white/25 hover:border-white/40'
                  }`}
                >
                  <Search className="w-4 h-4 text-[#F0CC92] shrink-0 mx-3 sm:mx-4" />
                  <input
                    type="text"
                    value={homeStripQuery}
                    onFocus={() => onHeroSearchFocusChange(true)}
                    onBlur={() => onHeroSearchFocusChange(false)}
                    onChange={(e) => onChangeHomeStripQuery(e.target.value)}
                    placeholder={siteConfig.hero.searchPlaceholder}
                    className="w-full py-2.5 sm:py-3.5 bg-transparent text-xs sm:text-sm text-white placeholder:text-white/55 focus:outline-none text-start"
                  />
                  {homeStripQuery && (
                    <button
                      type="button"
                      onClick={() => onChangeHomeStripQuery('')}
                      aria-label={t('پاک کردن جست‌وجو', 'Clear search', 'Effacer la recherche')}
                      className="p-2 text-white/60 hover:text-white transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="shrink-0 m-1 sm:m-1.5 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-lg bg-[#DDB47B] hover:bg-[#E7C695] text-[#08111C] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    {siteConfig.hero.searchButtonLabel}
                  </button>
                </div>

                {/* جست‌وجوهای سریع متنی با ارتفاع پایدار */}
                <div className="mt-2.5 min-h-[24px] flex flex-wrap items-center justify-center lg:justify-start gap-x-3 sm:gap-x-4 gap-y-1 text-[11px] sm:text-xs text-white/75">
                  <span className="text-white/55">{siteConfig.hero.popularSearchesLabel}</span>
                  {trendingSearches.slice(0, 4).map((keyword) => (
                    <button
                      key={keyword}
                      type="button"
                      onClick={() => onTrendingClick(keyword)}
                      className="text-white/90 hover:text-[#F0CC92] transition-colors underline-offset-4 hover:underline whitespace-nowrap"
                    >
                      {keyword}
                    </button>
                  ))}
                </div>
              </form>

              {/* گالری تعاملی منتخب زیر نوار جست‌وجو (۸ تصویر با تغییر خودکار هر ۳ ثانیه و کنترل دستی) */}
              <div
                onMouseEnter={() => setHeroMiniPaused(true)}
                onMouseLeave={() => setHeroMiniPaused(false)}
                onFocusCapture={() => setHeroMiniPaused(true)}
                onBlurCapture={() => setHeroMiniPaused(false)}
                className="max-w-2xl mx-auto lg:mx-0 rounded-xl bg-[#0D1C2E]/60 backdrop-blur-md border border-white/18 p-2 sm:p-2.5 shadow-[0_12px_32px_-18px_rgba(0,0,0,0.6)]"
                aria-label={t(
                  'مرور سریع آثار و دسته‌بندی‌های شاخص',
                  'Quick browse featured specimens',
                  'Aperçu rapide des pièces phares'
                )}
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setHeroMiniIdx((prev) => (prev - 1 + heroMiniSlides.length) % heroMiniSlides.length)
                    }
                    aria-label={t('تصویر قبلی', 'Previous item', 'Précédent')}
                    className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-lg bg-white/10 hover:bg-[#DDB47B] text-white/90 hover:text-[#08111C] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {isLtr ? (
                      <ChevronLeft className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate(activeMiniSlide.route)}
                    className="group/mini flex-1 min-w-0 flex items-center gap-2.5 sm:gap-3 text-start cursor-pointer"
                  >
                    <div
                      key={activeMiniSlide.id}
                      className="gpa-mini-slide-enter w-14 h-10 sm:w-16 sm:h-12 shrink-0 rounded-lg overflow-hidden bg-[#091526] ring-1 ring-white/20"
                    >
                      <ResilientImage
                        src={activeMiniSlide.image}
                        alt={activeMiniSlide.label}
                        width={160}
                        height={120}
                        className="w-full h-full object-cover group-hover/mini:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div key={`${activeMiniSlide.id}-txt`} className="gpa-mini-slide-enter min-w-0 flex-1">
                      <p className="font-heading-doran text-xs sm:text-[13px] font-bold text-white group-hover/mini:text-[#F0CC92] truncate transition-colors">
                        {activeMiniSlide.label}
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-white/68 truncate">
                        {activeMiniSlide.sub}
                      </p>
                    </div>
                  </button>

                  <div className="hidden sm:flex items-center gap-1 shrink-0 px-1">
                    {heroMiniSlides.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setHeroMiniIdx(idx)}
                        aria-label={`${idx + 1}: ${slide.label}`}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                          idx === heroMiniIdx
                            ? 'w-4 bg-[#F0CC92]'
                            : 'w-1.5 bg-white/30 hover:bg-white/60'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setHeroMiniIdx((prev) => (prev + 1) % heroMiniSlides.length)}
                    aria-label={t('تصویر بعدی', 'Next item', 'Suivant')}
                    className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-lg bg-white/10 hover:bg-[#DDB47B] text-white/90 hover:text-[#08111C] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {isLtr ? (
                      <ChevronRight className="w-4 h-4" />
                    ) : (
                      <ChevronLeft className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* نقاط انتخاب موبایل برای مرور دستی کل تصاویر */}
                <div className="mt-2 flex sm:hidden items-center justify-center gap-1.5">
                  {heroMiniSlides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setHeroMiniIdx(idx)}
                      aria-label={`${idx + 1}: ${slide.label}`}
                      className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === heroMiniIdx
                          ? 'w-5 bg-[#F0CC92]'
                          : 'w-1.5 bg-white/30'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* دو اقدام کلیدی متوازن بدون بریدگی متن در موبایل */}
              <div className="pt-1 grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 max-w-2xl mx-auto lg:mx-0">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'products' })}
                  className="btn-gold-gradient min-h-[44px] px-3 sm:px-6 py-2.5 sm:py-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer"
                >
                  <span className="sm:hidden">
                    {t('مشاهده کاتالوگ', 'View Catalog', 'Catalogue')}
                  </span>
                  <span className="hidden sm:inline">
                    {t(
                      'مشاهده کاتالوگ گوهرسنگ‌ها',
                      'Explore Vault Collection',
                      'Explorer le catalogue du coffre'
                    )}
                  </span>
                  <ArrowLeft className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${isLtr ? 'rotate-180' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'services' })}
                  className="min-h-[44px] px-3 sm:px-5 py-2.5 sm:py-3 rounded-lg border border-white/30 bg-[#0D1C2E]/45 backdrop-blur-xs hover:border-[#DDB47B]/75 hover:bg-[#0D1C2E]/65 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F0CC92] shrink-0" />
                  <span>
                    {t(
                      'خدمات گوهرشناسی',
                      'Gemological Services',
                      'Services Gemmologiques'
                    )}
                  </span>
                </button>
              </div>
            </div>

            {/* ستون دوم: نشان برنجی تعاملی برند GPA با اندازه متعادل و بدون سرریز متن زیرین */}
            <div className="order-first lg:order-last lg:col-span-5 flex items-center justify-center lg:justify-end">
              <div className="w-full max-w-[320px] flex flex-col items-center">
                <div className="w-[86px] min-[390px]:w-[98px] sm:w-[125px] lg:w-[172px]">
                  <GpaLogoMotion
                    language={language}
                    variant="hero-dark"
                    isReady={true}
                  />
                </div>
                <p
                  className={`mt-1.5 sm:mt-2.5 text-[9px] sm:text-[10px] text-white/78 text-center drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)] ${
                    isLtr ? 'tracking-[0.14em] uppercase' : 'tracking-normal'
                  }`}
                >
                  {t(
                    'اصالت تضمین‌شده · GIA · IGI · GRS · HRD · AGSI',
                    'Certified Gemology · GIA · IGI · GRS · HRD · AGSI',
                    'Gemmologie Certifiée · GIA · IGI · GRS · HRD · AGSI'
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* نوار مینیمال انتخاب اسلاید در پایین هیرو */}
          <div className="mt-6 sm:mt-10 pt-4 border-t border-white/15 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 shrink-0">
              {heroSlides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => onSelectHeroSlide(idx)}
                  aria-label={slide.kicker}
                  className={`h-1.5 sm:h-1 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === heroSlideIndex
                      ? 'w-9 sm:w-10 bg-[#F0CC92]'
                      : 'w-4 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
            <p className="text-[11px] sm:text-xs text-white/70 truncate text-end">{activeSlide.kicker}</p>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* بخش ۲: دسته‌بندی‌های اصلی منو روی بوم سفید شیری (بدون باکس شناور) */}
      {/* ================================================================ */}
      <section
        data-catalog-section="divisions"
        aria-labelledby="home-divisions-heading"
        className="bg-[#FAF9F6] border-b border-[#E9E6E0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7 sm:mb-8">
            <div>
              <p
                className={`text-[11px] font-semibold text-[#B08246] mb-1.5 ${
                  isLtr ? 'tracking-[0.18em] uppercase' : 'tracking-normal'
                }`}
              >
                {t('بخش‌های اصلی مجموعه', 'Core Divisions', 'Pôles Principaux')}
              </p>
              <h2
                id="home-divisions-heading"
                className="font-heading-doran text-xl sm:text-2xl font-extrabold text-[#0E1724]"
              >
                {t(
                  'دسته‌بندی گوهرسنگ‌ها، جواهرات و کلکسیون‌ها',
                  'Gemstones, Jewelry & Curated Collections',
                  'Gemmes, Haute Joaillerie & Collections'
                )}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'products' })}
              className="text-xs sm:text-sm font-semibold text-[#0E1724] hover:text-[#B08246] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>{t('مشاهده کل کاتالوگ', 'Full Catalog', 'Catalogue complet')}</span>
              <ArrowLeft className={`w-4 h-4 ${isLtr ? 'rotate-180' : ''}`} />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {homeCategoryCards.map((cat) => {
              const countInCat = products.filter(
                (p) =>
                  p.status === 'published' &&
                  (p.primaryCategoryId === cat.id || p.secondaryCategoryIds.includes(cat.id))
              ).length;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onNavigate({ page: 'category-landing', slug: cat.slug })}
                  className="group text-start bg-white rounded-xl border border-[#E9E6E0]/90 hover:border-[#CFA368]/60 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(14,23,36,0.16)] flex flex-col p-2 cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#F5F2EB]">
                    <ResilientImage
                      src={cat.image}
                      alt={cat.name}
                      width={640}
                      height={480}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="px-2 pt-3 pb-1.5 flex-1 flex flex-col justify-between gap-1">
                    <h3 className="font-heading-doran text-xs sm:text-[13px] font-bold text-[#0E1724] group-hover:text-[#B08246] transition-colors leading-snug">
                      {cat.name}
                    </h3>
                    <span className="text-[11px] text-[#7C8594]">
                      {countInCat > 0
                        ? t(
                            `${countInCat} اثر ثبت‌شده`,
                            `${countInCat} specimens`,
                            `${countInCat} pièces`
                          )
                        : cat.latinLabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* بخش ۳: ویترین زنده و فیلترپذیر آثار با مقایسه و استعلام یک‌کلیک  */}
      {/* ================================================================ */}
      <section
        data-catalog-section="showcase"
        aria-labelledby="home-showcase-heading"
        className="bg-[#FAF9F6]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
          {/* هدر ویترین + تب‌های فیلتر خطی */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 pb-5 border-b border-[#E9E6E0] mb-8 sm:mb-10">
            <div>
              <p
                className={`text-[11px] font-semibold text-[#B08246] mb-1.5 ${
                  isLtr ? 'tracking-[0.18em] uppercase' : 'tracking-normal'
                }`}
              >
                {t('ویترین منتخب خزانه', 'Live Vault Showcase', 'Sélection du Coffre')}
              </p>
              <h2
                id="home-showcase-heading"
                className="font-heading-doran text-xl sm:text-[28px] font-extrabold text-[#0E1724]"
              >
                {t(
                  'آثار منتخب آماده بررسی و استعلام',
                  'Available Specimens & Fine Pieces',
                  'Pièces d’Exception Disponibles'
                )}
              </h2>
            </div>

            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 sm:gap-4">
              <div
                role="tablist"
                aria-label={t(
                  'فیلتر ویترین بر اساس گروه',
                  'Filter showcase by category',
                  'Filtrer par catégorie'
                )}
                className="flex items-center gap-4 sm:gap-5 overflow-x-auto pb-1 -mb-1"
              >
                {filterTabs.map((tab) => {
                  const isActive = homeCollectionFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => onChangeHomeCollectionFilter(tab.id)}
                      className={`pb-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#B08246] text-[#0E1724]'
                          : 'border-transparent text-[#6E7787] hover:text-[#0E1724]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <CatalogLayoutToggle
                value={catalogLayoutMode}
                onChange={setCatalogLayoutMode}
                language={language}
              />
            </div>
          </div>

          {/* گرید یکدست کارت‌ها */}
          {filteredHomeProducts.length === 0 ? (
            <VaultEmptyState
              variant="catalog"
              eyebrow={t('ویترین خزانه', 'Vault Showcase', 'Coffre GPA')}
              title={t(
                'اثری در این فیلتر ویترین موجود نیست',
                'No pieces currently match this showcase filter',
                'Aucune pièce ne correspond à ce filtre'
              )}
              description={t(
                'برای مشاهده همه گوهرسنگ‌ها و جواهرات، فیلتر را روی همه آثار قرار دهید یا وارد کاتالوگ کامل شوید.',
                'Switch back to all vault pieces or browse the complete catalog.',
                'Réinitialisez le filtre pour afficher toutes les pièces ou parcourez le catalogue complet.'
              )}
              actions={[
                ...(homeCollectionFilter !== 'all'
                  ? [
                      {
                        label: t('نمایش همه آثار', 'Show All Pieces', 'Toutes les pièces'),
                        onClick: () => onChangeHomeCollectionFilter('all'),
                        variant: 'secondary' as const,
                        icon: 'reset' as const,
                      },
                    ]
                  : []),
                {
                  label: t('ورود به کاتالوگ کامل', 'Browse Catalog', 'Parcourir le catalogue'),
                  onClick: () => onNavigate({ page: 'products' }),
                  variant: 'primary' as const,
                  icon: 'arrow' as const,
                },
              ]}
            />
          ) : (
            <div className={getCatalogGridClasses(catalogLayoutMode, 'wide')}>
              {filteredHomeProducts.map((product) => {
                const categoryName =
                  categories.find((c) => c.id === product.primaryCategoryId)?.name || '';
                const coverImage = product.media[0]?.url || '';
                const isCompared = compareProductIds.includes(product.id);
                const isInInquiry = inquiryProductIds.includes(product.id);
                const firstAttrEntry = Object.entries(product.attributes || {})[0];
                const firstAttrDef = firstAttrEntry
                  ? attributes.find((a) => a.id === firstAttrEntry[0])
                  : null;
                const secondAttrEntry = Object.entries(product.attributes || {})[1];
                const secondAttrDef = secondAttrEntry
                  ? attributes.find((a) => a.id === secondAttrEntry[0])
                  : null;

                if (catalogLayoutMode === 'list') {
                  return (
                    <Desktop3DTiltCard
                      key={product.id}
                      maxTilt={2.6}
                      className="group bg-white rounded-2xl border border-[#E9E6E0]/90 overflow-hidden p-3 sm:p-4 flex flex-col sm:flex-row gap-3.5 sm:gap-5 items-stretch"
                    >
                      <button
                        type="button"
                        onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
                        className="sm:w-64 lg:w-72 shrink-0 text-start cursor-pointer"
                      >
                        <div className="aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-[192px] w-full rounded-xl overflow-hidden bg-[#F5F2EB]">
                          <ResilientImage
                            src={coverImage}
                            alt={product.name}
                            width={640}
                            height={480}
                            className="gpa-tilt-media w-full h-full object-cover"
                          />
                        </div>
                      </button>

                      <div className="flex-1 min-w-0 flex flex-col justify-between py-1 px-1 sm:px-2">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px] mb-2">
                            <span className="truncate font-semibold text-[#B08246]">
                              {categoryName}
                            </span>
                            <span className="font-mono shrink-0 text-[#9A8B74]">
                              {product.productCode}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              onNavigate({ page: 'product-detail', slug: product.slug })
                            }
                            className="text-start cursor-pointer"
                          >
                            <h3 className="font-heading-doran text-base sm:text-lg font-bold text-[#0E1724] group-hover:text-[#B08246] transition-colors leading-snug mb-2">
                              {product.name}
                            </h3>
                          </button>

                          <span
                            aria-hidden="true"
                            className="block h-[1.5px] w-8 bg-[#C89D62]/70 group-hover:w-14 transition-all duration-300 mb-3"
                          />

                          <p className="text-xs sm:text-sm text-[#616B7A] leading-relaxed line-clamp-2 mb-4">
                            {product.shortDescription}
                          </p>

                          <dl className="grid grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-2 text-xs mb-4">
                            <div>
                              <dt className="text-[11px] text-[#7C8594] mb-0.5">
                                {t('خاستگاه', 'Origin', 'Origine')}
                              </dt>
                              <dd className="text-[#0E1724] font-medium truncate">
                                {product.originInfo}
                              </dd>
                            </div>
                            {firstAttrEntry && (
                              <div>
                                <dt className="text-[11px] text-[#7C8594] mb-0.5">
                                  {firstAttrDef?.name ||
                                    t('مشخصه فنی', 'Specification', 'Spécification')}
                                </dt>
                                <dd className="text-[#0E1724] font-medium truncate">
                                  {firstAttrEntry[1]}
                                </dd>
                              </div>
                            )}
                            {secondAttrEntry && (
                              <div>
                                <dt className="text-[11px] text-[#7C8594] mb-0.5">
                                  {secondAttrDef?.name || t('جزئیات', 'Detail', 'Détail')}
                                </dt>
                                <dd className="text-[#0E1724] font-medium truncate">
                                  {secondAttrEntry[1]}
                                </dd>
                              </div>
                            )}
                          </dl>
                        </div>

                        <div className="pt-3 border-t border-[#F2EFE8] flex flex-wrap items-center justify-between gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate({ page: 'product-detail', slug: product.slug })
                            }
                            className="min-h-[40px] text-xs sm:text-sm font-bold text-[#0E1724] hover:text-[#B08246] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <span>
                              {t(
                                'مشاهده پرونده کامل اثر',
                                'Inspect Full Dossier',
                                'Consulter le dossier complet'
                              )}
                            </span>
                            <ArrowLeft
                              className={`w-3.5 h-3.5 text-[#B08246] ${isLtr ? 'rotate-180' : ''}`}
                            />
                          </button>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onToggleCompareItem(product.id)}
                              className={`min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                                isCompared
                                  ? 'bg-[#08111C] text-[#DDB47B]'
                                  : 'bg-[#F6F4EF] text-[#4E5969] hover:bg-[#EFEAE0] hover:text-[#0E1724]'
                              }`}
                            >
                              <Scale className="w-3.5 h-3.5" />
                              <span>
                                {isCompared
                                  ? t('در مقایسه', 'Comparing', 'En comparaison')
                                  : t('مقایسه', 'Compare', 'Comparer')}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleInquiryItem(product)}
                              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                                isInInquiry
                                  ? 'bg-[#08111C] text-[#DDB47B]'
                                  : 'btn-gold-gradient'
                              }`}
                            >
                              {isInInquiry ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>
                                    {t('در فهرست استعلام', 'Shortlisted', 'Sélectionné')}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>
                                    {t('افزودن به استعلام', 'Add to Inquiry', 'Demander')}
                                  </span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </Desktop3DTiltCard>
                  );
                }

                if (catalogLayoutMode === 'compact') {
                  return (
                    <Desktop3DTiltCard
                      key={product.id}
                      maxTilt={5.2}
                      className="group bg-white rounded-xl border border-[#E9E6E0]/90 overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
                          className="block w-full p-1.5 sm:p-2 pb-0 text-start cursor-pointer"
                        >
                          <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#F5F2EB]">
                            <ResilientImage
                              src={coverImage}
                              alt={product.name}
                              width={640}
                              height={480}
                              className="gpa-tilt-media w-full h-full object-cover"
                            />
                          </div>
                        </button>

                        <div className="px-2.5 sm:px-3.5 pt-2.5 sm:pt-3 pb-2">
                          <div className="flex items-center justify-between gap-1.5 text-[10px] mb-1">
                            <span className="truncate font-semibold text-[#B08246]">
                              {categoryName}
                            </span>
                            <span className="font-mono shrink-0 text-[#9A8B74] hidden min-[390px]:inline">
                              {product.productCode}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              onNavigate({ page: 'product-detail', slug: product.slug })
                            }
                            className="text-start cursor-pointer w-full"
                          >
                            <h3 className="font-heading-doran text-xs sm:text-[13px] font-bold text-[#0E1724] group-hover:text-[#B08246] transition-colors leading-snug line-clamp-2 min-h-[2.6em] mb-1">
                              {product.name}
                            </h3>
                          </button>

                          <p className="text-[11px] text-[#7C8594] truncate">
                            {firstAttrEntry ? firstAttrEntry[1] : product.originInfo}
                          </p>
                        </div>
                      </div>

                      <div className="px-2.5 sm:px-3.5 pt-2 pb-2.5 border-t border-[#F2EFE8] flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
                          className="min-h-[34px] text-[11px] font-bold text-[#0E1724] hover:text-[#B08246] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>{t('جزئیات', 'Dossier', 'Dossier')}</span>
                          <ArrowLeft
                            className={`w-3 h-3 text-[#B08246] ${isLtr ? 'rotate-180' : ''}`}
                          />
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onToggleCompareItem(product.id)}
                            title={t('افزودن به جدول مقایسه', 'Compare', 'Comparer')}
                            aria-label={t('مقایسه این اثر', 'Compare specimen', 'Comparer cette pièce')}
                            className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                              isCompared
                                ? 'bg-[#08111C] text-[#DDB47B]'
                                : 'bg-[#F6F4EF] text-[#4E5969] hover:bg-[#EFEAE0]'
                            }`}
                          >
                            <Scale className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleInquiryItem(product)}
                            className={`h-8 px-2 sm:px-2.5 rounded-md text-[10px] min-[390px]:text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                              isInInquiry
                                ? 'bg-[#08111C] text-[#DDB47B]'
                                : 'bg-[#F6F4EF] text-[#0E1724] hover:bg-[#EFEAE0]'
                            }`}
                          >
                            {isInInquiry ? (
                              <Check className="w-3 h-3 shrink-0" />
                            ) : (
                              <Plus className="w-3 h-3 text-[#B08246] shrink-0" />
                            )}
                            <span>
                              {isInInquiry
                                ? t('ثبت', 'Added', 'Ajouté')
                                : t('استعلام', 'Inquire', 'Devis')}
                            </span>
                          </button>
                        </div>
                      </div>
                    </Desktop3DTiltCard>
                  );
                }

                return (
                  <Desktop3DTiltCard
                    key={product.id}
                    maxTilt={4.6}
                    className="group bg-white rounded-2xl border border-[#E9E6E0]/90 overflow-hidden flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
                      className="block w-full p-2.5 sm:p-3 pb-0 text-start cursor-pointer"
                    >
                      <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#F5F2EB]">
                        <ResilientImage
                          src={coverImage}
                          alt={product.name}
                          width={640}
                          height={480}
                          className="gpa-tilt-media w-full h-full object-cover"
                        />
                      </div>
                    </button>

                    <div className="px-4 pt-3.5 pb-4 sm:px-5 sm:pt-5 sm:pb-5 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-2 text-[11px] mb-2">
                        <span className="truncate font-semibold text-[#B08246]">{categoryName}</span>
                        <span className="font-mono shrink-0 text-[#9A8B74]">
                          {product.productCode}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
                        className="text-start cursor-pointer"
                      >
                        <h3 className="font-heading-doran text-[15px] sm:text-base font-bold text-[#0E1724] group-hover:text-[#B08246] transition-colors leading-snug mb-2">
                          {product.name}
                        </h3>
                      </button>

                      <span
                        aria-hidden="true"
                        className="block h-[1.5px] w-7 bg-[#C89D62]/70 group-hover:w-12 transition-all duration-300 mb-3"
                      />

                      <p className="text-xs text-[#616B7A] leading-relaxed line-clamp-2 mb-4">
                        {product.shortDescription}
                      </p>

                      <dl className="mt-auto space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-3">
                          <dt className="text-[#7C8594] shrink-0">
                            {t('خاستگاه', 'Origin', 'Origine')}
                          </dt>
                          <dd className="text-[#0E1724] font-medium truncate text-end">
                            {product.originInfo}
                          </dd>
                        </div>
                        {firstAttrEntry && (
                          <div className="flex items-center justify-between gap-3">
                            <dt className="text-[#7C8594] shrink-0">
                              {firstAttrDef?.name ||
                                t('مشخصه فنی', 'Specification', 'Spécification')}
                            </dt>
                            <dd className="text-[#0E1724] font-medium truncate text-end">
                              {firstAttrEntry[1]}
                            </dd>
                          </div>
                        )}
                      </dl>

                      <div className="mt-4 pt-3 border-t border-[#F2EFE8] flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
                          className="min-h-[40px] text-xs font-bold text-[#0E1724] hover:text-[#B08246] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>{t('مشاهده پرونده اثر', 'View Dossier', 'Voir le dossier')}</span>
                          <ArrowLeft
                            className={`w-3.5 h-3.5 text-[#B08246] ${isLtr ? 'rotate-180' : ''}`}
                          />
                        </button>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onToggleCompareItem(product.id)}
                            title={t('افزودن به جدول مقایسه', 'Compare', 'Comparer')}
                            aria-label={t('مقایسه این اثر', 'Compare specimen', 'Comparer cette pièce')}
                            className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs transition-colors cursor-pointer ${
                              isCompared
                                ? 'bg-[#08111C] text-[#DDB47B]'
                                : 'bg-[#F6F4EF] text-[#4E5969] hover:bg-[#EFEAE0] hover:text-[#0E1724]'
                            }`}
                          >
                            <Scale className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleInquiryItem(product)}
                            className={`min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                              isInInquiry
                                ? 'bg-[#08111C] text-[#DDB47B]'
                                : 'bg-[#F6F4EF] text-[#0E1724] hover:bg-[#EFEAE0]'
                            }`}
                          >
                            {isInInquiry ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>{t('در فهرست', 'Shortlisted', 'Sélectionné')}</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5 text-[#B08246]" />
                                <span>{t('استعلام', 'Inquire', 'Devis')}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </Desktop3DTiltCard>
                );
              })}
            </div>
          )}

          {/* ردیف اقدام انتهایی ویترین */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'products' })}
              className="px-6 py-3 rounded-lg bg-[#08111C] hover:bg-[#132236] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>
                {t(
                  'مشاهده همه آثار کاتالوگ',
                  'Browse Complete Catalog',
                  'Parcourir le catalogue complet'
                )}
              </span>
              <ArrowLeft className={`w-4 h-4 ${isLtr ? 'rotate-180' : ''}`} />
            </button>

            {compareProductIds.length > 0 && (
              <button
                type="button"
                onClick={onOpenCompareModal}
                className="px-5 py-3 rounded-lg border border-[#B08246] text-[#0E1724] hover:bg-[#B08246]/10 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Scale className="w-4 h-4 text-[#B08246]" />
                <span>
                  {t(
                    `مقایسه فنی آثار انتخاب‌شده (${compareProductIds.length})`,
                    `Compare Selected (${compareProductIds.length})`,
                    `Comparer la sélection (${compareProductIds.length})`
                  )}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* بخش ۴: ارکان استاندارد آزمایشگاه گوهرشناسی و تأمین مستقیم         */}
      {/* ================================================================ */}
      <section
        aria-label={t(
          'استانداردهای گوهرشناسی و تأمین مستقیم',
          'Gemological Standards & Direct Supply',
          'Standards Gemmologiques & Approvisionnement Direct'
        )}
        className="bg-[#08111C] text-white border-t border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
            <div className="space-y-2">
              <h3 className="font-heading-doran text-base font-bold text-white">
                {t(
                  'شناسنامه معتبر و گزارش‌های گوهرشناسی',
                  'Independent Laboratory Reports',
                  'Rapports de Laboratoires Indépendants'
                )}
              </h3>
              <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
                {t(
                  'ارائه‌دهنده نگین‌های طبیعی گوهری با شناسنامه‌های معتبر بین‌المللی GIA, IGI, GRS, HRD و داخلی AGSI.',
                  'Offering natural gem-quality stones accompanied by recognized international GIA, IGI, GRS, HRD and domestic AGSI reports.',
                  'Fourniture de gemmes naturelles accompagnées de certificats internationaux GIA, IGI, GRS, HRD et AGSI.'
                )}
              </p>
            </div>

            <div className="space-y-2 md:border-s md:border-white/10 md:ps-8">
              <h3 className="font-heading-doran text-base font-bold text-white">
                {t(
                  'زنجیره تأمین مستقیم گوهرها، از معدن تا عرضه',
                  'Direct Mine-to-Market Gemstone Supply',
                  'Approvisionnement Direct Mine-au-Marché'
                )}
              </h3>
              <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
                {t(
                  'تأمین و عرضه مستقیم راف‌های جواهری و گوهرهای تراش فست، برای آتلیه‌های طراحی و ساخت جواهرات و کلکسیونرها',
                  'Direct sourcing and supply of gem-grade rough and faceted gemstones for bespoke jewelry ateliers and collectors.',
                  'Fourniture directe de bruts joailliers et de gemmes facettées pour ateliers de création et collectionneurs.'
                )}
              </p>
            </div>

            <div className="space-y-2 md:border-s md:border-white/10 md:ps-8">
              <h3 className="font-heading-doran text-base font-bold text-white">
                {t(
                  'مشاوره و برآورد هزینه ساخت جواهرات سفارشی',
                  'Bespoke Jewelry Consultation & Cost Estimation',
                  'Conseil & Estimation pour Joaillerie Sur-Mesure'
                )}
              </h3>
              <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
                {t(
                  'با ارائه مشاوره تخصصی در زمینه طراحی و ساخت جواهرات سفارشی، شما را در انتخاب سبک، نوع فلز، گوهرهای طبیعی مورد نظر و جزئیات ساخت همراهی می‌کنیم. هزینه ساخت بر اساس طرح نهایی، مشخصات مواد اولیه، وزن فلز و پیچیدگی اجرای کار برآورد می‌شود. هدف ما ارائه راهکاری متناسب با سلیقه، انتظارات و بودجه شما، با حفظ کیفیت و ظرافت در ساخت است.',
                  'We guide you in selecting the style, precious metal, natural gemstones, and craftsmanship details for your bespoke jewelry. Production costs are estimated based on the final design, materials, metal weight, and complexity to match your taste and budget with fine craftsmanship.',
                  'Nous vous accompagnons dans le choix du style, du métal précieux, des gemmes naturelles et des finitions pour votre pièce sur-mesure. Le devis est établi selon le dessin final, les matériaux, le poids du métal et la complexité de fabrication.'
                )}
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'services' })}
              className="text-xs font-semibold text-[#DDB47B] hover:text-[#E7C695] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>
                {t(
                  'خدمات گزارش‌ها و کارشناسی گوهرشناسی',
                  'Gemological Reports & Expertise',
                  'Rapports & Expertise Gemmologique'
                )}
              </span>
              <ArrowLeft className={`w-3.5 h-3.5 ${isLtr ? 'rotate-180' : ''}`} />
            </button>
            <span className="text-[11px] font-mono tracking-[0.18em] text-white/40">
              GIA · IGI · GRS · HRD · AGSI
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};
