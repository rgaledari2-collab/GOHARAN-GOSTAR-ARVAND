import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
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
import type { SiteConfig, SiteLanguage } from '../config/siteConfig';
import type { TradeHouseRoute } from './TradeHouseHeader';
import { ResilientImage } from './ResilientImage';
import { GpaLogoMotion } from './GpaLogoMotion';
import { VaultEmptyState } from './VaultEmptyState';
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
      label: t('گوهرهای تراش‌خورده', 'Faceted Gems', 'Gemmes facettées'),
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
      {/* بخش ۱: هیروی آرام و تحریریه با جست‌وجوی واقعی و لوگو-موشن        */}
      {/* ================================================================ */}
      <section
        aria-label={t(
          'معرفی مجموعه گوهران پارس اروند',
          'GPA Universe Hero',
          'Présentation GPA Universe'
        )}
        className="relative overflow-hidden bg-[#08111C] text-white"
      >
        {/* لایه تصاویر پس‌زمینه با گذار آرام Cross-Dissolve */}
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
          {heroSlides.map((slide, idx) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                idx === heroSlideIndex ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <ResilientImage
                src={slide.bgImage}
                alt={slide.bgAlt}
                className="w-full h-full object-cover object-center scale-[1.03]"
              />
            </div>
          ))}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(105deg, rgba(8,17,28,0.92) 0%, rgba(8,17,28,0.78) 54%, rgba(8,17,28,0.88) 100%)',
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-32"
            style={{
              background: 'linear-gradient(to top, #08111C 0%, rgba(8,17,28,0) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-12 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* ستون اصلی تیتر و جست‌وجوی هوشمند */}
            <div className="lg:col-span-7 space-y-6">
              {/* نام مجموعه با گذار بدون پرش چیدمان (Zero-CLS) */}
              <div className="min-h-[24px] flex items-center">
                {heroAssetsReady ? (
                  <p className="text-[11px] sm:text-xs font-medium tracking-[0.2em] uppercase text-[#DDB47B]">
                    {siteConfig.identity.brandName} · {activeSlide.kicker}
                  </p>
                ) : (
                  <span className="inline-block h-3.5 w-56 rounded bg-white/10 animate-pulse" />
                )}
              </div>

              <h1
                className="font-heading-doran text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-white leading-[1.3] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                <span>{activeSlide.titleWhite} </span>
                <span className="text-[#DDB47B]">{activeSlide.titleGold}</span>
              </h1>

              <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-2xl">
                {activeSlide.description}
              </p>

              {/* نوار جست‌وجوی واقعی کاتالوگ گوهرسنگ‌ها */}
              <form onSubmit={onSearchSubmit} className="pt-1 max-w-2xl" role="search">
                <div
                  className={`flex items-center rounded-xl bg-white/[0.06] backdrop-blur-md border transition-colors duration-200 ${
                    isHeroSearchFocused
                      ? 'border-[#DDB47B]/75 bg-white/[0.09]'
                      : 'border-white/15 hover:border-white/25'
                  }`}
                >
                  <Search className="w-4 h-4 text-[#DDB47B] shrink-0 mx-4" />
                  <input
                    type="text"
                    value={homeStripQuery}
                    onFocus={() => onHeroSearchFocusChange(true)}
                    onBlur={() => onHeroSearchFocusChange(false)}
                    onChange={(e) => onChangeHomeStripQuery(e.target.value)}
                    placeholder={siteConfig.hero.searchPlaceholder}
                    className="w-full py-3.5 bg-transparent text-sm text-white placeholder:text-white/45 focus:outline-none"
                  />
                  {homeStripQuery && (
                    <button
                      type="button"
                      onClick={() => onChangeHomeStripQuery('')}
                      aria-label={t('پاک کردن جست‌وجو', 'Clear search', 'Effacer la recherche')}
                      className="p-2 text-white/45 hover:text-white transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="shrink-0 m-1.5 px-5 py-2.5 rounded-lg bg-[#DDB47B] hover:bg-[#E7C695] text-[#08111C] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    {siteConfig.hero.searchButtonLabel}
                  </button>
                </div>

                {/* جست‌وجوهای سریع متنی و بی‌شلوغی */}
                {trendingSearches.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-white/60">
                    <span className="text-white/40">{siteConfig.hero.popularSearchesLabel}</span>
                    {trendingSearches.slice(0, 4).map((keyword) => (
                      <button
                        key={keyword}
                        type="button"
                        onClick={() => onTrendingClick(keyword)}
                        className="text-white/75 hover:text-[#DDB47B] transition-colors underline-offset-4 hover:underline"
                      >
                        {keyword}
                      </button>
                    ))}
                  </div>
                )}
              </form>

              {/* دو اقدام کلیدی شفاف و تک‌خطی */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'products' })}
                  className="btn-gold-gradient px-6 py-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <span>
                    {t(
                      'مشاهده کاتالوگ گوهرسنگ‌ها',
                      'Explore Vault Collection',
                      'Explorer le catalogue du coffre'
                    )}
                  </span>
                  <ArrowLeft className={`w-4 h-4 ${isLtr ? 'rotate-180' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'services' })}
                  className="px-5 py-3 rounded-lg border border-white/20 hover:border-[#DDB47B]/60 text-white/90 hover:text-white text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <ShieldCheck className="w-4 h-4 text-[#DDB47B]" />
                  <span>
                    {t(
                      'خدمات گوهرشناسی و کارشناسی',
                      'Gemological Services',
                      'Services Gemmologiques'
                    )}
                  </span>
                </button>
              </div>
            </div>

            {/* ستون دوم: نشان برنجی تعاملی برند GPA */}
            <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
              <div className="w-full max-w-[320px] sm:max-w-[350px] flex flex-col items-center">
                <GpaLogoMotion
                  language={language}
                  variant="hero-dark"
                  isReady={heroAssetsReady}
                />
                <p className="mt-4 text-[11px] tracking-[0.2em] uppercase text-white/45 text-center">
                  {t(
                    'اصالت تضمین‌شده · GIA · IGI · GRS · GPA LAB',
                    'Certified Gemology · GIA · IGI · GRS · GPA LAB',
                    'Gemmologie Certifiée · GIA · IGI · GRS · GPA LAB'
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* نوار مینیمال انتخاب اسلاید در پایین هیرو */}
          <div className="mt-12 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {heroSlides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => onSelectHeroSlide(idx)}
                  aria-label={slide.kicker}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    idx === heroSlideIndex
                      ? 'w-10 bg-[#DDB47B]'
                      : 'w-4 bg-white/25 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-white/50">{activeSlide.kicker}</p>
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#B08246] mb-1.5">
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

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          {/* هدر ویترین + تب‌های فیلتر خطی */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-5 border-b border-[#E9E6E0] mb-10">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#B08246] mb-1.5">
                {t('ویترین منتخب خزانه', 'Live Vault Showcase', 'Sélection du Coffre')}
              </p>
              <h2
                id="home-showcase-heading"
                className="font-heading-doran text-2xl sm:text-[28px] font-extrabold text-[#0E1724]"
              >
                {t(
                  'آثار منتخب آماده بررسی و استعلام',
                  'Available Specimens & Fine Pieces',
                  'Pièces d’Exception Disponibles'
                )}
              </h2>
            </div>

            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4">
              <div
                role="tablist"
                aria-label={t(
                  'فیلتر ویترین بر اساس گروه',
                  'Filter showcase by category',
                  'Filtrer par catégorie'
                )}
                className="flex items-center gap-5 overflow-x-auto pb-1 -mb-1"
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
                    <article
                      key={product.id}
                      className="group bg-white rounded-2xl border border-[#E9E6E0]/90 hover:border-[#CFA368]/60 overflow-hidden transition-all duration-300 hover:shadow-[0_18px_40px_-22px_rgba(14,23,36,0.16)] p-3.5 sm:p-4 flex flex-col sm:flex-row gap-5 items-stretch"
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
                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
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

                        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate({ page: 'product-detail', slug: product.slug })
                            }
                            className="text-xs sm:text-sm font-bold text-[#0E1724] hover:text-[#B08246] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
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
                              className={`px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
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
                              className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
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
                    </article>
                  );
                }

                if (catalogLayoutMode === 'compact') {
                  return (
                    <article
                      key={product.id}
                      className="group bg-white rounded-xl border border-[#E9E6E0]/90 hover:border-[#CFA368]/60 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(14,23,36,0.15)]"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
                          className="block w-full p-2 pb-0 text-start cursor-pointer"
                        >
                          <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#F5F2EB]">
                            <ResilientImage
                              src={coverImage}
                              alt={product.name}
                              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                            />
                          </div>
                        </button>

                        <div className="px-3.5 pt-3 pb-2.5">
                          <div className="flex items-center justify-between gap-2 text-[10px] mb-1.5">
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
                            <h3 className="font-heading-doran text-xs sm:text-[13px] font-bold text-[#0E1724] group-hover:text-[#B08246] transition-colors leading-snug line-clamp-2 mb-1.5">
                              {product.name}
                            </h3>
                          </button>

                          <p className="text-[11px] text-[#7C8594] truncate">
                            {firstAttrEntry ? firstAttrEntry[1] : product.originInfo}
                          </p>
                        </div>
                      </div>

                      <div className="px-3.5 pt-1 pb-3 flex items-center justify-between gap-1.5">
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
                          className="text-[11px] font-bold text-[#0E1724] hover:text-[#B08246] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>{t('جزئیات', 'Dossier', 'Dossier')}</span>
                          <ArrowLeft
                            className={`w-3 h-3 text-[#B08246] ${isLtr ? 'rotate-180' : ''}`}
                          />
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onToggleCompareItem(product.id)}
                            title={t('افزودن به جدول مقایسه', 'Compare', 'Comparer')}
                            aria-label={t('مقایسه این اثر', 'Compare specimen', 'Comparer cette pièce')}
                            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                              isCompared
                                ? 'bg-[#08111C] text-[#DDB47B]'
                                : 'bg-[#F6F4EF] text-[#4E5969] hover:bg-[#EFEAE0]'
                            }`}
                          >
                            <Scale className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleInquiryItem(product)}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                              isInInquiry
                                ? 'bg-[#08111C] text-[#DDB47B]'
                                : 'bg-[#F6F4EF] text-[#0E1724] hover:bg-[#EFEAE0]'
                            }`}
                          >
                            {isInInquiry ? (
                              <Check className="w-3 h-3" />
                            ) : (
                              <Plus className="w-3 h-3 text-[#B08246]" />
                            )}
                            <span>
                              {isInInquiry
                                ? t('ثبت‌شده', 'Added', 'Ajouté')
                                : t('استعلام', 'Inquire', 'Devis')}
                            </span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                }

                return (
                  <article
                    key={product.id}
                    className="group bg-white rounded-2xl border border-[#E9E6E0]/90 hover:border-[#CFA368]/60 overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_rgba(14,23,36,0.16)]"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
                      className="block w-full p-3 pb-0 text-start cursor-pointer"
                    >
                      <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#F5F2EB]">
                        <ResilientImage
                          src={coverImage}
                          alt={product.name}
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                      </div>
                    </button>

                    <div className="px-5 pt-5 pb-5 flex-1 flex flex-col">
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
                        <h3 className="font-heading-doran text-base font-bold text-[#0E1724] group-hover:text-[#B08246] transition-colors leading-snug mb-2">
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

                      <div className="mt-5 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
                          className="text-xs font-bold text-[#0E1724] hover:text-[#B08246] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <span>{t('مشاهده پرونده اثر', 'View Dossier', 'Voir le dossier')}</span>
                          <ArrowLeft
                            className={`w-3.5 h-3.5 text-[#B08246] ${isLtr ? 'rotate-180' : ''}`}
                          />
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onToggleCompareItem(product.id)}
                            title={t('افزودن به جدول مقایسه', 'Compare', 'Comparer')}
                            aria-label={t('مقایسه این اثر', 'Compare specimen', 'Comparer cette pièce')}
                            className={`p-2 rounded-lg text-xs transition-colors cursor-pointer ${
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
                            className={`px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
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
                  </article>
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
                  'شناسنامه معتبر و آزمایشگاه گوهرشناسی',
                  'Independent Laboratory Certification',
                  'Certifications de Laboratoires Indépendants'
                )}
              </h3>
              <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
                {t(
                  'ارزیابی دقیق اصالت، تشخیص بهسازی و صدور یا تطبیق گزارش‌های بین‌المللی GIA، IGI، GRS و آزمایشگاه GPA.',
                  'Every natural gemstone is documented with verifiable grading, origin testing, and treatment disclosure.',
                  'Chaque gemme naturelle est documentée avec expertise vérifiable, détermination d’origine et transparence sur les traitements.'
                )}
              </p>
            </div>

            <div className="space-y-2 md:border-s md:border-white/10 md:ps-8">
              <h3 className="font-heading-doran text-base font-bold text-white">
                {t(
                  'تأمین مستقیم از خزانه با شفافیت خاستگاه',
                  'Direct Mine-to-Vault Sourcing',
                  'Approvisionnement Direct Mine-au-Coffre'
                )}
              </h3>
              <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
                {t(
                  'عرضه مستقیم سنگ‌های تراش‌خورده، کابوشن، راف و کلکسیون‌های ایرانی برای جواهرسازان و کلکسیونرها بدون واسطه.',
                  'Direct access to faceted gems, cabochons, natural rough, and fine Persian collections for jewelers and collectors.',
                  'Accès direct aux gemmes facettées, cabochons, bruts naturels et collections persanes pour joailliers et collectionneurs.'
                )}
              </p>
            </div>

            <div className="space-y-2 md:border-s md:border-white/10 md:ps-8">
              <h3 className="font-heading-doran text-base font-bold text-white">
                {t(
                  'مقایسه فنی آثار و مشاوره اختصاصی',
                  'Side-by-Side Comparison & Private Desk',
                  'Comparaison Technique & Bureau Privé'
                )}
              </h3>
              <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
                {t(
                  'امکان مقایسه هم‌زمان تا ۴ اثر در کنار هم و ثبت یکجای استعلام موجودی و قیمت برای کارگاه‌ها و خریداران.',
                  'Compare up to 4 stones side by side and submit a single consolidated inquiry directly to our desk.',
                  'Comparez jusqu’à 4 pierres côte à côte et soumettez une demande consolidée directement à notre bureau.'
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
                  'خدمات آزمایشگاه و کارشناسی',
                  'Gemological Lab Services',
                  'Services de laboratoire gemmologique'
                )}
              </span>
              <ArrowLeft className={`w-3.5 h-3.5 ${isLtr ? 'rotate-180' : ''}`} />
            </button>
            <span className="text-[11px] font-mono tracking-[0.18em] text-white/40">
              GIA · IGI · GRS · GPA LAB
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};
