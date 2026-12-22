import React, { useState, useMemo, useEffect, useCallback, useRef, Suspense, lazy } from 'react';
import {
  ATTRIBUTE_DEFINITIONS,
  CATEGORIES_DATA,
  BRANDS_DATA,
  SUPPLIERS_DATA,
  PRODUCTS_DATA,
  SUPPLY_OFFERS_DATA,
  PRODUCT_DOCUMENTS_DATA,
  INDUSTRIES_DATA,
  SERVICES_DATA,
  KNOWLEDGE_ARTICLES,
  IRAN_PROVINCE_HUBS,
  INITIAL_INQUIRIES_DATA,
  ProductItem,
  SupplyOfferItem,
  InquiryLineItem,
  InquirySubmissionRecord,
  InquiryWorkflowStatus,
} from './data/tradeHouseData';
import { TradeHouseHeader, TradeHouseRoute, GpaHeaderEmblem } from './components/TradeHouseHeader';
import {
  SiteConfig,
  SiteLanguage,
  DEFAULT_SITE_CONFIG,
  getInitialSiteConfig,
  getInitialWordPressPayload,
  fetchWordPressV2Catalog,
  mergeSiteConfig,
  syncSiteConfigWithCatalogData,
  getLocalizedSiteConfig,
  submitInquiryToWordPress,
} from './config/siteConfig';
import { preloadImageAsset } from './components/ResilientImage';
import { useTrendingSearches } from './hooks/useTrendingSearches';
import { HomePageView, HomeCollectionFilter } from './components/HomePageView';
import { VaultCatalogLoadingPlaceholder } from './components/VaultEmptyState';
import { localizeCatalogBundle, tr } from './utils/i18nCatalog';

// بارگذاری تنبل (True Code-Splitting) برای نماهای فرعی و مودال‌ها
const ProductDirectoryView = lazy(() =>
  import('./components/CatalogAndProductViews').then((m) => ({
    default: m.ProductDirectoryView,
  }))
);
const CategoryLandingView = lazy(() =>
  import('./components/CatalogAndProductViews').then((m) => ({
    default: m.CategoryLandingView,
  }))
);
const ProductDetailView = lazy(() =>
  import('./components/CatalogAndProductViews').then((m) => ({
    default: m.ProductDetailView,
  }))
);
const BrandsView = lazy(() =>
  import('./components/BrandsSuppliersIndustriesViews').then((m) => ({
    default: m.BrandsView,
  }))
);
const SuppliersView = lazy(() =>
  import('./components/BrandsSuppliersIndustriesViews').then((m) => ({
    default: m.SuppliersView,
  }))
);
const IndustriesView = lazy(() =>
  import('./components/BrandsSuppliersIndustriesViews').then((m) => ({
    default: m.IndustriesView,
  }))
);
const ServicesView = lazy(() =>
  import('./components/BrandsSuppliersIndustriesViews').then((m) => ({
    default: m.ServicesView,
  }))
);
const AboutAndCoverageView = lazy(() =>
  import('./components/BrandsSuppliersIndustriesViews').then((m) => ({
    default: m.AboutAndCoverageView,
  }))
);
const KnowledgeAndDownloadsView = lazy(() =>
  import('./components/BrandsSuppliersIndustriesViews').then((m) => ({
    default: m.KnowledgeAndDownloadsView,
  }))
);
const InquiryListView = lazy(() =>
  import('./components/InquiryAndAdminViews').then((m) => ({
    default: m.InquiryListView,
  }))
);
const ProductComparisonModal = lazy(() =>
  import('./components/InquiryAndAdminViews').then((m) => ({
    default: m.ProductComparisonModal,
  }))
);
const BusinessInquiryPageView = lazy(() =>
  import('./components/InquiryAndAdminViews').then((m) => ({
    default: m.BusinessInquiryPageView,
  }))
);
const AdminCMSWorkflowView = lazy(() =>
  import('./components/InquiryAndAdminViews').then((m) => ({
    default: m.AdminCMSWorkflowView,
  }))
);
const ContactUsPageView = lazy(() =>
  import('./components/ContactUsPageView').then((m) => ({
    default: m.ContactUsPageView,
  }))
);
import {
  LayoutDashboard,
  Phone,
  Mail,
  MapPin,
  ArrowUp,
  ClipboardList,
} from 'lucide-react';

export function App() {
  const [route, setRoute] = useState<TradeHouseRoute>({ page: 'home' });
  const [language, setLanguageState] = useState<SiteLanguage>(() => {
    let initialLang: SiteLanguage = 'fa';
    try {
      const savedLang = localStorage.getItem('gpa_site_lang_v1');
      if (savedLang === 'en' || savedLang === 'fa' || savedLang === 'fr') {
        initialLang = savedLang;
      }
    } catch {
      // ignore storage errors
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = initialLang;
      document.documentElement.dir = initialLang === 'fa' ? 'rtl' : 'ltr';
    }
    return initialLang;
  });

  const isLtr = language !== 'fa';

  const handleLanguageChange = useCallback((nextLang: SiteLanguage) => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = nextLang;
      document.documentElement.dir = nextLang === 'fa' ? 'rtl' : 'ltr';
    }
    try {
      localStorage.setItem('gpa_site_lang_v1', nextLang);
    } catch {
      // ignore storage errors
    }
    setLanguageState(nextLang);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('gpa_site_lang_v1', language);
    } catch {
      // ignore storage errors
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
      document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr';
    }
  }, [language]);

  // قانون ۱ و ۳: پل ارتباطی یکپارچه Headless-to-WordPress
  // واکشی زنده تمام محصولات و دسته‌بندی‌ها از اندپوینت `/wp-json/wp/v2/` (به همراه `/wp-json/tsi/v1/bootstrap`)
  const initialWp = useMemo(() => getInitialWordPressPayload(), []);
  const [rawSiteConfig, setRawSiteConfig] = useState<SiteConfig>(() => getInitialSiteConfig());
  const [categories, setCategories] = useState(initialWp?.categories || CATEGORIES_DATA);
  const [attributes, setAttributes] = useState(initialWp?.attributes || ATTRIBUTE_DEFINITIONS);
  const [brands, setBrands] = useState(initialWp?.brands || BRANDS_DATA);
  const [suppliers, setSuppliers] = useState(initialWp?.suppliers || SUPPLIERS_DATA);
  const [products, setProducts] = useState<ProductItem[]>(initialWp?.products || PRODUCTS_DATA);
  const [supplyOffers, setSupplyOffers] = useState<SupplyOfferItem[]>(
    initialWp?.supplyOffers || SUPPLY_OFFERS_DATA
  );
  const [documents, setDocuments] = useState(initialWp?.documents || PRODUCT_DOCUMENTS_DATA);
  const [industries, setIndustries] = useState(initialWp?.industries || INDUSTRIES_DATA);
  const [services, setServices] = useState(initialWp?.services || SERVICES_DATA);
  const [articles, setArticles] = useState(initialWp?.articles || KNOWLEDGE_ARTICLES);
  const [hubs, setHubs] = useState(initialWp?.hubs || IRAN_PROVINCE_HUBS);
  const [inquiries, setInquiries] = useState<InquirySubmissionRecord[]>(
    initialWp?.inquiries || INITIAL_INQUIRIES_DATA
  );

  // همگام‌سازی خودکار siteConfig با محصولات، دسته‌بندی‌ها، برندها و زبان انتخابی (فارسی / انگلیسی)
  const siteConfig = useMemo(() => {
    const synced = syncSiteConfigWithCatalogData(rawSiteConfig, products, categories, brands);
    return getLocalizedSiteConfig(synced, language);
  }, [rawSiteConfig, products, categories, brands, language]);

  // وضعیت آماده‌شدن دارایی‌های اولیه هیرو (فونت‌ها + تصویر اسلاید اول) برای پیش‌بارگذاری بدون ایجاد جابه‌جایی چیدمان (Zero-CLS)
  const [heroAssetsReady, setHeroAssetsReady] = useState<boolean>(false);

  // پیش‌واکشی هدفمند تصویر اسلاید اول هیرو (LCP) + همگام‌سازی غیرمسدودکننده وردپرس در زمان بیکاری مرورگر
  useEffect(() => {
    let mounted = true;

    const markHeroReady = () => {
      if (mounted) setHeroAssetsReady(true);
    };

    // ۱. اولویت مطلق با تصویر اسلاید اول هیرو (LCP) بدون رقابت پهنای باند با اسلایدهای بعدی
    const firstSlidePromise = rawSiteConfig.hero.slides[0]?.bgImage
      ? preloadImageAsset(rawSiteConfig.hero.slides[0].bgImage, 'high')
      : Promise.resolve();
    const fontsPromise =
      typeof document !== 'undefined' && 'fonts' in document
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();
    const heroReadyCapTimer = window.setTimeout(markHeroReady, 260);

    Promise.all([firstSlidePromise, fontsPromise]).then(() => {
      window.clearTimeout(heroReadyCapTimer);
      markHeroReady();
    });

    const runBackgroundSyncAndWarmup = () => {
      if (!mounted) return;

      // پیش‌بارگذاری اسلایدهای دوم و سوم با اولویت پایین پس از تثبیت تصویر LCP
      rawSiteConfig.hero.slides.slice(1).forEach((slide) => {
        preloadImageAsset(slide.bgImage, 'low');
      });

      // واکشی غیرمسدودکننده کاتالوگ وردپرس در پس‌زمینه (Stale-While-Revalidate + Zero-CLS startTransition)
      fetchWordPressV2Catalog(CATEGORIES_DATA).then((remote) => {
        if (!mounted || !remote) return;
        React.startTransition(() => {
          if (remote.siteConfig) {
            setRawSiteConfig((prev) => {
              const merged = mergeSiteConfig(prev || DEFAULT_SITE_CONFIG, remote.siteConfig);
              // حفظ اسلایدهای محلی هیرو در همگام‌سازی پس‌زمینه جهت ثبات ۱۰۰٪ چیدمان و جلوگیری از پرش تصویر LCP
              return {
                ...merged,
                hero: prev?.hero || merged.hero,
              };
            });
          }
          if (remote.categories?.length) setCategories(remote.categories);
          if (remote.attributes?.length) setAttributes(remote.attributes);
          if (remote.brands?.length) setBrands(remote.brands);
          if (remote.suppliers?.length) setSuppliers(remote.suppliers);
          if (remote.products?.length) {
            setProducts(remote.products);
            if (!remote.supplyOffers?.length) {
              setSupplyOffers((prevOffers) => {
                const existingProductIds = new Set(prevOffers.map((o) => o.productId));
                const generatedOffers: SupplyOfferItem[] = remote
                  .products!.filter((p) => !existingProductIds.has(p.id))
                  .map((p, idx) => ({
                    id: `offer-wp-${p.id}-${idx}`,
                    productId: p.id,
                    supplierId: 'sup-direct-central',
                    supplyChannel: 'direct',
                    supplyChannelLabel: 'تأمین مستقیم مجموعه',
                    availabilityStatus: 'available',
                    minimumQuantity: '۱',
                    quantityUnit: 'قیراط (ct)',
                    packaging: p.packagingSummary || 'باکس کلکسیونی ایمن به همراه شناسنامه اصالت',
                    deliveryRegions: 'خزانه مرکزی تهران، سراسر ایران و ارسال بیمه‌شده بین‌المللی',
                    estimatedLeadTime: 'آماده تحویل از خزانه مرکزی / ارسال بیمه‌شده ۳ تا ۵ روز کاری',
                    publicNote: 'همراه با گزارش معتبر آزمایشگاه‌های گوهرشناسی (GIA / IGI / GRS / HRD / AGSI).',
                    lastVerifiedAt: p.updatedAt || '۱۴۰۴/۰۸/۱۵',
                    isPublic: true,
                  }));
                return generatedOffers.length > 0 ? [...generatedOffers, ...prevOffers] : prevOffers;
              });
            }
          }
          if (remote.supplyOffers?.length) setSupplyOffers(remote.supplyOffers);
          if (remote.documents?.length) setDocuments(remote.documents);
          if (remote.industries?.length) setIndustries(remote.industries);
          if (remote.services?.length) setServices(remote.services);
          if (remote.articles?.length) setArticles(remote.articles);
          if (remote.hubs?.length) setHubs(remote.hubs);
          if (remote.inquiries?.length) setInquiries(remote.inquiries);
        });
      });
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId: number | null = null;
    let timerId: number | null = null;

    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(runBackgroundSyncAndWarmup, { timeout: 2200 });
    } else {
      timerId = window.setTimeout(runBackgroundSyncAndWarmup, 850);
    }

    return () => {
      mounted = false;
      window.clearTimeout(heroReadyCapTimer);
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  // اسلایدر هیرو
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  // فیلتر زنده ویترین آثار صفحه اصلی
  const [homeCollectionFilter, setHomeCollectionFilter] =
    useState<HomeCollectionFilter>('all');
  const [showBackToTop, setShowBackToTop] = useState(false);

  // جست‌وجوی هیرو + هوک ردیابی و ذخیره‌سازی جست‌وجوهای پرطرفدار (Trending Searches) در localStorage
  const [homeStripQuery, setHomeStripQuery] = useState('');
  const [isHeroSearchFocused, setIsHeroSearchFocused] = useState(false);
  const heroPopularSeedLabels = useMemo(
    () => siteConfig.hero.popularSearches.map((item) => item.label),
    [siteConfig.hero.popularSearches]
  );
  const { trendingSearches, trackSearchQuery } = useTrendingSearches(
    heroPopularSeedLabels,
    language,
    5
  );

  // چرخش آرام و سینمایی اسلایدهای پس‌زمینه هیرو هر ۹.۵ ثانیه با گذار محو (Cross-Dissolve) نامحسوس
  useEffect(() => {
    if (route.page !== 'home') return;
    const slidesCount = siteConfig.hero.slides.length || 3;
    const timer = window.setInterval(() => {
      setHeroSlideIndex((prev) => (prev + 1) % slidesCount);
    }, 9500);
    return () => window.clearInterval(timer);
  }, [route.page, siteConfig.hero.slides.length, heroSlideIndex]);

  // نوار پیشرفت ظریف اسکرول (کل صفحات) + پارالاکس عمودی هیرو و پس‌زمینه کارت‌ها + دکمه بازگشت به بالا (بهینه‌سازی بدون Layout Thrashing)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const root = document.documentElement;
    let cachedViewportH = window.innerHeight || 800;
    let cachedIsMobile = window.innerWidth < 768;
    let cachedDocHeight = Math.max(0, document.documentElement.scrollHeight - cachedViewportH);
    let parallaxNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-card-parallax]'));
    let lastBackToTop = (window.scrollY || window.pageYOffset || 0) > 480;

    const syncMetricsAndSnap = () => {
      cachedViewportH = window.innerHeight || 800;
      cachedIsMobile = window.innerWidth < 768;
      cachedDocHeight = Math.max(0, document.documentElement.scrollHeight - cachedViewportH);
      parallaxNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-card-parallax]'));
      if (route.page !== 'home' || window.innerWidth < 1024) {
        root.classList.remove('gpa-catalog-snap-desktop');
      }
    };
    syncMetricsAndSnap();

    const resetHeroScrollVars = () => {
      root.style.setProperty('--hero-parallax-y', '0px');
      root.style.setProperty('--hero-bg-scroll-blur', 'none');
      root.style.setProperty('--hero-scroll-blur-filter', 'none');
      root.style.setProperty('--hero-scroll-opacity', '1');
      root.style.setProperty('--hero-scroll-translate-y', '0px');
      root.style.setProperty('--hero-scroll-scale', '1');
    };

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId: number | null = null;
    let heroWasCleared = true;

    const updateScrollEffects = () => {
      rafId = null;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const pageProgress =
        cachedDocHeight > 0 ? Math.max(0, Math.min(1, scrollY / cachedDocHeight)) : 0;
      root.style.setProperty('--page-scroll-progress', pageProgress.toFixed(4));

      const nextBackToTop = scrollY > 480;
      if (nextBackToTop !== lastBackToTop) {
        lastBackToTop = nextBackToTop;
        setShowBackToTop(nextBackToTop);
      }

      // اثر Parallax بسیار نرم روی پس‌زمینه کارت‌های کش‌شده بدون querySelectorAll در هر فریم
      if (!reducedMotion && parallaxNodes.length > 0) {
        const maxShift = cachedIsMobile ? 7 : 14;
        for (let i = 0; i < parallaxNodes.length; i++) {
          const el = parallaxNodes[i];
          const rect = el.getBoundingClientRect();
          if (rect.bottom < -80 || rect.top > cachedViewportH + 80) continue;
          const centerOffset =
            (rect.top + rect.height * 0.5 - cachedViewportH * 0.5) / cachedViewportH;
          const clamped = Math.max(-1, Math.min(1, centerOffset));
          const shiftPx = (clamped * maxShift).toFixed(2);
          el.style.setProperty('--card-parallax-y', `${shiftPx}px`);
        }
      }

      if (route.page !== 'home') {
        if (!heroWasCleared) {
          resetHeroScrollVars();
          heroWasCleared = true;
        }
        return;
      }

      if (scrollY <= 980) {
        heroWasCleared = false;
        const offset = Math.min(115, scrollY * 0.22);
        root.style.setProperty('--hero-parallax-y', `${offset.toFixed(1)}px`);

        // محوشدگی بسیار نرم، ظریف و بدون پرش هنگام اسکرول از روی هیرو
        const blurProgress = Math.max(0, Math.min(1, (scrollY - 36) / 560));
        if (blurProgress <= 0.005) {
          root.style.setProperty('--hero-bg-scroll-blur', 'none');
          root.style.setProperty('--hero-scroll-blur-filter', 'none');
          root.style.setProperty('--hero-scroll-opacity', '1');
          root.style.setProperty('--hero-scroll-translate-y', '0px');
          root.style.setProperty('--hero-scroll-scale', '1');
        } else {
          const contentBlurPx = (blurProgress * 4.5).toFixed(2);
          const bgBlurPx = (blurProgress * 3.2).toFixed(2);
          const contentOpacity = Math.max(0.32, 1 - blurProgress * 0.65).toFixed(3);
          const contentTranslateY = (-blurProgress * 18).toFixed(1);
          const contentScale = (1 - blurProgress * 0.022).toFixed(4);

          root.style.setProperty('--hero-bg-scroll-blur', `blur(${bgBlurPx}px)`);
          root.style.setProperty('--hero-scroll-blur-filter', `blur(${contentBlurPx}px)`);
          root.style.setProperty('--hero-scroll-opacity', contentOpacity);
          root.style.setProperty('--hero-scroll-translate-y', `${contentTranslateY}px`);
          root.style.setProperty('--hero-scroll-scale', contentScale);
        }
      }
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScrollEffects);
      }
    };

    setShowBackToTop(lastBackToTop);
    updateScrollEffects();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', syncMetricsAndSnap, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', syncMetricsAndSnap);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      resetHeroScrollVars();
      root.style.setProperty('--page-scroll-progress', '0');
      if (route.page !== 'home') {
        root.classList.remove('gpa-catalog-snap-desktop');
      }
    };
  }, [route.page, homeCollectionFilter]);

  // Trade Shortlist — فهرست استعلام من
  const [inquiryItems, setInquiryItems] = useState<InquiryLineItem[]>(() => {
    try {
      const saved = localStorage.getItem('gpa_shortlist_v3');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('gpa_shortlist_v3', JSON.stringify(inquiryItems));
    } catch {
      // ignore storage errors
    }
  }, [inquiryItems]);

  const [isInquiryDrawerOpen, setIsInquiryDrawerOpen] = useState(false);
  const [hasOpenedInquiryDrawer, setHasOpenedInquiryDrawer] = useState(false);
  const prevShortlistCountRef = useRef(inquiryItems.length);
  const [shortlistBadgeBounceKey, setShortlistBadgeBounceKey] = useState(0);

  useEffect(() => {
    if (isInquiryDrawerOpen) {
      setHasOpenedInquiryDrawer(true);
    }
  }, [isInquiryDrawerOpen]);

  useEffect(() => {
    if (inquiryItems.length > prevShortlistCountRef.current) {
      setShortlistBadgeBounceKey((k) => k + 1);
    }
    prevShortlistCountRef.current = inquiryItems.length;
  }, [inquiryItems.length]);

  // Compare Sheet — برگه مقایسه ۲ تا ۴ محصول
  const [compareProductIds, setCompareProductIds] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  const navigateTo = (nextRoute: TradeHouseRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // مشاهده‌گر اسکرول (IntersectionObserver) برای اجرای نرم انیمیشن‌های Fade-in بدون بازسازی در زمان تغییر بخش فعال
  useEffect(() => {
    const revealElements = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    const staggerSections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-stagger-section]')
    );
    if (revealElements.length === 0 && staggerSections.length === 0) return;

    if (typeof IntersectionObserver === 'undefined') {
      revealElements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const elementObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            elementObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -24px 0px',
      }
    );

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const children = Array.from(
              entry.target.querySelectorAll<HTMLElement>('[data-reveal]')
            );
            children.forEach((child, idx) => {
              if (!child.style.getPropertyValue('--reveal-delay')) {
                child.style.setProperty('--reveal-delay', `${idx * 95}ms`);
              }
              child.classList.add('is-visible');
            });
            sectionObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -36px 0px',
      }
    );

    staggerSections.forEach((sec) => sectionObserver.observe(sec));
    revealElements.forEach((el) => elementObserver.observe(el));

    return () => {
      elementObserver.disconnect();
      sectionObserver.disconnect();
    };
  }, [
    route,
    products.length,
    language,
    homeCollectionFilter,
  ]);

  const inquiryProductIds = useMemo(
    () => inquiryItems.map((item) => item.productId),
    [inquiryItems]
  );

  const handleToggleInquiryItem = (product: ProductItem) => {
    setInquiryItems((prev) => {
      const exists = prev.some((i) => i.productId === product.id);
      if (exists) {
        return prev.filter((i) => i.productId !== product.id);
      }
      const primaryOffer = supplyOffers.find((o) => o.productId === product.id);
      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          productCode: product.productCode,
          requestedQuantity: primaryOffer?.minimumQuantity || (language === 'fa' ? '۱' : '1'),
          unit:
            primaryOffer?.quantityUnit ||
            tr('قیراط (ct)', 'Carat (ct)', 'Carat (ct)', language),
          requestedSupplyChannel: primaryOffer?.supplyChannel || 'any',
          itemNote: '',
        },
      ];
    });
  };

  const handleUpdateInquiryItem = (productId: string, patch: Partial<InquiryLineItem>) => {
    setInquiryItems((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, ...patch } : item))
    );
  };

  const handleRemoveInquiryItem = (productId: string) => {
    setInquiryItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleClearInquiryList = () => {
    setInquiryItems([]);
  };

  const handleToggleCompareItem = (productId: string) => {
    setCompareProductIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), productId];
      }
      return [...prev, productId];
    });
  };

  const handleSubmitInquiryRecord = (
    payload: Omit<
      InquirySubmissionRecord,
      'id' | 'inquiryCode' | 'createdAt' | 'status' | 'assignedUnit'
    >
  ): string => {
    const randomNum = Math.floor(100 + Math.random() * 899);
    const code = `GPA-INQ-1404-${randomNum}`;
    const newRecord: InquirySubmissionRecord = {
      ...payload,
      id: `inq-${Date.now()}`,
      inquiryCode: code,
      status: 'new',
      assignedUnit: tr(
        'میز بازرگانی و بررسی شرایط عرضه',
        'Trade Desk & Supply Allocation Review',
        'Bureau Commercial & Allocation de Stocks',
        language
      ),
      createdAt: tr(
        '۱۴۰۴/۰۸/۱۵ - ثبت آنلاین',
        'Registered Online · Today',
        'Enregistré en ligne · Aujourd’hui',
        language
      ),
    };
    setInquiries((prev) => [newRecord, ...prev]);
    void submitInquiryToWordPress(newRecord);
    return code;
  };

  const handleUpdateInquiryStatus = (inquiryId: string, newStatus: InquiryWorkflowStatus) => {
    setInquiries((prev) =>
      prev.map((inq) => (inq.id === inquiryId ? { ...inq, status: newStatus } : inq))
    );
  };

  const handleVerifySupplyOfferDate = (offerId: string) => {
    setSupplyOffers((prev) =>
      prev.map((o) =>
        o.id === offerId
          ? { ...o, lastVerifiedAt: tr('۱۴۰۴/۰۸/۱۵', 'Verified Today', 'Vérifié ce jour', language) }
          : o
      )
    );
  };

  const handleAddNewProduct = (newProd: ProductItem, newOffer: SupplyOfferItem) => {
    setProducts((prev) => [newProd, ...prev]);
    setSupplyOffers((prev) => [newOffer, ...prev]);
  };

  // بومی‌سازی کامل داده‌های کاتالوگ، دسته‌ها، برندها، مشخصات فنی و فهرست استعلام در حالت انگلیسی (EN)
  const localizedBundle = useMemo(
    () =>
      localizeCatalogBundle(language, {
        categories,
        attributes,
        brands,
        suppliers,
        products,
        supplyOffers,
        documents,
        industries,
        services,
        articles,
        hubs,
        inquiryItems,
      }),
    [
      language,
      categories,
      attributes,
      brands,
      suppliers,
      products,
      supplyOffers,
      documents,
      industries,
      services,
      articles,
      hubs,
      inquiryItems,
    ]
  );

  const {
    categories: locCategories,
    attributes: locAttributes,
    brands: locBrands,
    suppliers: locSuppliers,
    products: locProducts,
    supplyOffers: locSupplyOffers,
    documents: locDocuments,
    industries: locIndustries,
    services: locServices,
    articles: locArticles,
    hubs: locHubs,
    inquiryItems: locInquiryItems,
  } = localizedBundle;

  const handleStripSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = homeStripQuery.trim();
    if (!trimmed) {
      navigateTo({ page: 'products' });
      return;
    }
    trackSearchQuery(trimmed, 'homeStrip');
    navigateTo({ page: 'products', searchQuery: trimmed });
  };

  const handleHeroTrendingClick = (query: string) => {
    setHomeStripQuery(query);
    trackSearchQuery(query, 'trendingChip');
    navigateTo({ page: 'products', searchQuery: query });
  };

  const renderHomePage = () => (
    <HomePageView
      siteConfig={siteConfig}
      language={language}
      heroAssetsReady={heroAssetsReady}
      heroSlideIndex={heroSlideIndex}
      onSelectHeroSlide={setHeroSlideIndex}
      homeStripQuery={homeStripQuery}
      onChangeHomeStripQuery={setHomeStripQuery}
      isHeroSearchFocused={isHeroSearchFocused}
      onHeroSearchFocusChange={setIsHeroSearchFocused}
      trendingSearches={trendingSearches.map((entry) => entry.query)}
      onSearchSubmit={handleStripSearchSubmit}
      onTrendingClick={handleHeroTrendingClick}
      categories={locCategories}
      attributes={locAttributes}
      products={locProducts}
      homeCollectionFilter={homeCollectionFilter}
      onChangeHomeCollectionFilter={setHomeCollectionFilter}
      compareProductIds={compareProductIds}
      inquiryProductIds={inquiryProductIds}
      onNavigate={navigateTo}
      onToggleCompareItem={handleToggleCompareItem}
      onToggleInquiryItem={handleToggleInquiryItem}
      onOpenCompareModal={() => setIsCompareModalOpen(true)}
    />
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0E1724]">
      {/* هدر اصلی سرمه‌ای و طلایی منطبق با تصاویر الگو، منوی ۷ بخشی و سوییچر دوزبانه */}
      <TradeHouseHeader
        currentRoute={route}
        onNavigate={navigateTo}
        siteConfig={siteConfig}
        language={language}
        onLanguageChange={handleLanguageChange}
        categories={locCategories}
        products={locProducts}
        brands={locBrands}
        suppliers={locSuppliers}
        services={locServices}
        articles={locArticles}
        inquiryListCount={locInquiryItems.length}
        compareListCount={compareProductIds.length}
        onOpenInquiryDrawer={() => setIsInquiryDrawerOpen(true)}
        onOpenCompareModal={() => setIsCompareModalOpen(true)}
      />

      {/* خط پیشرفت فوق‌ظریف طلایی زیر هدر (2px Hairline Scroll Progress) */}
      <div
        aria-hidden="true"
        className="fixed top-[60px] sm:top-[68px] inset-x-0 h-[2px] z-40 pointer-events-none bg-transparent"
      >
        <div className="gpa-scroll-progress-bar h-full w-full bg-gradient-to-r from-[#B08246] via-[#DDB47B] to-[#F3D5A5]" />
      </div>

      {/* محتوای صفحه فعال با انیمیشن ورود نرم بین صفحات و بارگذاری تنبل (Suspense) */}
      <main key={JSON.stringify(route)} id="main-content" className="flex-1 animate-page-enter">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
              <VaultCatalogLoadingPlaceholder
                count={6}
                label={tr(
                  'در حال آماده‌سازی کاتالوگ گوهران پارس اروند...',
                  'Loading GPA vault catalog...',
                  'Chargement du catalogue GPA Universe...',
                  language
                )}
              />
            </div>
          }
        >
          {route.page === 'home' && renderHomePage()}

          {route.page === 'products' && (
            <ProductDirectoryView
              categories={locCategories}
              attributes={locAttributes}
              products={locProducts}
              brands={locBrands}
              suppliers={locSuppliers}
              supplyOffers={locSupplyOffers}
              initialCategorySlug={route.categorySlug}
              initialSearchQuery={route.searchQuery}
              initialFeaturedOnly={route.featuredOnly}
              inquiryProductIds={inquiryProductIds}
              compareProductIds={compareProductIds}
              onNavigate={navigateTo}
              onToggleInquiryItem={handleToggleInquiryItem}
              onToggleCompareItem={handleToggleCompareItem}
            />
          )}

          {route.page === 'category-landing' && (
            <CategoryLandingView
              slug={route.slug}
              categories={locCategories}
              products={locProducts}
              brands={locBrands}
              industries={locIndustries}
              supplyOffers={locSupplyOffers}
              inquiryProductIds={inquiryProductIds}
              compareProductIds={compareProductIds}
              onNavigate={navigateTo}
              onToggleInquiryItem={handleToggleInquiryItem}
              onToggleCompareItem={handleToggleCompareItem}
            />
          )}

          {route.page === 'product-detail' && (
            <ProductDetailView
              slug={route.slug}
              products={locProducts}
              categories={locCategories}
              attributes={locAttributes}
              brands={locBrands}
              suppliers={locSuppliers}
              supplyOffers={locSupplyOffers}
              documents={locDocuments}
              industries={locIndustries}
              inquiryProductIds={inquiryProductIds}
              compareProductIds={compareProductIds}
              onNavigate={navigateTo}
              onToggleInquiryItem={handleToggleInquiryItem}
              onToggleCompareItem={handleToggleCompareItem}
            />
          )}

          {route.page === 'brands' && (
            <BrandsView
              selectedSlug={route.slug}
              brands={locBrands}
              products={locProducts}
              categories={locCategories}
              supplyOffers={locSupplyOffers}
              inquiryProductIds={inquiryProductIds}
              compareProductIds={compareProductIds}
              onNavigate={navigateTo}
              onToggleInquiryItem={handleToggleInquiryItem}
              onToggleCompareItem={handleToggleCompareItem}
            />
          )}

          {route.page === 'suppliers' && (
            <SuppliersView
              selectedSlug={route.slug}
              suppliers={locSuppliers}
              supplyOffers={locSupplyOffers}
              products={locProducts}
              categories={locCategories}
              brands={locBrands}
              inquiryProductIds={inquiryProductIds}
              compareProductIds={compareProductIds}
              onNavigate={navigateTo}
              onToggleInquiryItem={handleToggleInquiryItem}
              onToggleCompareItem={handleToggleCompareItem}
            />
          )}

          {route.page === 'industries' && (
            <IndustriesView
              selectedSlug={route.slug}
              industries={locIndustries}
              categories={locCategories}
              products={locProducts}
              brands={locBrands}
              supplyOffers={locSupplyOffers}
              inquiryProductIds={inquiryProductIds}
              compareProductIds={compareProductIds}
              onNavigate={navigateTo}
              onToggleInquiryItem={handleToggleInquiryItem}
              onToggleCompareItem={handleToggleCompareItem}
            />
          )}

          {route.page === 'services' && (
            <ServicesView
              selectedSlug={route.slug}
              services={locServices}
              onNavigate={navigateTo}
            />
          )}

          {route.page === 'about' && (
            <AboutAndCoverageView
              initialSubtab={route.subtab}
              hubs={locHubs}
              onNavigate={navigateTo}
            />
          )}

          {(route.page === 'knowledge' ||
            route.page === 'downloads' ||
            route.page === 'search') && (
            <KnowledgeAndDownloadsView
              mode={route.page}
              selectedArticleSlug={route.page === 'knowledge' ? route.slug : undefined}
              searchQuery={route.page === 'search' ? route.query : undefined}
              articles={locArticles}
              documents={locDocuments}
              products={locProducts}
              categories={locCategories}
              brands={locBrands}
              suppliers={locSuppliers}
              supplyOffers={locSupplyOffers}
              inquiryProductIds={inquiryProductIds}
              compareProductIds={compareProductIds}
              onNavigate={navigateTo}
              onToggleInquiryItem={handleToggleInquiryItem}
              onToggleCompareItem={handleToggleCompareItem}
            />
          )}

          {route.page === 'inquiry' && (
            <BusinessInquiryPageView
              initialType={route.initialType}
              preselectedProductId={route.preselectedProductId}
              products={locProducts}
              onSubmitInquiryRecord={handleSubmitInquiryRecord}
              onNavigate={navigateTo}
            />
          )}

          {route.page === 'contact' && (
            <ContactUsPageView
              siteConfig={siteConfig}
              language={language}
              onNavigate={navigateTo}
            />
          )}

          {route.page === 'inquiry-list' && (
            <InquiryListView
              mode="page"
              items={locInquiryItems}
              products={locProducts}
              onUpdateItem={handleUpdateInquiryItem}
              onRemoveItem={handleRemoveInquiryItem}
              onClearList={handleClearInquiryList}
              onSubmitInquiryRecord={handleSubmitInquiryRecord}
              onNavigate={navigateTo}
            />
          )}

          {route.page === 'admin' && (
            <AdminCMSWorkflowView
              products={locProducts}
              categories={locCategories}
              brands={locBrands}
              suppliers={locSuppliers}
              supplyOffers={locSupplyOffers}
              documents={locDocuments}
              inquiries={inquiries}
              siteConfig={siteConfig}
              language={language}
              onUpdateInquiryStatus={handleUpdateInquiryStatus}
              onVerifySupplyOfferDate={handleVerifySupplyOfferDate}
              onAddNewProduct={handleAddNewProduct}
              onNavigate={navigateTo}
            />
          )}
        </Suspense>
      </main>


      {/* دکمه شناور مینیمال بازگشت به بالای صفحه پس از اسکرول */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label={tr('بازگشت به بالای صفحه', 'Back to top', 'Haut de page', language)}
        className={`fixed bottom-5 right-5 z-30 w-11 h-11 rounded-full gpa-liquid-glass-dark hover:bg-[#102033] text-[#DDB47B] border border-[#DDB47B]/45 hover:border-[#DDB47B] flex items-center justify-center transition-all duration-300 cursor-pointer ${
          showBackToTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        <ArrowUp className="w-4 h-4" />
      </button>

      {/* دکمه شناور موبایل برای باز کردن سریع فهرست استعلام با انیمیشن پرش بج هنگام افزودن کالا */}
      {locInquiryItems.length > 0 && (
        <button
          type="button"
          onClick={() => setIsInquiryDrawerOpen(true)}
          aria-label={tr(
            `فهرست استعلام من (${locInquiryItems.length} کالا)`,
            `My Trade Shortlist (${locInquiryItems.length} items)`,
            `Ma sélection (${locInquiryItems.length} pièces)`,
            language
          )}
          className="sm:hidden fixed bottom-5 left-5 z-30 w-12 h-12 rounded-full gpa-liquid-glass-dark text-[#DDB47B] border border-[#DDB47B]/60 flex items-center justify-center shadow-[0_10px_28px_rgba(4,9,18,0.45)] cursor-pointer transition-transform active:scale-95"
        >
          <span
            key={`mob-fab-icon-${shortlistBadgeBounceKey}`}
            className={`inline-flex items-center justify-center ${
              shortlistBadgeBounceKey > 0 ? 'gpa-shortlist-btn-pop' : ''
            }`}
          >
            <ClipboardList className="w-5 h-5" />
          </span>
          <span className="pointer-events-none absolute -top-1 -end-1 flex items-center justify-center">
            {shortlistBadgeBounceKey > 0 && (
              <span
                key={`mob-fab-ping-${shortlistBadgeBounceKey}`}
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-[#DDB47B]/75 gpa-badge-ring-ping"
              />
            )}
            <span
              key={`mob-fab-badge-${shortlistBadgeBounceKey}`}
              className={`relative min-w-[20px] h-[20px] px-1 rounded-full bg-[#DDB47B] text-[#08111C] text-[10px] font-mono-index font-extrabold tabular-nums flex items-center justify-center ring-2 ring-[#08111C] ${
                shortlistBadgeBounceKey > 0 ? 'gpa-badge-bounce' : ''
              }`}
            >
              {locInquiryItems.length}
            </span>
          </span>
        </button>
      )}

      {/* پنل کناری فهرست استعلام (بارگذاری تنبل در اولین باز شدن و نگه‌داشتن برای انیمیشن خروج نرم) */}
      {(hasOpenedInquiryDrawer || isInquiryDrawerOpen) && (
        <Suspense fallback={null}>
          <InquiryListView
            mode="drawer"
            isOpen={isInquiryDrawerOpen}
            onClose={() => setIsInquiryDrawerOpen(false)}
            items={locInquiryItems}
            products={locProducts}
            onUpdateItem={handleUpdateInquiryItem}
            onRemoveItem={handleRemoveInquiryItem}
            onClearList={handleClearInquiryList}
            onSubmitInquiryRecord={handleSubmitInquiryRecord}
            onNavigate={navigateTo}
          />
        </Suspense>
      )}

      {/* مودال برگه مقایسه (بارگذاری تنبل فقط هنگام باز شدن) */}
      {isCompareModalOpen && (
        <Suspense fallback={null}>
          <ProductComparisonModal
            isOpen={isCompareModalOpen}
            onClose={() => setIsCompareModalOpen(false)}
            compareProductIds={compareProductIds}
            products={locProducts}
            brands={locBrands}
            attributes={locAttributes}
            supplyOffers={locSupplyOffers}
            onRemoveFromCompare={handleToggleCompareItem}
            onToggleInquiryItem={handleToggleInquiryItem}
            inquiryProductIds={inquiryProductIds}
            onNavigate={navigateTo}
          />
        </Suspense>
      )}

      {/* فوتر سرمه‌ای تیره و طلایی هماهنگ با هدر و زبان بصری جدید */}
      <footer className="bg-[#08111C] text-white border-t border-white/10 mt-12 cv-auto-section">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            {/* ستون ۱: پلاک رسمی لوگو و هویت گوهران پارس اروند (متصل به siteConfig) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="px-3 py-2 rounded-xl bg-white/[0.04] border border-[#DDB47B]/35 shadow-[0_6px_22px_rgba(221,180,123,0.14)] flex items-center justify-center shrink-0">
                  <GpaHeaderEmblem className="h-10 w-auto" />
                </div>
                <div>
                  <div className="font-heading-doran text-base font-black text-white leading-snug">
                    {siteConfig.identity.persianBrandName}
                  </div>
                  <div className="font-mono-index text-xs font-bold tracking-wider text-[#DDB47B] uppercase dir-ltr text-start mt-0.5">
                    {siteConfig.identity.brandName}
                  </div>
                  <div className="text-[11px] text-white/75 mt-0.5">
                    {siteConfig.identity.brandTagline}
                  </div>
                </div>
              </div>
              <p className="text-xs text-white/70 leading-relaxed">
                {siteConfig.identity.footerDescription}
              </p>
              <div className="text-xs text-white/75 space-y-1.5 pt-1">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#DDB47B] shrink-0" />
                  <span>{tr('تلفن ارتباط با ما: ', 'Client Desk: ', 'Conciergerie : ', language)}</span>
                  {siteConfig.contact.phoneDisplay ? (
                    <span className="font-mono-index dir-ltr">{siteConfig.contact.phoneDisplay}</span>
                  ) : (
                    <span className="text-white/60">
                      {tr('متعاقباً اعلام خواهد شد', 'To be announced', 'À communiquer', language)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#DDB47B] shrink-0" />
                  <span className="font-mono-index">{siteConfig.contact.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#DDB47B] shrink-0" />
                  {siteConfig.contact.address ? (
                    <span>{siteConfig.contact.address}</span>
                  ) : (
                    <span className="text-white/60">
                      {tr('نشانی: متعاقباً اعلام خواهد شد', 'Address: To be announced', 'Adresse : À communiquer', language)}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <a
                    href={siteConfig.contact.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/8 hover:bg-[#25D366]/20 border border-white/15 hover:border-[#25D366]/65 text-[11px] font-bold text-white transition-colors"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="currentColor"
                      aria-hidden="true"
                      className="text-[#25D366] shrink-0"
                    >
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.264 8.264 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.183 8.183 0 0 1 2.41 5.83c.02 4.54-3.68 8.23-8.22 8.23m4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18s-.22-.16-.47-.28Z" />
                    </svg>
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={siteConfig.contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/8 hover:bg-[#DD2A7B]/20 border border-white/15 hover:border-[#DD2A7B]/65 text-[11px] font-bold text-white transition-colors"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="text-[#E4405F] shrink-0"
                    >
                      <rect x="2.5" y="2.5" width="19" height="19" rx="5" ry="5" />
                      <circle cx="12" cy="12" r="4.2" />
                      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                    </svg>
                    <span>Instagram</span>
                  </a>
                </div>
              </div>
            </div>

            {/* ستون ۲: سنگ‌های قیمتی و جواهرات (Gemstones & Jewelry — ۸ زیرمجموعه) */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="font-heading-doran text-sm font-bold tracking-wide text-[#DDB47B]">
                {tr(
                  'سنگ‌های قیمتی و جواهرات',
                  'Gemstones & Jewelry',
                  'Gemmes & Joaillerie',
                  language
                )}
              </h3>
              <ul className="space-y-2.5 text-xs text-white/70">
                {(
                  siteConfig.navigationMenu.find((m) => m.id === 'gemstones-jewelry')
                    ?.children || []
                ).map((sub) => {
                  const subLabel =
                    language === 'en'
                      ? sub.labelEn
                      : language === 'fr'
                        ? sub.labelFr || sub.labelEn
                        : sub.labelFa;
                  return (
                    <li key={sub.id}>
                      <button
                        type="button"
                        onClick={() =>
                          navigateTo(
                            sub.targetPage === 'services'
                              ? { page: 'services' }
                              : sub.targetPage === 'knowledge'
                                ? { page: 'knowledge' }
                                : {
                                    page: 'products',
                                    searchQuery: subLabel,
                                  }
                          )
                        }
                        className="hover:text-[#DDB47B] transition-colors text-start cursor-pointer"
                      >
                        {subLabel}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* ستون ۳: کلکسیون‌ها (Collections — ۷ زیرمجموعه) */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="font-heading-doran text-sm font-bold tracking-wide text-[#DDB47B]">
                {tr(
                  'کلکسیون‌های گوهران پارس',
                  'Collections',
                  'Collections',
                  language
                )}
              </h3>
              <ul className="space-y-2 text-xs text-white/70">
                {(
                  siteConfig.navigationMenu.find((m) => m.id === 'collections')?.children || []
                ).map((col) => {
                  const colLabel =
                    language === 'en'
                      ? col.labelEn
                      : language === 'fr'
                        ? col.labelFr || col.labelEn
                        : col.labelFa;
                  return (
                    <li key={col.id}>
                      <button
                        type="button"
                        onClick={() =>
                          navigateTo({
                            page: 'products',
                            searchQuery: colLabel,
                          })
                        }
                        className="hover:text-[#DDB47B] transition-colors text-start cursor-pointer"
                      >
                        {colLabel}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* ستون ۴: منوی اصلی شامل Catalogue، Fairs & News و Contact Us */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-heading-doran text-sm font-bold tracking-wide text-[#DDB47B]">
                {tr(
                  'دسترسی سریع',
                  'Main Navigation',
                  'Navigation Principale',
                  language
                )}
              </h3>
              <ul className="space-y-2.5 text-xs text-white/70">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo({ page: 'about' })}
                    className="hover:text-[#DDB47B] cursor-pointer"
                  >
                    {tr('درباره ما', 'About Us', 'À propos', language)}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo({ page: 'downloads' })}
                    className="hover:text-[#DDB47B] cursor-pointer"
                  >
                    {tr('کاتالوگ', 'Catalogue', 'Catalogue', language)}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo({ page: 'knowledge' })}
                    className="hover:text-[#DDB47B] cursor-pointer"
                  >
                    {tr('نمایشگاه‌ها و اخبار', 'Fairs & News', 'Salons & Actualités', language)}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo({ page: 'products' })}
                    className="hover:text-[#DDB47B] cursor-pointer"
                  >
                    {tr('فروشگاه', 'Shop', 'Boutique', language)}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo({ page: 'contact' })}
                    className="hover:text-[#DDB47B] cursor-pointer"
                  >
                    {tr('تماس با ما', 'Contact Us', 'Contactez-nous', language)}
                  </button>
                </li>
                <li className="text-white/40 cursor-not-allowed flex items-center gap-1.5 select-none">
                  <span>{tr('کشف ایران', 'Discover Iran', 'Découvrir l’Iran', language)}</span>
                  <span className="text-[10px] text-[#DDB47B]/75 border border-[#DDB47B]/30 rounded px-1">
                    {tr('به‌زودی', 'Soon', 'Bientôt', language)}
                  </span>
                </li>
                <li className="pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => navigateTo({ page: 'admin' })}
                    className="text-[#DDB47B] hover:underline font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>
                      {tr(
                        'پنل مدیریت کاتالوگ',
                        'CMS Admin Panel',
                        'Console d’Administration',
                        language
                      )}
                    </span>
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50 text-center sm:text-start">
            <div>{siteConfig.identity.copyrightText}</div>
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-1">
              {siteConfig.identity.footerPromises.map((promise, idx) => (
                <React.Fragment key={promise}>
                  {idx > 0 && <span className="hidden sm:inline">•</span>}
                  <span>{promise}</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
