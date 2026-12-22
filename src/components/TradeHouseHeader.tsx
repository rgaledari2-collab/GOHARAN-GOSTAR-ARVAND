import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  CategoryItem,
  ProductItem,
  BrandItem,
  SupplierItem,
  ServiceItem,
  KnowledgeArticle,
  normalizePersianSearch,
} from '../data/tradeHouseData';
import {
  SiteConfig,
  DEFAULT_SITE_CONFIG,
  DEFAULT_NAVIGATION_MENU,
  SiteLanguage,
  NavMenuItemConfig,
  NavSubItemConfig,
  NavLeafItemConfig,
  isSafeExternalUrl,
} from '../config/siteConfig';
import { useTrendingSearches } from '../hooks/useTrendingSearches';
import {
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Globe,
  Lock,
  TrendingUp,
  ExternalLink,
  ClipboardList,
} from 'lucide-react';

export type TradeHouseRoute =
  | { page: 'home' }
  | { page: 'products'; categorySlug?: string; searchQuery?: string; featuredOnly?: boolean }
  | { page: 'category-landing'; slug: string }
  | { page: 'product-detail'; slug: string }
  | { page: 'industries'; slug?: string }
  | { page: 'services'; slug?: string }
  | { page: 'brands'; slug?: string }
  | { page: 'suppliers'; slug?: string }
  | { page: 'about'; subtab?: 'company' | 'capabilities' | 'certificates' | 'map' }
  | { page: 'knowledge'; slug?: string }
  | { page: 'downloads' }
  | { page: 'inquiry'; initialType?: string; preselectedProductId?: string }
  | { page: 'inquiry-list' }
  | { page: 'contact' }
  | { page: 'search'; query: string }
  | { page: 'admin' };

interface TradeHouseHeaderProps {
  currentRoute: TradeHouseRoute;
  onNavigate: (route: TradeHouseRoute) => void;
  siteConfig?: SiteConfig;
  language?: SiteLanguage;
  onLanguageChange?: (lang: SiteLanguage) => void;
  categories: CategoryItem[];
  products: ProductItem[];
  brands: BrandItem[];
  suppliers: SupplierItem[];
  services: ServiceItem[];
  articles: KnowledgeArticle[];
  inquiryListCount: number;
  compareListCount: number;
  onOpenInquiryDrawer: () => void;
  onOpenCompareModal: () => void;
  depthMode3D?: boolean;
  onToggleDepthMode3D?: () => void;
  homePresentationMode?: 'staged-pages' | 'single-page-deck';
  onChangeHomePresentationMode?: (mode: 'staged-pages' | 'single-page-deck') => void;
  onJumpToVaultSection?: () => void;
}

/**
 * نشان وکتور شفاف GPA دقیقاً مطابق هدر لوکس مرجع (بدون کادر سفید)
 */
export const GpaHeaderEmblem: React.FC<{ className?: string }> = ({ className = 'h-9 sm:h-11 w-auto' }) => (
  <svg
    viewBox="205 135 925 425"
    width="156"
    height="72"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    direction="ltr"
    style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
    aria-hidden="true"
    className={className}
  >
    <defs>
      <linearGradient id="gpa-hdr-gold" x1="262" y1="150" x2="1095" y2="530" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FCE48E" />
        <stop offset="38%" stopColor="#E4B859" />
        <stop offset="72%" stopColor="#C48F2D" />
        <stop offset="100%" stopColor="#F5D77A" />
      </linearGradient>
      <linearGradient id="gpa-hdr-gem" x1="646" y1="425" x2="646" y2="545" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1E4299" />
        <stop offset="100%" stopColor="#0C1C48" />
      </linearGradient>
    </defs>

    {/* حرف G سرمه‌ای/سفید و حرف A بدون خط افقی ذاتی در لایه زیرین تا منحنی طلایی بر آن‌ها بنشیند */}
    <text
      x="228"
      y="458"
      direction="ltr"
      fill="#FFFFFF"
      fontFamily="'Playfair Display', Georgia, 'Times New Roman', serif"
      fontWeight="800"
      fontSize="470"
    >
      G
    </text>

    {/* حرف A اختصاصی فاقد خط افقی میانی */}
    <path
      fill="#FFFFFF"
      d="M872 156C900 230 940 330 985 410C1020 470 1060 505 1095 514C1040 510 985 480 940 420C900 365 870 290 846 235L803 376L780 376Z"
    />

    {/* الماس تراش‌خورده مرکز زیر قوس طلایی با همان رنگ طلایی بژ حرف P */}
    <polygon
      fill="url(#gpa-hdr-gold)"
      stroke="#08111C"
      strokeWidth="3.5"
      strokeLinejoin="round"
      points="604,425 688,425 718,462 646,545 574,462"
    />
    <path
      stroke="#08111C"
      strokeOpacity="0.5"
      strokeWidth="4.5"
      fill="none"
      strokeLinejoin="round"
      d="M574 462H718M604 425L624 462L646 425L668 462L688 425M624 462L646 545L668 462"
    />
    <path
      stroke="#FFF4D2"
      strokeOpacity="0.55"
      strokeWidth="2"
      fill="none"
      strokeLinejoin="round"
      d="M604 425L646 462L688 425M574 462H718"
    />

    {/* منحنی طلایی عبوری: وارد حرف G می‌شود، روی الماس قوس می‌زند و جایگزین خط افقی حرف A می‌گردد */}
    <path
      fill="url(#gpa-hdr-gold)"
      stroke="#08111C"
      strokeWidth="7"
      strokeLinejoin="round"
      paintOrder="stroke fill"
      d="M262 527C420 470 520 370 700 368C850 366 990 470 1095 527C960 490 850 410 700 400C540 395 420 480 262 527Z"
    />

    {/* حرف P طلایی در مرکز فوقانی */}
    <text
      x="585"
      y="375"
      direction="ltr"
      fill="url(#gpa-hdr-gold)"
      fontFamily="'Playfair Display', Georgia, 'Times New Roman', serif"
      fontWeight="800"
      fontSize="330"
    >
      P
    </text>
  </svg>
);

export const TradeHouseHeader: React.FC<TradeHouseHeaderProps> = ({
  currentRoute,
  onNavigate,
  siteConfig = DEFAULT_SITE_CONFIG,
  language = 'fa',
  onLanguageChange,
  categories,
  products,
  brands,
  inquiryListCount,
  onOpenInquiryDrawer,
}) => {
  const isLtr = language !== 'fa';
  const isEn = language === 'en';
  const isFr = language === 'fr';
  const t = (fa: string, en: string, fr: string) =>
    isEn ? en : isFr ? fr : fa;

  const getNavLabel = (item: { labelFa: string; labelEn: string; labelFr?: string }) =>
    isEn ? item.labelEn : isFr ? item.labelFr || item.labelEn : item.labelFa;

  // ۹ آیتم منوی اصلی شامل Catalogue و Fairs & News و Contact Us در پایان
  const navItems = useMemo(
    () =>
      (siteConfig.navigationMenu && siteConfig.navigationMenu.length > 0
        ? siteConfig.navigationMenu
        : DEFAULT_NAVIGATION_MENU
      )
        .slice()
        .sort((a, b) => a.order - b.order),
    [siteConfig.navigationMenu]
  );

  // منوی باز شده در دسکتاپ: gemstones-jewelry | collections | discover-iran | null
  const [openDropdownId, setOpenDropdownId] = useState<
    'gemstones-jewelry' | 'collections' | 'discover-iran' | null
  >(null);

  // زیرشاخه فعال در مگامنوی Gemstones & Jewelry (پیش‌فرض: 1. Faceted gemstones)
  const [activeGemSubId, setActiveGemSubId] = useState<string>('faceted-gemstones');

  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileExpandedMenuId, setMobileExpandedMenuId] = useState<string | null>(
    'gemstones-jewelry'
  );
  const [mobileExpandedSubId, setMobileExpandedSubId] = useState<string | null>(
    'faceted-gemstones'
  );

  const headerRef = useRef<HTMLElement>(null);
  const prevInquiryCountRef = useRef(inquiryListCount);
  const [badgeBounceKey, setBadgeBounceKey] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (inquiryListCount > prevInquiryCountRef.current) {
      setBadgeBounceKey((k) => k + 1);
    }
    prevInquiryCountRef.current = inquiryListCount;
  }, [inquiryListCount]);

  // آیتم‌های تمیز و یک‌ردیفه نوار دسکتاپ (بدون «خانه» تکراری و بدون آیتم قفل‌شده «کشف ایران»)
  const desktopNavItems = useMemo(
    () =>
      navItems.filter(
        (item) => item.id !== 'home' && item.id !== 'discover-iran' && !item.disabled
      ),
    [navItems]
  );

  const seedPopularQueries = useMemo(
    () => siteConfig.hero.popularSearches.map((item) => item.label),
    [siteConfig.hero.popularSearches]
  );
  const { trendingSearches, trackSearchQuery } = useTrendingSearches(
    seedPopularQueries,
    language,
    6
  );

  const gemstonesMenu = useMemo(
    () => navItems.find((item) => item.id === 'gemstones-jewelry'),
    [navItems]
  );
  const collectionsMenu = useMemo(
    () => navItems.find((item) => item.id === 'collections'),
    [navItems]
  );
  const discoverIranMenu = useMemo(
    () => navItems.find((item) => item.id === 'discover-iran'),
    [navItems]
  );

  const activeGemSub = useMemo(() => {
    const children = gemstonesMenu?.children || [];
    return children.find((sub) => sub.id === activeGemSubId) || children[0];
  }, [gemstonesMenu, activeGemSubId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdownId(null);
        setGlobalSearchOpen(false);
        setMobileDrawerOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdownId(null);
        setGlobalSearchOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // قفل اسکرول صفحه در زمان باز بودن دراور موبایل برای تجربه کاربری تمیز و استاندارد
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    if (mobileDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = prevOverflow || '';
    }
    return () => {
      document.body.style.overflow = prevOverflow || '';
    };
  }, [mobileDrawerOpen]);

  const liveSuggestions = useMemo(() => {
    const q = normalizePersianSearch(searchQuery);
    if (q.length < 2) return null;

    const matchedProducts = products
      .filter(
        (p) =>
          p.status === 'published' &&
          normalizePersianSearch(
            `${p.name} ${p.productCode} ${p.shortDescription} ${p.synonyms.join(' ')}`
          ).includes(q)
      )
      .slice(0, 4);

    const matchedCategories = categories
      .filter((c) => normalizePersianSearch(`${c.name} ${c.latinLabel}`).includes(q))
      .slice(0, 3);

    const matchedBrands = brands
      .filter((b) => b.isPublic && normalizePersianSearch(`${b.name} ${b.latinName}`).includes(q))
      .slice(0, 3);

    return {
      products: matchedProducts,
      categories: matchedCategories,
      brands: matchedBrands,
    };
  }, [searchQuery, products, categories, brands]);

  const handleNavigateAndClose = (route: TradeHouseRoute) => {
    setOpenDropdownId(null);
    setGlobalSearchOpen(false);
    setMobileDrawerOpen(false);
    onNavigate(route);
  };

  const handleNavMainClick = (item: NavMenuItemConfig) => {
    if (
      item.id === 'gemstones-jewelry' ||
      item.id === 'collections' ||
      item.id === 'discover-iran'
    ) {
      const dropdownId = item.id;
      setOpenDropdownId((prev) => (prev === dropdownId ? null : dropdownId));
      setGlobalSearchOpen(false);
      return;
    }

    if (item.disabled) return;

    switch (item.targetPage) {
      case 'home':
        handleNavigateAndClose({ page: 'home' });
        break;
      case 'about':
        handleNavigateAndClose({ page: 'about' });
        break;
      case 'products':
        handleNavigateAndClose({ page: 'products', searchQuery: '' });
        break;
      case 'services':
        handleNavigateAndClose({ page: 'services' });
        break;
      case 'knowledge':
        handleNavigateAndClose({ page: 'knowledge' });
        break;
      case 'downloads':
        handleNavigateAndClose({ page: 'downloads' });
        break;
      case 'inquiry':
        handleNavigateAndClose({ page: 'inquiry' });
        break;
      case 'contact':
        handleNavigateAndClose({ page: 'contact' });
        break;
      default:
        handleNavigateAndClose({ page: 'home' });
    }
  };

  const handleSubItemClick = (sub: NavSubItemConfig) => {
    if (sub.disabled) return;
    if (sub.targetPage === 'services') {
      handleNavigateAndClose({ page: 'services' });
      return;
    }
    if (sub.targetPage === 'knowledge') {
      handleNavigateAndClose({ page: 'knowledge' });
      return;
    }
    if (sub.targetPage === 'about') {
      handleNavigateAndClose({ page: 'about' });
      return;
    }
    if (sub.targetPage === 'inquiry') {
      handleNavigateAndClose({ page: 'inquiry' });
      return;
    }
    if (sub.targetPage === 'contact') {
      handleNavigateAndClose({ page: 'contact' });
      return;
    }
    const queryText = getNavLabel(sub);
    trackSearchQuery(queryText, 'headerSearch');
    handleNavigateAndClose({
      page: 'products',
      searchQuery: queryText,
    });
  };

  const handleLeafItemClick = (leaf: NavLeafItemConfig, parentSub: NavSubItemConfig) => {
    if (parentSub.targetPage === 'services') {
      handleNavigateAndClose({ page: 'services' });
      return;
    }
    const queryText = getNavLabel(leaf);
    trackSearchQuery(queryText, 'headerSearch');
    handleNavigateAndClose({
      page: 'products',
      searchQuery: queryText,
    });
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    trackSearchQuery(trimmed, 'headerSearch');
    handleNavigateAndClose({ page: 'products', searchQuery: trimmed });
  };

  const handleTrendingChipClick = (query: string) => {
    setSearchQuery(query);
    trackSearchQuery(query, 'trendingChip');
    handleNavigateAndClose({ page: 'products', searchQuery: query });
  };

  const isMainItemActive = (item: NavMenuItemConfig): boolean => {
    if (openDropdownId === item.id) return true;
    if (item.id === 'home' && currentRoute.page === 'home') return true;
    if (item.id === 'about-us' && currentRoute.page === 'about') return true;
    if (item.id === 'catalogue' && currentRoute.page === 'downloads') return true;
    if (item.id === 'fairs-news' && currentRoute.page === 'knowledge') return true;
    if (
      item.id === 'shop' &&
      (currentRoute.page === 'products' ||
        currentRoute.page === 'category-landing' ||
        currentRoute.page === 'product-detail')
    ) {
      return true;
    }
    if (
      item.id === 'contact-us' &&
      (currentRoute.page === 'contact' || currentRoute.page === 'inquiry')
    ) {
      return true;
    }
    return false;
  };

  const isHomeRoute = currentRoute.page === 'home';
  const isSolidHeader =
    !isHomeRoute || isScrolled || Boolean(openDropdownId) || globalSearchOpen || mobileDrawerOpen;

  return (
    <header
      ref={headerRef}
      className={`${
        isHomeRoute ? 'fixed top-0 inset-x-0' : 'sticky top-0'
      } z-40 text-white transition-all duration-300 ${
        isSolidHeader ? 'gpa-header-glass-solid' : 'gpa-header-glass'
      }`}
    >
      {/* نوار یکپارچه و تک‌ردیفه سبک خانه‌های جواهر لوکس */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 h-[60px] sm:h-[68px] flex items-center justify-between gap-3 xl:gap-6 drop-shadow-[0_1px_2px_rgba(4,9,18,0.4)]">
        {/* ناحیه اول: لوگو و نام برند در یک خط */}
        <div className="flex items-center shrink-0 min-w-0">
          <button
            type="button"
            onClick={() => handleNavigateAndClose({ page: 'home' })}
            className="inline-flex items-center gap-2 sm:gap-2.5 group cursor-pointer py-1 whitespace-nowrap shrink-0"
            aria-label={t(
              'صفحه اصلی گوهران پارس اروند',
              'GPA UNIVERSE Home',
              'Accueil GPA UNIVERSE'
            )}
          >
            <GpaHeaderEmblem className="h-7 sm:h-8 lg:h-[34px] w-auto shrink-0 transition-transform duration-300 group-hover:scale-[1.03]" />
            {isLtr ? (
              <span className="font-heading-doran text-[13px] sm:text-[15px] lg:text-[17px] font-extrabold tracking-[0.14em] text-white group-hover:text-[#F2DCBC] transition-colors uppercase leading-none whitespace-nowrap">
                UNIVERSE
              </span>
            ) : (
              <span className="font-heading-doran text-[13px] min-[390px]:text-[14px] sm:text-[16px] lg:text-[17px] font-black tracking-normal text-white group-hover:text-[#F2DCBC] transition-colors leading-none whitespace-nowrap">
                گوهران پارس اروند
              </span>
            )}
          </button>
        </div>

        {/* ناحیه دوم (دسکتاپ): ناوبری متنی تمیز و یک‌ردیفه با خط زیر طلایی ظریف */}
        <nav
          aria-label={t('منوی اصلی سایت', 'Main Navigation Menu', 'Menu de navigation principal')}
          className="hidden xl:flex flex-1 items-center justify-center gap-5 2xl:gap-7 min-w-0"
        >
          {desktopNavItems.map((item) => {
            const hasChildren = Boolean(item.children && item.children.length > 0);
            const active = isMainItemActive(item);
            const label = getNavLabel(item);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavMainClick(item)}
                className={`group/nav relative h-[68px] px-0.5 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isLtr
                    ? 'text-[11px] tracking-[0.07em] uppercase'
                    : 'text-[12.5px] 2xl:text-[13px] tracking-normal'
                } ${
                  active
                    ? 'text-[#F0CC92] font-bold'
                    : 'text-white/84 hover:text-[#F0CC92] font-medium'
                }`}
              >
                <span>{label}</span>

                {hasChildren && (
                  <ChevronDown
                    className={`w-3 h-3 text-[#DDB47B]/85 transition-transform duration-200 ${
                      openDropdownId === item.id ? 'rotate-180 text-[#F0CC92]' : ''
                    }`}
                  />
                )}

                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute bottom-0 inset-x-0 h-[1.5px] bg-[#DDB47B] origin-center transition-transform duration-250 ease-out ${
                    active
                      ? 'scale-x-100'
                      : 'scale-x-0 group-hover/nav:scale-x-100'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* ناحیه سوم: ابزارهای مینیمال بدون دایره و کپسول ضخیم */}
        <div className="flex items-center justify-end gap-1 sm:gap-2 shrink-0">
          {/* انتخابگر زبان تایپوگرافیک (فا / EN / FR) */}
          <div
            role="group"
            aria-label={t('انتخاب زبان سایت', 'Language Switcher', 'Sélecteur de langue')}
            className="inline-flex items-center gap-0.5 shrink-0 me-1 sm:me-2"
          >
            {(['fa', 'en', 'fr'] as SiteLanguage[]).map((langCode, idx) => {
              const isSelected = language === langCode;
              const isPersianLabel = langCode === 'fa';
              return (
                <React.Fragment key={langCode}>
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="text-white/35 select-none text-[12px] leading-none"
                    >
                      /
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onLanguageChange?.(langCode)}
                    aria-pressed={isSelected}
                    className={`relative px-1.5 sm:px-2 h-8 rounded-md inline-flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap leading-none focus-visible:outline-1 focus-visible:outline-offset-0 ${
                      isPersianLabel
                        ? 'text-[14px] sm:text-[15px] tracking-normal pb-0.5'
                        : 'text-[12px] sm:text-[13px] tracking-[0.04em]'
                    } ${
                      isSelected
                        ? 'text-[#F0CC92] font-bold'
                        : 'text-white/70 hover:text-white font-medium'
                    }`}
                  >
                    {isPersianLabel ? 'فا' : langCode.toUpperCase()}
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-[3px] inset-x-1.5 h-[1.5px] bg-[#DDB47B] rounded-full"
                      />
                    )}
                  </button>
                </React.Fragment>
              );
            })}
          </div>

          <span
            aria-hidden="true"
            className="hidden sm:block w-px h-4 bg-white/15 shrink-0"
          />

          {/* فهرست استعلام با انیمیشن پرش نشانگر عدد */}
          <button
            type="button"
            onClick={() => {
              setOpenDropdownId(null);
              setGlobalSearchOpen(false);
              onOpenInquiryDrawer();
            }}
            aria-label={t(
              `فهرست استعلام من (${inquiryListCount} کالا)`,
              `My Trade Shortlist (${inquiryListCount} items)`,
              `Ma sélection (${inquiryListCount} pièces)`
            )}
            title={t('فهرست استعلام من', 'Trade Shortlist', 'Ma sélection')}
            className="hidden sm:flex relative w-9 h-9 rounded-lg hover:bg-white/8 text-white/85 hover:text-[#F0CC92] items-center justify-center transition-colors cursor-pointer"
          >
            <span
              key={`btn-${badgeBounceKey}`}
              className={`inline-flex items-center justify-center ${
                badgeBounceKey > 0 ? 'gpa-shortlist-btn-pop' : ''
              }`}
            >
              <ClipboardList className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </span>

            {inquiryListCount > 0 && (
              <span className="pointer-events-none absolute top-0.5 end-0 flex items-center justify-center">
                {badgeBounceKey > 0 && (
                  <span
                    key={`ping-${badgeBounceKey}`}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-[#DDB47B]/70 gpa-badge-ring-ping"
                  />
                )}
                <span
                  key={`badge-${badgeBounceKey}`}
                  className={`relative min-w-[16px] h-[16px] px-1 rounded-full bg-[#DDB47B] text-[#08111C] text-[9.5px] font-mono-index font-extrabold tabular-nums flex items-center justify-center ring-2 ring-[#08111C] ${
                    badgeBounceKey > 0 ? 'gpa-badge-bounce' : ''
                  }`}
                >
                  {inquiryListCount}
                </span>
              </span>
            )}
          </button>

          {/* آیکون جست‌وجوی ظریف */}
          <button
            type="button"
            onClick={() => {
              setGlobalSearchOpen((prev) => !prev);
              setOpenDropdownId(null);
            }}
            aria-label={t('جست‌وجو', 'Search', 'Rechercher')}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              globalSearchOpen
                ? 'bg-[#DDB47B] text-[#08111C]'
                : 'hover:bg-white/8 text-white/85 hover:text-[#F0CC92]'
            }`}
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
          </button>

          {/* دکمه منوی موبایل */}
          <button
            type="button"
            onClick={() => {
              setMobileDrawerOpen((prev) => !prev);
              setOpenDropdownId(null);
              setGlobalSearchOpen(false);
            }}
            aria-expanded={mobileDrawerOpen}
            aria-controls="gpa-mobile-drawer"
            aria-label={t(
              'باز و بسته کردن منوی کشویی موبایل',
              'Toggle Mobile Navigation Drawer',
              'Ouvrir ou fermer le menu mobile'
            )}
            className={`xl:hidden w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              mobileDrawerOpen
                ? 'bg-[#DDB47B] text-[#08111C]'
                : 'hover:bg-white/8 text-white hover:text-[#F0CC92]'
            }`}
          >
            {mobileDrawerOpen ? (
              <X className="w-5 h-5" strokeWidth={1.75} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* زیرمنوی ۱: 3. Gemstones & Jewelry ▼                                  */}
      {/* ۸ زیرمجموعه اصلی + سطح سوم و چهارم (۲۸ Faceted، ۱۶ Cabochon، ۵ Rough، */}
      {/* ۶ Jewelry، Pearl، Accessories، Gemological services [GIA/IGI/GRS/GPA]، Education) */}
      {/* ==================================================================== */}
      {openDropdownId === 'gemstones-jewelry' && gemstonesMenu && (
        <div className="hidden xl:block gpa-liquid-glass-panel border-t border-b border-white/15 text-white">
          <div className="max-w-[1440px] mx-auto px-8 py-6">
            <div className="grid grid-cols-12 gap-8">
              {/* ستون ۱ (۴ ستون): ۸ زیرمجموعه اصلی Gemstones & Jewelry */}
              <div className="col-span-4 border-e border-white/10 pe-6 space-y-1.5">
                {(gemstonesMenu.children || []).map((sub, idx) => {
                  const isActive = activeGemSub?.id === sub.id;
                  const ChevronIcon = isLtr ? ChevronRight : ChevronLeft;

                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onMouseEnter={() => setActiveGemSubId(sub.id)}
                      onClick={() => {
                        setActiveGemSubId(sub.id);
                        handleSubItemClick(sub);
                      }}
                      className={`w-full text-start px-4 py-2.5 rounded-xl transition-all flex items-center justify-between cursor-pointer ${
                        isActive
                          ? 'bg-[#DDB47B] text-[#08111C] font-bold shadow-md'
                          : 'bg-white/4 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`font-mono-index text-xs font-bold tabular-nums shrink-0 ${
                            isActive ? 'text-[#08111C]' : 'text-[#DDB47B]'
                          }`}
                        >
                          {idx + 1}.
                        </span>
                        <span className="font-heading-doran text-xs sm:text-sm font-bold truncate">
                          {getNavLabel(sub)}
                        </span>
                      </div>
                      {sub.items && sub.items.length > 0 && (
                        <ChevronIcon className="w-4 h-4 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* ستون ۲ (۸ ستون): آیتم‌های سطح سوم و چهارم زیرمجموعه انتخاب‌شده */}
              <div className="col-span-8 flex flex-col justify-center max-h-[68vh] overflow-y-auto gpa-scroll-dark pe-2">
                {activeGemSub && activeGemSub.items && activeGemSub.items.length > 0 ? (
                  activeGemSub.items.some((leaf) => leaf.children && leaf.children.length > 0) ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {activeGemSub.items.map((group) => (
                        <div
                          key={group.id}
                          className="rounded-2xl bg-white/5 border border-white/12 p-4 space-y-3"
                        >
                          <button
                            type="button"
                            onClick={() => handleLeafItemClick(group, activeGemSub)}
                            className="font-heading-doran w-full text-start text-sm font-extrabold text-[#DDB47B] hover:text-white transition-colors flex items-center gap-2 cursor-pointer"
                          >
                            <span>—</span>
                            <span>{getNavLabel(group)}</span>
                          </button>
                          {group.children && group.children.length > 0 && (
                            <div className="grid grid-cols-1 gap-2 ps-3 border-s border-[#DDB47B]/35">
                              {group.children.map((child) =>
                                child.externalUrl && isSafeExternalUrl(child.externalUrl) ? (
                                  <a
                                    key={child.id}
                                    href={child.externalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => {
                                      setOpenDropdownId(null);
                                      setGlobalSearchOpen(false);
                                      setMobileDrawerOpen(false);
                                    }}
                                    className="text-start px-3.5 py-2 rounded-xl bg-white/6 hover:bg-[#DDB47B] text-xs font-bold text-white hover:text-[#08111C] border border-white/10 hover:border-[#DDB47B] transition-all cursor-pointer flex items-center gap-2 group/ext"
                                  >
                                    <span className="opacity-80">*</span>
                                    <span>{getNavLabel(child)}</span>
                                    <ExternalLink className="w-3.5 h-3.5 ms-auto opacity-65 group-hover/ext:opacity-100 shrink-0" />
                                  </a>
                                ) : (
                                  <button
                                    key={child.id}
                                    type="button"
                                    onClick={() => handleLeafItemClick(child, activeGemSub)}
                                    className="text-start px-3.5 py-2 rounded-xl bg-white/6 hover:bg-[#DDB47B] text-xs font-bold text-white hover:text-[#08111C] border border-white/10 hover:border-[#DDB47B] transition-all cursor-pointer flex items-center gap-2"
                                  >
                                    <span className="opacity-80">*</span>
                                    <span>{getNavLabel(child)}</span>
                                  </button>
                                )
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-white/10">
                        <h3 className="font-heading-doran text-sm font-extrabold text-[#DDB47B] uppercase tracking-wider">
                          {getNavLabel(activeGemSub)}
                        </h3>
                        <span className="font-mono-index text-[11px] text-slate-400">
                          {activeGemSub.items.length}{' '}
                          {t('زیرمجموعه', 'items', 'variétés')}
                        </span>
                      </div>
                      <div
                        className={`grid gap-2 ${
                          activeGemSub.items.length > 12
                            ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
                            : activeGemSub.items.length > 2
                              ? 'grid-cols-2 sm:grid-cols-3'
                              : 'grid-cols-1 sm:grid-cols-2'
                        }`}
                      >
                        {activeGemSub.items.map((leaf) => (
                          <button
                            key={leaf.id}
                            type="button"
                            onClick={() => handleLeafItemClick(leaf, activeGemSub)}
                            className="text-start px-3 py-2 rounded-xl bg-white/5 hover:bg-white/12 border border-white/10 hover:border-[#DDB47B]/60 transition-all group cursor-pointer flex items-center gap-2"
                          >
                            <span className="text-[#DDB47B] text-xs shrink-0">•</span>
                            <span className="text-xs font-bold text-white group-hover:text-[#DDB47B] transition-colors leading-snug">
                              {getNavLabel(leaf)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                ) : (
                  activeGemSub && (
                    <div className="flex items-center">
                      <button
                        type="button"
                        onClick={() => handleSubItemClick(activeGemSub)}
                        className="font-heading-doran text-start px-5 py-3.5 rounded-xl bg-white/5 hover:bg-white/12 border border-white/10 hover:border-[#DDB47B]/60 transition-all text-sm font-bold text-white hover:text-[#DDB47B] cursor-pointer"
                      >
                        • {getNavLabel(activeGemSub)}
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* زیرمنوی ۲: 4. Collections ▼ (فقط ۷ آیتم تصویر ۲)                      */}
      {/* ==================================================================== */}
      {openDropdownId === 'collections' && collectionsMenu && (
        <div className="hidden xl:block gpa-liquid-glass-panel border-t border-b border-white/15 text-white">
          <div className="max-w-[1440px] mx-auto px-8 py-6">
            <div className="grid grid-cols-4 gap-3.5">
              {(collectionsMenu.children || []).map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => handleSubItemClick(col)}
                  className="text-start px-4 py-3.5 rounded-xl bg-white/5 hover:bg-white/12 border border-white/10 hover:border-[#DDB47B]/60 transition-all group cursor-pointer flex items-center gap-2.5"
                >
                  <span className="text-[#DDB47B] text-sm">•</span>
                  <span className="font-heading-doran text-xs sm:text-sm font-bold text-white group-hover:text-[#DDB47B] transition-colors">
                    {getNavLabel(col)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* زیرمنوی ۳: 5. Discover Iran (فقط ۷ آیتم تصویر ۵ — فعلاً غیرفعال)       */}
      {/* ==================================================================== */}
      {openDropdownId === 'discover-iran' && discoverIranMenu && (
        <div className="hidden xl:block gpa-liquid-glass-panel border-t border-b border-white/15 text-white">
          <div className="max-w-[1440px] mx-auto px-8 py-6">
            <div className="grid grid-cols-4 gap-3.5">
              {(discoverIranMenu.children || []).map((disc) => (
                <div
                  key={disc.id}
                  aria-disabled="true"
                  className="text-start px-4 py-3.5 rounded-xl bg-white/3 border border-white/10 opacity-65 cursor-not-allowed flex items-center justify-between gap-2 select-none"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-[#DDB47B]/75 text-sm">•</span>
                    <span className="font-heading-doran text-xs sm:text-sm font-bold text-white truncate">
                      {getNavLabel(disc)}
                    </span>
                  </div>
                  <Lock className="w-3.5 h-3.5 text-[#DDB47B]/75 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* پنل جست‌وجوی سراسری به همراه Trending Searches متصل به هوک useTrendingSearches */}
      {globalSearchOpen && (
        <div className="gpa-liquid-glass-panel border-t border-b border-white/15 text-white">
          <div className="max-w-[1100px] mx-auto px-4 sm:px-8 py-6 space-y-4">
            <form onSubmit={handleGlobalSearchSubmit} className="flex gap-2">
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(
                  'جست‌وجوی گوهرسنگ، جواهرات، کلکسیون‌ها، برند یا کد محصول...',
                  'Search gemstones, jewelry, collections, or product code...',
                  'Rechercher gemmes, joaillerie, collections ou code...'
                )}
                className="flex-1 bg-[#08111C] border border-white/20 focus:border-[#DDB47B] rounded-full px-5 py-3 text-sm text-white outline-none"
              />
              <button
                type="submit"
                className="btn-gold-gradient px-7 py-3 rounded-full text-xs sm:text-sm font-bold cursor-pointer"
              >
                {t('جستجو', 'Search', 'Rechercher')}
              </button>
            </form>

            {/* نمایش Trending Searches در نوار جست‌وجو */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="flex items-center gap-1.5 text-[#DDB47B] font-bold">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>
                  {t(
                    'جست‌وجوهای پرطرفدار:',
                    'Trending Searches:',
                    'Recherches populaires :'
                  )}
                </span>
              </span>
              {trendingSearches.map((item) => (
                <button
                  key={item.normalizedQuery}
                  type="button"
                  onClick={() => handleTrendingChipClick(item.query)}
                  className="px-3 py-1 rounded-full bg-white/6 hover:bg-[#DDB47B] text-slate-200 hover:text-[#08111C] border border-white/15 hover:border-[#DDB47B] transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>{item.query}</span>
                  {item.count > 1 && (
                    <span className="font-mono-index text-[10px] opacity-75">
                      ({item.count})
                    </span>
                  )}
                </button>
              ))}
            </div>

            {liveSuggestions && (
              <div className="pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                <div className="space-y-2">
                  <h4 className="font-heading-doran text-sm text-[#DDB47B] font-bold">
                    {t('محصولات', 'Products', 'Pièces & Gemmes')}
                  </h4>
                  {liveSuggestions.products.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        handleNavigateAndClose({ page: 'product-detail', slug: p.slug })
                      }
                      className="w-full text-start p-2.5 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-between cursor-pointer"
                    >
                      <span>{p.name}</span>
                      <span className="font-mono-index text-[#DDB47B]">{p.productCode}</span>
                    </button>
                  ))}
                </div>
                <div className="space-y-2">
                  <h4 className="font-heading-doran text-sm text-[#DDB47B] font-bold">
                    {t('دسته‌بندی‌ها', 'Categories', 'Catégories')}
                  </h4>
                  {liveSuggestions.categories.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() =>
                        handleNavigateAndClose({ page: 'category-landing', slug: c.slug })
                      }
                      className="w-full text-start p-2.5 rounded-lg bg-white/5 hover:bg-white/10 block cursor-pointer"
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
                <div className="space-y-2">
                  <h4 className="font-heading-doran text-sm text-[#DDB47B] font-bold">
                    {t('برندها', 'Brands', 'Maisons & Collections')}
                  </h4>
                  {liveSuggestions.brands.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleNavigateAndClose({ page: 'brands', slug: b.slug })}
                      className="w-full text-start p-2.5 rounded-lg bg-white/5 hover:bg-white/10 block cursor-pointer"
                    >
                      {b.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* دراور بهینه‌سازی‌شده موبایل (Mobile-Optimized Slide-Over Drawer Menu) */}
      {/* آینه کامل معماری ۷ بخشی سایت با رعایت محدودیت‌های خواسته شده          */}
      {/* ==================================================================== */}
      <div
        id="gpa-mobile-drawer"
        aria-hidden={!mobileDrawerOpen}
        className={`xl:hidden fixed inset-0 z-50 transition-all duration-300 ${
          mobileDrawerOpen
            ? 'opacity-100 pointer-events-auto visible'
            : 'opacity-0 pointer-events-none invisible'
        }`}
      >
        {/* لایه تاریک پس‌زمینه (Backdrop) با قابلیت بستن با لمس بیرون */}
        <div
          onClick={() => setMobileDrawerOpen(false)}
          className={`absolute inset-0 bg-[#040911]/80 backdrop-blur-sm transition-opacity duration-300 ${
            mobileDrawerOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* پنل کشویی موبایل */}
        <aside
          aria-label={t('منوی کشویی موبایل', 'Mobile Navigation Drawer', 'Menu mobile')}
          className={`absolute top-0 bottom-0 end-0 w-[88vw] max-w-[390px] gpa-liquid-glass-panel text-white h-[100dvh] overflow-y-auto gpa-scroll-dark border-s border-[#DDB47B]/35 flex flex-col justify-between transition-transform duration-300 ease-out ${
            mobileDrawerOpen
              ? 'translate-x-0'
              : isLtr
                ? 'translate-x-full'
                : '-translate-x-full'
          }`}
        >
          <div className="p-5 space-y-4">
            {/* ۱. هدر دراور موبایل */}
            <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
              <button
                type="button"
                onClick={() => handleNavigateAndClose({ page: 'home' })}
                className="flex items-center gap-2.5 text-start cursor-pointer"
              >
                <GpaHeaderEmblem className="h-9 w-auto shrink-0" />
                <div>
                  <div className="font-heading-doran text-sm font-black text-white leading-tight tracking-wide">
                    {isLtr ? 'UNIVERSE' : 'گوهران پارس اروند'}
                  </div>
                  <div className="font-mono-index text-[10px] font-bold text-[#DDB47B] mt-0.5 uppercase tracking-wider">
                    GPA UNIVERSE
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label={t('بستن منو', 'Close Menu', 'Fermer le menu')}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#DDB47B] text-white hover:text-[#08111C] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* ۲. باکس جست‌وجوی سریع داخل دراور موبایل + چیپ‌های پرطرفدار */}
            <form onSubmit={handleGlobalSearchSubmit} className="space-y-2">
              <div className="flex items-center gap-1.5 bg-white/7 border border-white/15 focus-within:border-[#DDB47B] rounded-xl p-1.5 transition-colors">
                <Search className="w-4 h-4 text-[#DDB47B] ms-2 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t(
                    'جست‌وجوی گوهرسنگ، جواهرات، کلکسیون...',
                    'Search gemstones, jewelry, collections...',
                    'Rechercher gemmes, joaillerie...'
                  )}
                  className="flex-1 bg-transparent text-xs text-white placeholder:text-slate-400 py-1.5 px-1 outline-none min-w-0"
                />
                <button
                  type="submit"
                  className="btn-gold-gradient px-3.5 py-1.5 rounded-lg text-[11px] font-bold shrink-0 cursor-pointer"
                >
                  {t('جستجو', 'Go', 'OK')}
                </button>
              </div>
              {trendingSearches.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  <TrendingUp className="w-3 h-3 text-[#DDB47B] shrink-0" />
                  {trendingSearches.slice(0, 4).map((tItem) => (
                    <button
                      key={tItem.normalizedQuery}
                      type="button"
                      onClick={() => handleTrendingChipClick(tItem.query)}
                      className="text-[10px] px-2.5 py-0.5 rounded-full bg-white/6 hover:bg-[#DDB47B] text-slate-300 hover:text-[#08111C] border border-white/10 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      {tItem.query}
                    </button>
                  ))}
                </div>
              )}
            </form>

            {/* ۳. سوییچر سه‌زبانه (فارسی | EN | FR) در دراور موبایل */}
            <div className="space-y-2">
              <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl p-2 text-xs">
                <span className="text-slate-300 font-medium ps-1">
                  {t('زبان سایت:', 'Language:', 'Langue :')}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onLanguageChange?.('fa')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                      language === 'fa'
                        ? 'bg-[#DDB47B] text-[#08111C]'
                        : 'bg-white/5 text-slate-300 hover:text-white'
                    }`}
                  >
                    فارسی
                  </button>
                  <button
                    type="button"
                    onClick={() => onLanguageChange?.('en')}
                    className={`px-2.5 py-1 rounded-lg font-mono-index font-bold transition-colors cursor-pointer ${
                      language === 'en'
                        ? 'bg-[#DDB47B] text-[#08111C]'
                        : 'bg-white/5 text-slate-300 hover:text-white'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => onLanguageChange?.('fr')}
                    className={`px-2.5 py-1 rounded-lg font-mono-index font-bold transition-colors cursor-pointer ${
                      language === 'fr'
                        ? 'bg-[#DDB47B] text-[#08111C]'
                        : 'bg-white/5 text-slate-300 hover:text-white'
                    }`}
                  >
                    FR
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  onOpenInquiryDrawer();
                }}
                className="w-full flex items-center justify-between bg-white/6 hover:bg-white/12 border border-[#DDB47B]/35 rounded-xl px-3 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-[#DDB47B]" />
                  <span>{t('فهرست استعلام من', 'My Trade Shortlist', 'Ma sélection')}</span>
                </span>
                <span
                  key={`mob-badge-${badgeBounceKey}`}
                  className={`min-w-[22px] h-[22px] px-1.5 rounded-full font-mono-index text-[11px] font-extrabold tabular-nums inline-flex items-center justify-center ${
                    inquiryListCount > 0
                      ? 'bg-[#DDB47B] text-[#08111C]'
                      : 'bg-white/10 text-slate-300'
                  } ${badgeBounceKey > 0 ? 'gpa-badge-bounce' : ''}`}
                >
                  {inquiryListCount}
                </span>
              </button>
            </div>

            {/* ۴. لیست ۹ بخش منوی اصلی */}
            <nav
              aria-label={t('معماری منوی موبایل', 'Mobile Site Architecture', 'Architecture mobile')}
              className="divide-y divide-white/10"
            >
              {navItems.map((item) => {
                const hasChildren = Boolean(item.children && item.children.length > 0);
                const isExpanded = mobileExpandedMenuId === item.id;
                const active = isMainItemActive(item);
                const label = getNavLabel(item);

                if (!hasChildren) {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavMainClick(item)}
                      className={`w-full py-3.5 px-2 text-start text-sm font-bold flex items-center justify-between rounded-lg transition-colors cursor-pointer ${
                        active
                          ? 'text-[#DDB47B] bg-[#DDB47B]/10'
                          : 'text-white hover:text-[#DDB47B]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="font-mono-index text-xs text-[#DDB47B] tabular-nums">
                          {item.order}.
                        </span>
                        <span className="font-heading-doran">{label}</span>
                      </span>
                      {isLtr ? (
                        <ChevronRight className="w-4 h-4 text-white/40" />
                      ) : (
                        <ChevronLeft className="w-4 h-4 text-white/40" />
                      )}
                    </button>
                  );
                }

                return (
                  <div key={item.id} className="py-1">
                    <button
                      type="button"
                      onClick={() =>
                        setMobileExpandedMenuId((prev) =>
                          prev === item.id ? null : item.id
                        )
                      }
                      aria-expanded={isExpanded}
                      className={`w-full py-3 px-2 rounded-lg flex items-center justify-between text-sm font-bold transition-colors cursor-pointer ${
                        isExpanded ? 'text-[#DDB47B] bg-white/5' : 'text-white hover:text-[#DDB47B]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono-index text-xs text-[#DDB47B] tabular-nums">
                          {item.order}.
                        </span>
                        <span className="font-heading-doran">{label}</span>
                        {item.disabled && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-normal px-1.5 py-0.5 rounded bg-white/8 text-[#DDB47B]/85 border border-[#DDB47B]/30">
                            <Lock className="w-2.5 h-2.5" />
                            <span>{t('به‌زودی', 'Soon', 'Bientôt')}</span>
                          </span>
                        )}
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-[#DDB47B] transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isExpanded && item.children && (
                      <div className="mt-1 mb-2 pb-2 ps-3 space-y-2 border-s-2 border-[#DDB47B]/35 ms-3">
                        {item.children.map((sub, sIdx) => {
                          const hasLeafs = Boolean(sub.items && sub.items.length > 0);
                          const isSubExpanded = mobileExpandedSubId === sub.id;

                          if (item.disabled || sub.disabled) {
                            return (
                              <div
                                key={sub.id}
                                aria-disabled="true"
                                className="py-2 px-3 rounded-lg bg-white/3 border border-white/6 text-slate-400 text-xs flex items-center justify-between cursor-not-allowed select-none"
                              >
                                <span>• {getNavLabel(sub)}</span>
                                <Lock className="w-3 h-3 text-[#DDB47B]/65 shrink-0" />
                              </div>
                            );
                          }

                          if (!hasLeafs) {
                            return (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() => handleSubItemClick(sub)}
                                className="w-full text-start py-2.5 px-3 rounded-lg bg-white/5 hover:bg-[#DDB47B] text-xs font-bold text-slate-100 hover:text-[#08111C] flex items-center justify-between transition-colors cursor-pointer"
                              >
                                <span>
                                  {sIdx + 1}. {getNavLabel(sub)}
                                </span>
                                {isLtr ? (
                                  <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                                ) : (
                                  <ChevronLeft className="w-3.5 h-3.5 opacity-60" />
                                )}
                              </button>
                            );
                          }

                          return (
                            <div
                              key={sub.id}
                              className="rounded-xl bg-white/5 border border-white/10 p-2.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setMobileExpandedSubId((prev) =>
                                      prev === sub.id ? null : sub.id
                                    )
                                  }
                                  className="font-heading-doran flex-1 text-start flex items-center justify-between text-xs font-bold text-[#DDB47B] cursor-pointer py-0.5"
                                >
                                  <span>
                                    {sIdx + 1}. {getNavLabel(sub)}
                                  </span>
                                  <ChevronDown
                                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                      isSubExpanded ? 'rotate-180' : ''
                                    }`}
                                  />
                                </button>
                              </div>

                              {isSubExpanded && sub.items && (
                                <div className="mt-2.5 pt-2.5 border-t border-white/10">
                                  {sub.items.some(
                                    (leaf) => leaf.children && leaf.children.length > 0
                                  ) ? (
                                    <div className="space-y-2.5">
                                      {sub.items.map((group) => (
                                        <div
                                          key={group.id}
                                          className="rounded-lg bg-white/4 border border-white/10 p-2 space-y-1.5"
                                        >
                                          <button
                                            type="button"
                                            onClick={() => handleLeafItemClick(group, sub)}
                                            className="font-heading-doran w-full text-start text-[11px] font-bold text-[#DDB47B] cursor-pointer"
                                          >
                                            — {getNavLabel(group)}
                                          </button>
                                          {group.children && group.children.length > 0 && (
                                            <div className="grid grid-cols-2 gap-1.5 ps-2">
                                              {group.children.map((child) =>
                                                child.externalUrl && isSafeExternalUrl(child.externalUrl) ? (
                                                  <a
                                                    key={child.id}
                                                    href={child.externalUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={() => {
                                                      setOpenDropdownId(null);
                                                      setGlobalSearchOpen(false);
                                                      setMobileDrawerOpen(false);
                                                    }}
                                                    className="text-start py-1.5 px-2 rounded-md bg-white/6 hover:bg-[#DDB47B] text-[11px] font-medium text-slate-100 hover:text-[#08111C] transition-colors cursor-pointer flex items-center gap-1.5 min-w-0"
                                                  >
                                                    <span className="truncate">* {getNavLabel(child)}</span>
                                                    <ExternalLink className="w-3 h-3 ms-auto opacity-70 shrink-0" />
                                                  </a>
                                                ) : (
                                                  <button
                                                    key={child.id}
                                                    type="button"
                                                    onClick={() => handleLeafItemClick(child, sub)}
                                                    className="text-start py-1.5 px-2 rounded-md bg-white/6 hover:bg-[#DDB47B] text-[11px] font-medium text-slate-100 hover:text-[#08111C] truncate transition-colors cursor-pointer"
                                                  >
                                                    * {getNavLabel(child)}
                                                  </button>
                                                )
                                              )}
                                            </div>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <div className="grid grid-cols-2 gap-1.5 max-h-60 overflow-y-auto gpa-scroll-dark pe-1">
                                      {sub.items.map((leaf) => (
                                        <button
                                          key={leaf.id}
                                          type="button"
                                          onClick={() => handleLeafItemClick(leaf, sub)}
                                          className="text-start py-1.5 px-2 rounded-lg bg-white/5 hover:bg-[#DDB47B] text-[11px] font-medium text-slate-200 hover:text-[#08111C] truncate transition-colors cursor-pointer"
                                        >
                                          • {getNavLabel(leaf)}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* فوتر مختصر دراور موبایل */}
          <div className="p-4 border-t border-white/10 bg-[#060D17] text-[11px] text-white/60 flex items-center justify-between gap-2">
            <span>{siteConfig.identity.brandName}</span>
            {siteConfig.contact.phoneDisplay ? (
              <span className="font-mono-index text-[#DDB47B] dir-ltr">
                {siteConfig.contact.phoneDisplay}
              </span>
            ) : (
              <span className="text-[#DDB47B]/90">
                {t('تجارتخانه گوهران پارس اروند', 'Trading House', 'Maison de négoce')}
              </span>
            )}
          </div>
        </aside>
      </div>
    </header>
  );
};
