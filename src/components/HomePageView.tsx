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
  ProductDocumentItem,
  ProductItem,
} from '../data/tradeHouseData';
import type { SiteConfig, SiteLanguage } from '../config/siteConfig';
import type { TradeHouseRoute } from './TradeHouseHeader';
import { ResilientImage } from './ResilientImage';
import { GpaLogoMotion } from './GpaLogoMotion';
import { VaultEmptyState } from './VaultEmptyState';
import { VaultAuthenticityPlate } from './VaultAuthenticityPlate';
import {
  CatalogLayoutToggle,
  getCatalogGridClasses,
  useCatalogLayoutMode,
} from './CatalogLayoutToggle';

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
  documents: ProductDocumentItem[];
  homeCollectionFilter: HomeCollectionFilter;
  onChangeHomeCollectionFilter: (filter: HomeCollectionFilter) => void;
  certInput: string;
  onChangeCertInput: (value: string) => void;
  certQueriedCode: string | null;
  onVerifyCertCode: (code: string | null) => void;
  compareProductIds: string[];
  inquiryProductIds: string[];
  onNavigate: (route: TradeHouseRoute) => void;
  onToggleCompareItem: (productId: string) => void;
  onToggleInquiryItem: (product: ProductItem) => void;
  onOpenCompareModal: () => void;
  onOpenInquiryDrawer: () => void;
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
  documents,
  homeCollectionFilter,
  onChangeHomeCollectionFilter,
  certInput,
  onChangeCertInput,
  certQueriedCode,
  onVerifyCertCode,
  compareProductIds,
  inquiryProductIds,
  onNavigate,
  onToggleCompareItem,
  onToggleInquiryItem,
  onOpenCompareModal,
  onOpenInquiryDrawer,
}) => {
  const isLtr = language === 'en';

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

  // استعلام سریع کد اثر یا گزارش گوهرشناسی از خزانه (بخش ۴)
  const verifiedCertResult = useMemo(() => {
    if (!certQueriedCode) return null;
    const q = certQueriedCode.trim().toLowerCase();
    if (!q) return null;

    const matchedProduct = products.find(
      (p) =>
        p.productCode.toLowerCase() === q ||
        p.productCode.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q)
    );

    if (!matchedProduct) {
      return { found: false as const, code: certQueriedCode.trim() };
    }

    const matchedDocs = documents.filter((doc) => doc.productId === matchedProduct.id);
    const matchedCategory = categories.find((c) => c.id === matchedProduct.primaryCategoryId);

    return {
      found: true as const,
      code: matchedProduct.productCode,
      product: matchedProduct,
      categoryName: matchedCategory?.name || '',
      primaryDoc: matchedDocs[0] || null,
    };
  }, [certQueriedCode, products, documents, categories]);

  const handleCertVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = certInput.trim();
    if (!cleaned) return;
    onVerifyCertCode(cleaned);
  };

  const handleSampleCertVerify = (code: string) => {
    onChangeCertInput(code);
    onVerifyCertCode(code);
  };

  const filterTabs: { id: HomeCollectionFilter; label: string }[] = [
    {
      id: 'all',
      label: isLtr ? 'All Pieces' : 'همه آثار',
    },
    {
      id: 'faceted',
      label: isLtr ? 'Faceted Gems' : 'گوهرهای تراش‌خورده',
    },
    {
      id: 'cabochon-rough',
      label: isLtr ? 'Cabochon & Rough' : 'کابوشن و راف',
    },
    {
      id: 'jewelry',
      label: isLtr ? 'Fine Jewelry' : 'جواهرات فاخر',
    },
    {
      id: 'collections',
      label: isLtr ? 'Pearls & Collections' : 'مروارید و کلکسیون‌ها',
    },
  ];

  const sampleVaultCodes = ['GPA-GEM-001', 'GPA-CAB-002', 'GPA-JWL-003', 'GPA-COL-007'];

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
        aria-label={isLtr ? 'GPA Universe Hero' : 'معرفی مجموعه گوهران پارس اروند'}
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
                className="text-3xl sm:text-4xl lg:text-[44px] font-bold text-white leading-[1.3] tracking-tight"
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
                      aria-label={isLtr ? 'Clear search' : 'پاک کردن جست‌وجو'}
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

                {/* جست‌وجوهای سریع متنی و بی‌شلوغی (بدون حباب و پیل) */}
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
                    {isLtr ? 'Explore Vault Collection' : 'مشاهده کاتالوگ گوهرسنگ‌ها'}
                  </span>
                  <ArrowLeft className={`w-4 h-4 ${isLtr ? 'rotate-180' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('vault-verify');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="px-5 py-3 rounded-lg border border-white/20 hover:border-[#DDB47B]/60 text-white/90 hover:text-white text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <ShieldCheck className="w-4 h-4 text-[#DDB47B]" />
                  <span>
                    {isLtr ? 'Verify Vault Code' : 'استعلام اصالت و کد اثر'}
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
                  {isLtr
                    ? 'Certified Gemology · GIA · IGI · GRS · GPA LAB'
                    : 'اصالت تضمین‌شده · GIA · IGI · GRS · GPA LAB'}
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
                {isLtr ? 'Core Divisions' : 'بخش‌های اصلی مجموعه'}
              </p>
              <h2
                id="home-divisions-heading"
                className="text-xl sm:text-2xl font-bold text-[#0E1724]"
              >
                {isLtr
                  ? 'Gemstones, Jewelry & Curated Collections'
                  : 'دسته‌بندی گوهرسنگ‌ها، جواهرات و کلکسیون‌ها'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'products' })}
              className="text-xs sm:text-sm font-semibold text-[#0E1724] hover:text-[#B08246] inline-flex items-center gap-1.5 transition-colors"
            >
              <span>{isLtr ? 'Full Catalog' : 'مشاهده کل کاتالوگ'}</span>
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
                  className="group text-start bg-white rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(14,23,36,0.16)] flex flex-col p-2"
                >
                  <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#F5F2EB]">
                    <ResilientImage
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="px-2 pt-3 pb-1.5 flex-1 flex flex-col justify-between gap-1">
                    <h3 className="text-xs sm:text-[13px] font-bold text-[#0E1724] group-hover:text-[#B08246] transition-colors leading-snug">
                      {cat.name}
                    </h3>
                    <span className="text-[11px] text-[#7C8594]">
                      {countInCat > 0
                        ? isLtr
                          ? `${countInCat} specimens`
                          : `${countInCat} اثر ثبت‌شده`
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
          {/* هدر ویترین + تب‌های فیلتر خطی (بدون پیل و شلوغی) */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-5 border-b border-[#E9E6E0] mb-10">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#B08246] mb-1.5">
                {isLtr ? 'Live Vault Showcase' : 'ویترین منتخب خزانه'}
              </p>
              <h2
                id="home-showcase-heading"
                className="text-2xl sm:text-[28px] font-bold text-[#0E1724]"
              >
                {isLtr
                  ? 'Available Specimens & Fine Pieces'
                  : 'آثار منتخب آماده بررسی و استعلام'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4">
              <div
                role="tablist"
                aria-label={isLtr ? 'Filter showcase by category' : 'فیلتر ویترین بر اساس گروه'}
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
                      className={`pb-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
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

          {/* گرید یکدست ۳ ستونه از کارت‌های سفید خلوت با فضای تنفس و تاکید بر تصویر */}
          {filteredHomeProducts.length === 0 ? (
            <VaultEmptyState
              variant="catalog"
              eyebrow={isLtr ? 'Vault Showcase' : 'ویترین خزانه'}
              title={
                isLtr
                  ? 'No pieces currently match this showcase filter'
                  : 'اثری در این فیلتر ویترین موجود نیست'
              }
              description={
                isLtr
                  ? 'Switch back to all vault pieces or browse the complete catalog.'
                  : 'برای مشاهده همه گوهرسنگ‌ها و جواهرات، فیلتر را روی همه آثار قرار دهید یا وارد کاتالوگ کامل شوید.'
              }
              actions={[
                ...(homeCollectionFilter !== 'all'
                  ? [
                      {
                        label: isLtr ? 'Show All Pieces' : 'نمایش همه آثار',
                        onClick: () => onChangeHomeCollectionFilter('all'),
                        variant: 'secondary' as const,
                        icon: 'reset' as const,
                      },
                    ]
                  : []),
                {
                  label: isLtr ? 'Browse Catalog' : 'ورود به کاتالوگ کامل',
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
                      className="group bg-white rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_18px_40px_-22px_rgba(14,23,36,0.16)] p-3.5 sm:p-4 flex flex-col sm:flex-row gap-5 items-stretch"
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
                            <h3 className="text-base sm:text-lg font-bold text-[#0E1724] group-hover:text-[#B08246] transition-colors leading-snug mb-2">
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
                                {isLtr ? 'Origin' : 'خاستگاه'}
                              </dt>
                              <dd className="text-[#0E1724] font-medium truncate">
                                {product.originInfo}
                              </dd>
                            </div>
                            {firstAttrEntry && (
                              <div>
                                <dt className="text-[11px] text-[#7C8594] mb-0.5">
                                  {firstAttrDef?.name ||
                                    (isLtr ? 'Specification' : 'مشخصه فنی')}
                                </dt>
                                <dd className="text-[#0E1724] font-medium truncate">
                                  {firstAttrEntry[1]}
                                </dd>
                              </div>
                            )}
                            {secondAttrEntry && (
                              <div>
                                <dt className="text-[11px] text-[#7C8594] mb-0.5">
                                  {secondAttrDef?.name || (isLtr ? 'Detail' : 'جزئیات')}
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
                              {isLtr ? 'Inspect Full Dossier' : 'مشاهده پرونده کامل اثر'}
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
                                  ? isLtr
                                    ? 'Comparing'
                                    : 'در مقایسه'
                                  : isLtr
                                  ? 'Compare'
                                  : 'مقایسه'}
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
                                    {isLtr ? 'Shortlisted' : 'در فهرست استعلام'}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>
                                    {isLtr ? 'Add to Inquiry' : 'افزودن به استعلام'}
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
                      className="group bg-white rounded-xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(14,23,36,0.15)]"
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
                            <h3 className="text-xs sm:text-[13px] font-bold text-[#0E1724] group-hover:text-[#B08246] transition-colors leading-snug line-clamp-2 mb-1.5">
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
                          <span>{isLtr ? 'Dossier' : 'جزئیات'}</span>
                          <ArrowLeft
                            className={`w-3 h-3 text-[#B08246] ${isLtr ? 'rotate-180' : ''}`}
                          />
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onToggleCompareItem(product.id)}
                            title={isLtr ? 'Compare' : 'افزودن به جدول مقایسه'}
                            aria-label={isLtr ? 'Compare specimen' : 'مقایسه این اثر'}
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
                                ? isLtr
                                  ? 'Added'
                                  : 'ثبت‌شده'
                                : isLtr
                                ? 'Inquire'
                                : 'استعلام'}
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
                    className="group bg-white rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_rgba(14,23,36,0.16)]"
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
                      {/* متادیتای ساده و خوانا بدون خطوط اضافی */}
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
                        <h3 className="text-base font-bold text-[#0E1724] group-hover:text-[#B08246] transition-colors leading-snug mb-2">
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

                      {/* ۲ ردیف مشخصه کاربردی با فضای سفید بدون خطوط جداکننده */}
                      <dl className="mt-auto space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-3">
                          <dt className="text-[#7C8594] shrink-0">
                            {isLtr ? 'Origin' : 'خاستگاه'}
                          </dt>
                          <dd className="text-[#0E1724] font-medium truncate text-end">
                            {product.originInfo}
                          </dd>
                        </div>
                        {firstAttrEntry && (
                          <div className="flex items-center justify-between gap-3">
                            <dt className="text-[#7C8594] shrink-0">
                              {firstAttrDef?.name ||
                                (isLtr ? 'Specification' : 'مشخصه فنی')}
                            </dt>
                            <dd className="text-[#0E1724] font-medium truncate text-end">
                              {firstAttrEntry[1]}
                            </dd>
                          </div>
                        )}
                      </dl>

                      {/* نوار ابزار مینیمال پایین کارت */}
                      <div className="mt-5 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
                          className="text-xs font-bold text-[#0E1724] hover:text-[#B08246] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <span>{isLtr ? 'View Dossier' : 'مشاهده پرونده اثر'}</span>
                          <ArrowLeft
                            className={`w-3.5 h-3.5 text-[#B08246] ${isLtr ? 'rotate-180' : ''}`}
                          />
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onToggleCompareItem(product.id)}
                            title={isLtr ? 'Compare' : 'افزودن به جدول مقایسه'}
                            aria-label={isLtr ? 'Compare specimen' : 'مقایسه این اثر'}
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
                                <span>{isLtr ? 'Shortlisted' : 'در فهرست'}</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5 text-[#B08246]" />
                                <span>{isLtr ? 'Inquire' : 'استعلام'}</span>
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
              className="px-6 py-3 rounded-lg bg-[#08111C] hover:bg-[#132236] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>{isLtr ? 'Browse Complete Catalog' : 'مشاهده همه آثار کاتالوگ'}</span>
              <ArrowLeft className={`w-4 h-4 ${isLtr ? 'rotate-180' : ''}`} />
            </button>

            {compareProductIds.length > 0 && (
              <button
                type="button"
                onClick={onOpenCompareModal}
                className="px-5 py-3 rounded-lg border border-[#B08246] text-[#0E1724] hover:bg-[#B08246]/10 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <Scale className="w-4 h-4 text-[#B08246]" />
                <span>
                  {isLtr
                    ? `Compare Selected (${compareProductIds.length})`
                    : `مقایسه فنی آثار انتخاب‌شده (${compareProductIds.length})`}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* بخش ۴: ابزار کاربردی استعلام اصالت کد اثر + استاندارد آزمایشگاه   */}
      {/* ================================================================ */}
      <section
        id="vault-verify"
        aria-labelledby="vault-verify-heading"
        className="bg-[#08111C] text-white border-t border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            {/* ستون اول (۷ ستون): فرم زنده استعلام کد اثر و شناسنامه */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#DDB47B] mb-2">
                  {isLtr ? 'Instant Vault & Lab Lookup' : 'ابزار کاربردی بررسی اصالت'}
                </p>
                <h2
                  id="vault-verify-heading"
                  className="text-2xl sm:text-3xl font-bold text-white leading-snug"
                >
                  {isLtr
                    ? 'Verify a Vault Code or Gemological Report'
                    : 'استعلام فوری کد اثر و شناسنامه گوهرشناسی'}
                </h2>
                <p className="mt-2.5 text-sm text-white/70 leading-relaxed max-w-xl">
                  {isLtr
                    ? 'Enter any GPA vault code to immediately verify stone provenance, linked laboratory report, and open its full technical dossier.'
                    : 'کد اختصاصی اثر (مانند GPA-GEM-001) را وارد کنید تا اصالت، خاستگاه و گزارش آزمایشگاهی متصل به آن را به‌صورت آنی بررسی کنید.'}
                </p>
              </div>

              <form onSubmit={handleCertVerifySubmit} className="max-w-xl">
                <div className="flex items-center rounded-xl bg-white/[0.06] border border-white/15 focus-within:border-[#DDB47B]/75 transition-colors">
                  <ShieldCheck className="w-4 h-4 text-[#DDB47B] shrink-0 mx-4" />
                  <input
                    type="text"
                    value={certInput}
                    onChange={(e) => onChangeCertInput(e.target.value)}
                    dir="ltr"
                    placeholder="GPA-GEM-001"
                    className="w-full py-3.5 bg-transparent text-sm text-white font-mono placeholder:text-white/35 focus:outline-none text-start"
                  />
                  {certInput && (
                    <button
                      type="button"
                      onClick={() => {
                        onChangeCertInput('');
                        onVerifyCertCode(null);
                      }}
                      aria-label={isLtr ? 'Clear code' : 'پاک کردن کد'}
                      className="p-2 text-white/45 hover:text-white transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="shrink-0 m-1.5 px-5 py-2.5 rounded-lg bg-[#DDB47B] hover:bg-[#E7C695] text-[#08111C] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    {isLtr ? 'Verify' : 'بررسی اصالت'}
                  </button>
                </div>

                {/* کدهای نمونه برای آزمایش یک‌کلیک */}
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-white/55">
                  <span>{isLtr ? 'Try code:' : 'نمونه کدهای فعال:'}</span>
                  {sampleVaultCodes.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => handleSampleCertVerify(code)}
                      className="font-mono text-[#DDB47B]/90 hover:text-[#DDB47B] underline-offset-4 hover:underline transition-colors"
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </form>

              {/* نتیجه آنی بررسی اصالت با انیمیشن نرم پلاک هولوگرام و مهر برنجی */}
              {verifiedCertResult && (
                <div
                  key={`${verifiedCertResult.found ? 'ok' : 'miss'}-${verifiedCertResult.code}`}
                  className="gpa-cert-card-reveal max-w-xl rounded-xl border border-[#DDB47B]/35 bg-white/[0.04] p-5"
                >
                  {verifiedCertResult.found ? (
                    <div className="space-y-4">
                      <VaultAuthenticityPlate
                        code={verifiedCertResult.code}
                        language={language}
                        certificateLabel={
                          verifiedCertResult.primaryDoc
                            ? `${verifiedCertResult.primaryDoc.version} · ${verifiedCertResult.primaryDoc.documentType}`
                            : undefined
                        }
                      />

                      <div>
                        <p className="text-[11px] font-semibold text-[#DDB47B] mb-1">
                          {isLtr
                            ? 'Verified GPA Vault Record'
                            : 'تأییدشده در ثبت رسمی خزانه گوهران پارس اروند'}
                        </p>
                        <h3 className="text-base font-bold text-white">
                          {verifiedCertResult.product.name}
                        </h3>
                      </div>

                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-white/10 text-xs">
                        <div>
                          <dt className="text-white/45 mb-0.5">
                            {isLtr ? 'Division' : 'گروه تخصصی'}
                          </dt>
                          <dd className="text-white/90 font-medium">
                            {verifiedCertResult.categoryName}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-white/45 mb-0.5">
                            {isLtr ? 'Provenance' : 'خاستگاه ثبت‌شده'}
                          </dt>
                          <dd className="text-white/90 font-medium">
                            {verifiedCertResult.product.originInfo}
                          </dd>
                        </div>
                        {verifiedCertResult.primaryDoc && (
                          <div className="sm:col-span-2">
                            <dt className="text-white/45 mb-0.5">
                              {isLtr ? 'Attached Laboratory Report' : 'گزارش و مستند متصل'}
                            </dt>
                            <dd className="text-white/90 font-medium">
                              {verifiedCertResult.primaryDoc.title} (
                              {verifiedCertResult.primaryDoc.version})
                            </dd>
                          </div>
                        )}
                      </dl>

                      <div className="pt-2 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate({
                              page: 'product-detail',
                              slug: verifiedCertResult.product.slug,
                            })
                          }
                          className="px-4 py-2 rounded-lg bg-[#DDB47B] hover:bg-[#E7C695] text-[#08111C] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                        >
                          <span>
                            {isLtr ? 'Open Full Dossier' : 'مشاهده پرونده کامل اثر'}
                          </span>
                          <ArrowLeft className={`w-3.5 h-3.5 ${isLtr ? 'rotate-180' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!inquiryProductIds.includes(verifiedCertResult.product.id)) {
                              onToggleInquiryItem(verifiedCertResult.product);
                            }
                            onOpenInquiryDrawer();
                          }}
                          className="px-4 py-2 rounded-lg border border-white/20 hover:border-[#DDB47B]/60 text-white text-xs font-medium transition-colors"
                        >
                          {isLtr ? 'Request Availability' : 'درخواست استعلام این اثر'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-white">
                        {isLtr
                          ? `Code "${verifiedCertResult.code}" was not found in the public vault index.`
                          : `کد «${verifiedCertResult.code}» در فهرست آنلاین یافت نشد.`}
                      </p>
                      <p className="text-xs text-white/65 leading-relaxed">
                        {isLtr
                          ? 'For external GIA, IGI, or GRS report numbers or private archive stones, our gemologists can verify it directly.'
                          : 'اگر شماره گزارش شما مربوط به گواهینامه خارجی (GIA / IGI / GRS) یا آرشیو خصوصی است، می‌توانید آن را برای بررسی مستقیم آزمایشگاه ارسال کنید.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigate({ page: 'inquiry', initialType: 'technical' })}
                        className="text-xs font-semibold text-[#DDB47B] hover:underline inline-flex items-center gap-1.5"
                      >
                        <span>
                          {isLtr
                            ? 'Submit to GPA Gemological Lab'
                            : 'ارسال شماره گزارش به آزمایشگاه گوهرشناسی'}
                        </span>
                        <ArrowLeft className={`w-3.5 h-3.5 ${isLtr ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ستون دوم (۵ ستون): ۳ رکن شفاف خدمات آزمایشگاهی و تأمین مستقیم */}
            <div className="lg:col-span-5 lg:border-s lg:border-white/10 lg:ps-10">
              <div className="divide-y divide-white/10">
                <div className="pb-5">
                  <h3 className="text-sm font-bold text-white mb-1.5">
                    {isLtr
                      ? 'Independent Laboratory Certification'
                      : 'شناسنامه معتبر و آزمایشگاه گوهرشناسی'}
                  </h3>
                  <p className="text-xs text-white/65 leading-relaxed">
                    {isLtr
                      ? 'Every natural gemstone is documented with verifiable grading, origin testing, and treatment disclosure.'
                      : 'ارزیابی دقیق اصالت، تشخیص بهسازی و صدور یا تطبیق گزارش‌های بین‌المللی GIA، IGI، GRS و آزمایشگاه GPA.'}
                  </p>
                </div>

                <div className="py-5">
                  <h3 className="text-sm font-bold text-white mb-1.5">
                    {isLtr
                      ? 'Direct Mine-to-Vault Sourcing'
                      : 'تأمین مستقیم از خزانه با شفافیت خاستگاه'}
                  </h3>
                  <p className="text-xs text-white/65 leading-relaxed">
                    {isLtr
                      ? 'Direct access to faceted gems, cabochons, natural rough, and fine Persian collections for jewelers and collectors.'
                      : 'عرضه مستقیم سنگ‌های تراش‌خورده، کابوشن، راف و کلکسیون‌های ایرانی برای جواهرسازان و کلکسیونرها بدون واسطه.'}
                  </p>
                </div>

                <div className="pt-5">
                  <h3 className="text-sm font-bold text-white mb-1.5">
                    {isLtr
                      ? 'Side-by-Side Comparison & Private Desk'
                      : 'مقایسه فنی آثار و مشاوره اختصاصی'}
                  </h3>
                  <p className="text-xs text-white/65 leading-relaxed">
                    {isLtr
                      ? 'Compare up to 4 stones side by side and submit a single consolidated inquiry directly to our desk.'
                      : 'امکان مقایسه هم‌زمان تا ۴ اثر در کنار هم و ثبت یکجای استعلام موجودی و قیمت برای کارگاه‌ها و خریداران.'}
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'services' })}
                  className="text-xs font-semibold text-[#DDB47B] hover:text-[#E7C695] inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>
                    {isLtr ? 'Gemological Lab Services' : 'خدمات آزمایشگاه و کارشناسی'}
                  </span>
                  <ArrowLeft className={`w-3.5 h-3.5 ${isLtr ? 'rotate-180' : ''}`} />
                </button>
                <span className="text-[11px] font-mono tracking-[0.18em] text-white/40">
                  GIA · IGI · GRS · GPA LAB
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
