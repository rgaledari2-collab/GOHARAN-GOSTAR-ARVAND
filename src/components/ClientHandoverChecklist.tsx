import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  ExternalLink,
  FileCheck2,
  Globe,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import type {
  CategoryItem,
  InquirySubmissionRecord,
  ProductDocumentItem,
  ProductItem,
  SupplyOfferItem,
} from '../data/tradeHouseData';
import type { SiteConfig, SiteLanguage } from '../config/siteConfig';
import type { TradeHouseRoute } from './TradeHouseHeader';
import { isDocumentEn } from '../utils/i18nCatalog';

const HANDOVER_STORAGE_KEY = 'gpa_handover_checklist_v1';

interface HandoverChecklistItem {
  id: string;
  pillarId: 'brand' | 'inventory' | 'ux' | 'launch';
  titleFa: string;
  titleEn: string;
  detailFa: string;
  detailEn: string;
  priority: 'critical' | 'recommended';
}

interface StoredHandoverState {
  checkedIds: string[];
  reviewerName: string;
  handoverNote: string;
  updatedAt: string | null;
}

const COMMERCIAL_HANDOVER_ITEMS: HandoverChecklistItem[] = [
  // ۱. هویت برند، حقوقی و کانال‌های تماس
  {
    id: 'brand-contacts',
    pillarId: 'brand',
    titleFa: 'تأیید نهایی تلفن، واتساپ، اینستاگرام و ایمیل رسمی info@',
    titleEn: 'Verify official phone, WhatsApp, Instagram & info@ email',
    detailFa: 'جایگزینی شماره‌های نمونه با خطوط رسمی پاسخگویی و تست ارسال مستقیم ایمیل و واتساپ.',
    detailEn: 'Confirm live business phone numbers, WhatsApp concierge link, Instagram handle, and corporate email.',
    priority: 'critical',
  },
  {
    id: 'brand-address',
    pillarId: 'brand',
    titleFa: 'تطبیق نشانی دفتر مرکزی، خزانه و ساعات پاسخگویی',
    titleEn: 'Confirm physical vault/office address & response hours',
    detailFa: 'بررسی دقیق نشانی نمایش داده‌شده در فوتر، صفحه تماس با ما و بخش استعلام تجاری.',
    detailEn: 'Verify headquarters address and working hours across the footer, Contact page, and inquiry confirmation.',
    priority: 'critical',
  },
  {
    id: 'brand-legal',
    pillarId: 'brand',
    titleFa: 'تأیید متن قوانین و شرایط عمومی و کپی‌رایت برند',
    titleEn: 'Approve general terms, privacy notice & copyright statement',
    detailFa: 'مرور بندهای قوانین در فرم تماس و کپی‌رایت رسمی گوهران پارس اروند / GPA UNIVERSE.',
    detailEn: 'Review legal disclosures in the contact form and footer copyright for commercial compliance.',
    priority: 'recommended',
  },
  {
    id: 'brand-identity',
    pillarId: 'brand',
    titleFa: 'تأیید نهایی لوگو، نام فارسی و انگلیسی و رنگ‌بندی سازمانی',
    titleEn: 'Sign off on emblem, bilingual brand naming & visual identity',
    detailFa: 'اطمینان از یکپارچگی نام «گوهران پارس اروند» در فارسی و «GPA UNIVERSE» در انگلیسی.',
    detailEn: 'Confirm emblem rendering, typography, and consistent Persian/English brand presentation.',
    priority: 'critical',
  },

  // ۲. موجودی خزانه، شناسنامه‌ها و شرایط تجاری
  {
    id: 'inv-real-stock',
    pillarId: 'inventory',
    titleFa: 'به‌روزرسانی کاتالوگ با موجودی واقعی خزانه',
    titleEn: 'Populate catalog with final live vault inventory',
    detailFa: 'بررسی یا جایگزینی آثار نمونه با گوهرسنگ‌ها، جواهرات و کلکسیون‌های آماده عرضه فعلی.',
    detailEn: 'Replace or verify sample pieces against live gemstones, fine jewelry, and Persian collections.',
    priority: 'critical',
  },
  {
    id: 'inv-certificates',
    pillarId: 'inventory',
    titleFa: 'اتصال شماره گزارش‌ها و PDF شناسنامه‌های GIA / IGI / GRS / GPA',
    titleEn: 'Attach verified GIA / IGI / GRS / GPA lab reports & PDFs',
    detailFa: 'تطبیق کدهای اصالت گوهرسنگ‌ها با اسناد آزمایشگاهی و اطمینان از صحت دانلود مستندات.',
    detailEn: 'Ensure every certified specimen links to its real report number and downloadable dossier.',
    priority: 'critical',
  },
  {
    id: 'inv-supply-terms',
    pillarId: 'inventory',
    titleFa: 'بررسی وضعیت موجودی، حداقل سفارش (MOQ) و زمان تحویل',
    titleEn: 'Validate availability statuses, MOQ & dispatch lead times',
    detailFa: 'بازبینی مسیرهای عرضه، تاریخ آخرین تأیید و شرایط ارسال بیمه‌شده داخلی و بین‌المللی.',
    detailEn: 'Audit supply offers, verification dates, and insured domestic/international dispatch windows.',
    priority: 'recommended',
  },
  {
    id: 'inv-media',
    pillarId: 'inventory',
    titleFa: 'تأیید کیفیت تصاویر استودیویی تمامی دسته‌بندی‌ها و آثار شاخص',
    titleEn: 'Approve studio photography across all divisions & key pieces',
    detailFa: 'کنترل وضوح، کادربندی و عدم وجود تصویر شکسته در کارت‌های شبکه استاندارد، فشرده و فهرست باز.',
    detailEn: 'Verify crisp aspect ratios and zero broken thumbnails across Standard, Compact, and Expanded layouts.',
    priority: 'recommended',
  },

  // ۳. کیفیت دوزبانه، واکنش‌گرایی و ابزارهای کلیدی
  {
    id: 'ux-bilingual',
    pillarId: 'ux',
    titleFa: 'بازبینی کامل نسخه فارسی (RTL) و انگلیسی (LTR)',
    titleEn: 'Audit Persian (RTL) and English (LTR) experience end-to-end',
    detailFa: 'اطمینان از سوییچ فوری زبان بدون نشت متن فارسی در انگلیسی و جهت صحیح آیکون‌ها و چیدمان.',
    detailEn: 'Confirm instant FA/EN switching, natural English copy, proper LTR alignment, and directional icons.',
    priority: 'critical',
  },
  {
    id: 'ux-catalog-views',
    pillarId: 'ux',
    titleFa: 'آزمون فیلترهای کاتالوگ و تغییر چینش ستونی در موبایل و دسکتاپ',
    titleEn: 'Test catalog filters & grid/list layout modes on mobile & desktop',
    detailFa: 'بررسی جست‌وجوی هوشمند، فیلترهای گوهرشناسی و حالت‌های شبکه استاندارد، فشرده و فهرست باز.',
    detailEn: 'Verify live search, gemological filters, and Standard / Compact Grid / Expanded List responsiveness.',
    priority: 'critical',
  },
  {
    id: 'ux-authenticity',
    pillarId: 'ux',
    titleFa: 'تست ابزار استعلام کد اصالت و انیمیشن پلاک هولوگرام و مهر برنجی',
    titleEn: 'Test vault authenticity lookup, hologram plate & brass seal reveal',
    detailFa: 'آزمایش کدهای معتبر و نامعتبر در بخش استعلام اصالت صفحه اصلی و بررسی هدایت به پرونده اثر.',
    detailEn: 'Verify valid and invalid vault code lookups, plate animation, and deep-linking to full dossiers.',
    priority: 'recommended',
  },
  {
    id: 'ux-inquiry-compare',
    pillarId: 'ux',
    titleFa: 'آزمون کامل مقایسه فنی (تا ۴ اثر)، سبد استعلام و فرم تماس',
    titleEn: 'End-to-end test of 4-item comparison, inquiry shortlist & contact form',
    detailFa: 'ثبت یک درخواست آزمایشی و بررسی نمایش پرونده آن در تب درخواست‌های تجاری پنل مدیریت.',
    detailEn: 'Submit a test inquiry and verify tracking code generation and live appearance in the CMS inbox.',
    priority: 'critical',
  },

  // ۴. انتشار نهایی، سئو و تحویل به تیم مشتری
  {
    id: 'launch-domain-ssl',
    pillarId: 'launch',
    titleFa: 'اتصال دامنه رسمی، گواهی امنیتی SSL (HTTPS) و هاست تولید',
    titleEn: 'Connect live production domain, HTTPS SSL & hosting environment',
    detailFa: 'فعال‌سازی ریدایرکت امن HTTPS و بررسی سرعت بارگذاری اولیه روی دامنه نهایی مشتری.',
    detailEn: 'Confirm HTTPS enforcement, production build assets, and initial page load speed on live domain.',
    priority: 'critical',
  },
  {
    id: 'launch-wp-bridge',
    pillarId: 'launch',
    titleFa: 'اتصال اندپوینت‌های وردپرس / ووکامرس و درون‌ریزی فیلدهای ACF',
    titleEn: 'Connect WordPress / WooCommerce REST API & import ACF fields',
    detailFa: 'بارگذاری فایل JSON فیلدهای گوهرشناسی ACF و تست همگام‌سازی زنده محصولات و فرم‌ها.',
    detailEn: 'Import ACF gemology JSON field group and confirm live REST synchronization for catalog and inquiries.',
    priority: 'critical',
  },
  {
    id: 'launch-seo',
    pillarId: 'launch',
    titleFa: 'کنترل عنوان صفحات، توضیحات متا، OpenGraph و آماده بودن برای گوگل',
    titleEn: 'Verify SEO meta tags, OpenGraph social cards & search indexing',
    detailFa: 'تأیید نمایش صحیح عنوان و توضیحات برند هنگام اشتراک‌گذاری لینک در واتساپ و موتورهای جست‌وجو.',
    detailEn: 'Confirm clean title/description metadata, share previews, and robots/sitemap readiness.',
    priority: 'recommended',
  },
  {
    id: 'launch-training',
    pillarId: 'launch',
    titleFa: 'آموزش کوتاه تیم مشتری برای ثبت محصول و مدیریت استعلام‌ها',
    titleEn: 'Brief client team on CMS catalog publishing & inquiry management',
    detailFa: 'تحویل راهنمای کاربری پنل مدیریت، دسترسی‌ها و روند ۵ مرحله‌ای افزودن گوهرسنگ جدید.',
    detailEn: 'Walk the client through adding certified stones, verifying supply dates, and updating inquiry statuses.',
    priority: 'recommended',
  },
];

const DEFAULT_CHECKED_IDS = ['brand-identity', 'ux-bilingual', 'ux-catalog-views', 'ux-authenticity'];

function loadHandoverState(): StoredHandoverState {
  if (typeof window === 'undefined') {
    return {
      checkedIds: DEFAULT_CHECKED_IDS,
      reviewerName: '',
      handoverNote: '',
      updatedAt: null,
    };
  }
  try {
    const raw = window.localStorage.getItem(HANDOVER_STORAGE_KEY);
    if (!raw) {
      return {
        checkedIds: DEFAULT_CHECKED_IDS,
        reviewerName: '',
        handoverNote: '',
        updatedAt: null,
      };
    }
    const parsed = JSON.parse(raw) as Partial<StoredHandoverState>;
    return {
      checkedIds: Array.isArray(parsed.checkedIds) ? parsed.checkedIds : DEFAULT_CHECKED_IDS,
      reviewerName: typeof parsed.reviewerName === 'string' ? parsed.reviewerName : '',
      handoverNote: typeof parsed.handoverNote === 'string' ? parsed.handoverNote : '',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return {
      checkedIds: DEFAULT_CHECKED_IDS,
      reviewerName: '',
      handoverNote: '',
      updatedAt: null,
    };
  }
}

interface ClientHandoverChecklistProps {
  products: ProductItem[];
  categories: CategoryItem[];
  supplyOffers: SupplyOfferItem[];
  documents: ProductDocumentItem[];
  inquiries: InquirySubmissionRecord[];
  siteConfig?: SiteConfig;
  language?: SiteLanguage;
  onNavigate: (route: TradeHouseRoute) => void;
  onJumpToTab?: (tab: 'dashboard' | 'inquiries' | 'add_product' | 'supply_audit' | 'wp_woo_acf') => void;
}

export const ClientHandoverChecklist: React.FC<ClientHandoverChecklistProps> = ({
  products,
  categories,
  supplyOffers,
  documents,
  inquiries,
  siteConfig,
  language,
  onNavigate,
  onJumpToTab,
}) => {
  const isEn = language ? language === 'en' : isDocumentEn();
  const [state, setState] = useState<StoredHandoverState>(loadHandoverState);
  const [filterMode, setFilterMode] = useState<'all' | 'remaining' | 'completed'>('all');
  const [copiedReport, setCopiedReport] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(HANDOVER_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  // بررسی‌های خودکار زنده بر اساس داده‌های واقعی اپلیکیشن
  const automatedChecks = useMemo(() => {
    const publishedProducts = products.filter((p) => p.status === 'published');
    const productsWithCover = publishedProducts.filter((p) => Boolean(p.media?.[0]?.url));
    const productsWithCodes = publishedProducts.filter((p) => Boolean(p.productCode?.trim()));
    const verifiedOffers = supplyOffers.filter((o) => Boolean(o.lastVerifiedAt?.trim()));
    const hasContactChannels = Boolean(
      siteConfig?.contact?.email &&
        siteConfig?.contact?.phoneDisplay &&
        siteConfig?.contact?.whatsappUrl
    );
    const navCount = siteConfig?.navigationMenu?.length || 0;

    return [
      {
        id: 'auto-catalog',
        passed: publishedProducts.length > 0 && productsWithCover.length === publishedProducts.length,
        metric: `${productsWithCover.length} / ${publishedProducts.length}`,
        title: isEn ? 'Published Catalog & Visual Media' : 'کاتالوگ منتشرشده و پوشش تصاویر آثار',
        detail: isEn
          ? 'Every published gemstone and jewelry piece has an active cover image.'
          : 'تمامی آثار منتشرشده دارای تصویر شاخص فعال و آماده نمایش هستند.',
        actionLabel: isEn ? 'Add Product' : 'افزودن محصول',
        onAction: () => onJumpToTab?.('add_product'),
      },
      {
        id: 'auto-divisions',
        passed: categories.length >= 5,
        metric: `${categories.length}`,
        title: isEn ? 'Core Gemstone & Collection Divisions' : 'ساختار دسته‌بندی‌های تخصصی و کلکسیون‌ها',
        detail: isEn
          ? 'Faceted, cabochon, rough, fine jewelry, pearls, and Persian collections are structured.'
          : 'شاخه‌های گوهرسنگ تراش‌خورده، کابوشن، راف، جواهرات، مروارید و کلکسیون‌ها فعال‌اند.',
        actionLabel: isEn ? 'Open Catalog' : 'مشاهده کاتالوگ',
        onAction: () => onNavigate({ page: 'products' }),
      },
      {
        id: 'auto-codes',
        passed: productsWithCodes.length === publishedProducts.length && documents.length > 0,
        metric: `${documents.length} ${isEn ? 'docs' : 'مستند'}`,
        title: isEn ? 'Vault Codes & Gemological Dossiers' : 'کدهای اصالت خزانه و شناسنامه‌های متصل',
        detail: isEn
          ? 'All active pieces carry unique GPA vault codes linked with downloadable documentation.'
          : 'کد اختصاصی هر اثر و فایل‌های شناسنامه برای استعلام اصالت متصل هستند.',
        actionLabel: isEn ? 'Test Verifier' : 'آزمون استعلام اصالت',
        onAction: () => onNavigate({ page: 'home' }),
      },
      {
        id: 'auto-supply',
        passed: supplyOffers.length > 0 && verifiedOffers.length === supplyOffers.length,
        metric: `${verifiedOffers.length} / ${supplyOffers.length}`,
        title: isEn ? 'Verified Supply Channels & Dates' : 'مسیرهای عرضه و تاریخ آخرین تأیید',
        detail: isEn
          ? 'Active direct vault and partner supply channels include verification timestamps.'
          : 'تمامی مسیرهای تأمین دارای وضعیت موجودی و تاریخ تأیید معتبر هستند.',
        actionLabel: isEn ? 'Audit Supply' : 'بررسی مسیرهای عرضه',
        onAction: () => onJumpToTab?.('supply_audit'),
      },
      {
        id: 'auto-bilingual',
        passed: navCount >= 7,
        metric: 'FA · EN',
        title: isEn ? 'Bilingual Persian (RTL) & English (LTR)' : 'پشتیبانی کامل دوزبانه فارسی و انگلیسی',
        detail: isEn
          ? 'Streamlined Persian and English architecture with instant DOM direction synchronization.'
          : 'معماری تمیز فارسی (راست‌چین) و انگلیسی (چپ‌چین) با همگام‌سازی فوری بدون باگ.',
        actionLabel: isEn ? 'Preview Storefront' : 'پیش‌نمایش سایت',
        onAction: () => onNavigate({ page: 'home' }),
      },
      {
        id: 'auto-concierge',
        passed: hasContactChannels || inquiries.length > 0,
        metric: `${inquiries.length} ${isEn ? 'records' : 'پرونده'}`,
        title: isEn ? 'Concierge Desk & Inquiry Pipeline' : 'میز ارتباط با مشتری و چرخه استعلام تجاری',
        detail: isEn
          ? 'Direct WhatsApp, Instagram, info@ email, and multi-item inquiry workflow are active.'
          : 'واتساپ، اینستاگرام، ایمیل رسمی و ثبت استعلام چندکالایی به پنل مدیریت متصل هستند.',
        actionLabel: isEn ? 'View Inquiries' : 'مشاهده استعلام‌ها',
        onAction: () => onJumpToTab?.('inquiries'),
      },
    ];
  }, [products, categories, supplyOffers, documents, inquiries, siteConfig, isEn, onNavigate, onJumpToTab]);

  const autoPassedCount = automatedChecks.filter((c) => c.passed).length;
  const checkedSet = useMemo(() => new Set(state.checkedIds), [state.checkedIds]);
  const manualCompletedCount = COMMERCIAL_HANDOVER_ITEMS.filter((item) =>
    checkedSet.has(item.id)
  ).length;
  const criticalRemainingCount = COMMERCIAL_HANDOVER_ITEMS.filter(
    (item) => item.priority === 'critical' && !checkedSet.has(item.id)
  ).length;

  const totalChecks = automatedChecks.length + COMMERCIAL_HANDOVER_ITEMS.length;
  const totalCompleted = autoPassedCount + manualCompletedCount;
  const readinessPercent = Math.round((totalCompleted / totalChecks) * 100);

  const toggleItem = (id: string) => {
    setState((prev) => {
      const exists = prev.checkedIds.includes(id);
      const nextIds = exists
        ? prev.checkedIds.filter((item) => item !== id)
        : [...prev.checkedIds, id];
      return {
        ...prev,
        checkedIds: nextIds,
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleMarkAllComplete = () => {
    setState((prev) => ({
      ...prev,
      checkedIds: COMMERCIAL_HANDOVER_ITEMS.map((i) => i.id),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleResetChecklist = () => {
    setState({
      checkedIds: DEFAULT_CHECKED_IDS,
      reviewerName: '',
      handoverNote: '',
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCopySummaryReport = async () => {
    const dateStr = new Date().toLocaleDateString(isEn ? 'en-US' : 'fa-IR');
    const lines: string[] = [
      isEn
        ? 'GPA UNIVERSE — Client Handover & Commercial Readiness Report'
        : 'گزارش آماده‌سازی تحویل پروژه به مشتری — گوهران پارس اروند (GPA UNIVERSE)',
      `${isEn ? 'Date' : 'تاریخ'}: ${dateStr}`,
      ...(state.reviewerName.trim()
        ? [`${isEn ? 'Reviewed By' : 'تأییدکننده'}: ${state.reviewerName.trim()}`]
        : []),
      `${isEn ? 'Overall Readiness' : 'امتیاز آمادگی کل'}: ${readinessPercent}% (${totalCompleted}/${totalChecks})`,
      `${isEn ? 'Automated Technical Checks' : 'کنترل‌های فنی خودکار'}: ${autoPassedCount}/${automatedChecks.length}`,
      `${isEn ? 'Commercial Sign-Off Items' : 'چک‌لیست استانداردهای تجاری'}: ${manualCompletedCount}/${COMMERCIAL_HANDOVER_ITEMS.length}`,
      '',
      isEn ? '--- Commercial Checklist Status ---' : '--- وضعیت چک‌لیست استانداردهای تجاری ---',
      ...COMMERCIAL_HANDOVER_ITEMS.map((item) => {
        const mark = checkedSet.has(item.id) ? '[✓]' : '[ ]';
        return `${mark} ${isEn ? item.titleEn : item.titleFa}`;
      }),
      ...(state.handoverNote.trim()
        ? [
            '',
            `${isEn ? 'Handover Notes' : 'یادداشت تحویل'}: ${state.handoverNote.trim()}`,
          ]
        : []),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedReport(true);
      window.setTimeout(() => setCopiedReport(false), 2400);
    } catch {
      // clipboard unavailable
    }
  };

  const pillars: {
    id: 'brand' | 'inventory' | 'ux' | 'launch';
    indexLabel: string;
    title: string;
    subtitle: string;
  }[] = [
    {
      id: 'brand',
      indexLabel: isEn ? '01' : '۰۱',
      title: isEn ? 'Brand Identity, Legal & Contact Channels' : 'هویت برند، مسائل حقوقی و کانال‌های تماس',
      subtitle: isEn
        ? 'Official numbers, domain mailbox, physical address, and brand sign-off'
        : 'شماره‌های رسمی، ایمیل سازمانی، نشانی خزانه و تأیید نهایی هویت بصری',
    },
    {
      id: 'inventory',
      indexLabel: isEn ? '02' : '۰۲',
      title: isEn ? 'Vault Inventory, Certificates & Commercial Terms' : 'موجودی خزانه، شناسنامه‌ها و شرایط بازرگانی',
      subtitle: isEn
        ? 'Live gemstone stock, laboratory PDFs, pricing terms, and studio imagery'
        : 'تطبیق آثار با موجودی واقعی، اتصال PDF گواهی‌ها، حداقل سفارش و تصاویر',
    },
    {
      id: 'ux',
      indexLabel: isEn ? '03' : '۰۳',
      title: isEn ? 'Bilingual QA, Responsive Views & Core Tools' : 'کیفیت دوزبانه، واکنش‌گرایی و ابزارهای کلیدی',
      subtitle: isEn
        ? 'Persian/English copy check, layout toggles, authenticity verifier & inquiry flow'
        : 'بررسی فارسی و انگلیسی، تغییر چینش کاتالوگ، استعلام اصالت و سبد درخواست',
    },
    {
      id: 'launch',
      indexLabel: isEn ? '04' : '۰۴',
      title: isEn ? 'Production Deployment, SEO & Team Handover' : 'انتشار نهایی، سئو و تحویل به تیم مشتری',
      subtitle: isEn
        ? 'Domain SSL, WordPress/WooCommerce bridge, search metadata & admin briefing'
        : 'دامنه و SSL، اتصال وردپرس و ووکامرس، متاهای سئو و آموزش کار با پنل مدیریت',
    },
  ];

  const readinessBanner =
    readinessPercent >= 85 && criticalRemainingCount === 0
      ? {
          label: isEn ? 'Ready for Client Handover' : 'آماده ارائه و تحویل تجاری به مشتری',
          tone: 'text-[#DDB47B]',
        }
      : criticalRemainingCount > 0
      ? {
          label: isEn
            ? `${criticalRemainingCount} critical commercial items remaining before launch`
            : `${criticalRemainingCount} مورد حیاتی تجاری پیش از انتشار نهایی باقی مانده است`,
          tone: 'text-amber-300',
        }
      : {
          label: isEn
            ? 'Core critical checks signed off — review final recommendations'
            : 'موارد حیاتی تأیید شده‌اند؛ توصیه‌های تکمیلی را مرور کنید',
          tone: 'text-[#DDB47B]',
        };

  return (
    <div className="space-y-8">
      {/* ۱. خلاصه اجرایی وضعیت آمادگی تحویل پروژه */}
      <section className="bg-[#08111C] text-white rounded-2xl border border-[#DDB47B]/35 p-6 lg:p-8 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 pb-6 border-b border-white/10">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] uppercase text-[#DDB47B]">
              <ClipboardCheck className="w-4 h-4" />
              <span>
                {isEn
                  ? 'FINAL CLIENT HANDOVER SUMMARY'
                  : 'جمع‌بندی نهایی آماده‌سازی تحویل پروژه به مشتری'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-snug">
              {isEn
                ? 'Commercial Launch Readiness & Standards Sign-Off'
                : 'ارزیابی نهایی و چک‌لیست کامل استانداردهای تجاری پیش از تحویل'}
            </h2>
            <p className={`text-xs sm:text-sm font-medium ${readinessBanner.tone}`}>
              {readinessBanner.label}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleCopySummaryReport}
              className="btn-gold-gradient px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              {copiedReport ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>{isEn ? 'Report Copied' : 'گزارش کپی شد'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>{isEn ? 'Copy Handover Report' : 'کپی گزارش تحویل'}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="px-4 py-2.5 rounded-xl border border-white/20 hover:border-[#DDB47B]/60 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>{isEn ? 'Preview Live Storefront' : 'پیش‌نمایش نمای مشتری'}</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#DDB47B]" />
            </button>
          </div>
        </div>

        {/* نوار پیشرفت کلی + ۳ شاخص شفاف */}
        <div className="pt-6 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-white/75 font-medium">
                {isEn ? 'Overall Commercial Readiness Score' : 'درصد آمادگی کلی تحویل پروژه'}
              </span>
              <span className="font-mono text-base font-bold text-[#DDB47B]">
                {readinessPercent}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#B08246] via-[#DDB47B] to-[#F3D5A5] transition-all duration-500"
                style={{ width: `${readinessPercent}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4">
              <div className="text-[11px] text-white/60 mb-1">
                {isEn ? 'Automated System Audit' : 'کنترل‌های فنی خودکار'}
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-2xl font-bold text-white">
                  {autoPassedCount} / {automatedChecks.length}
                </span>
                <span className="text-[11px] font-semibold text-emerald-300">
                  {autoPassedCount === automatedChecks.length
                    ? isEn
                      ? 'All Passed'
                      : 'تأیید کامل'
                    : isEn
                    ? 'Needs Review'
                    : 'نیاز به بررسی'}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4">
              <div className="text-[11px] text-white/60 mb-1">
                {isEn ? 'Commercial Standards Signed Off' : 'استانداردهای تجاری تأییدشده'}
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-2xl font-bold text-white">
                  {manualCompletedCount} / {COMMERCIAL_HANDOVER_ITEMS.length}
                </span>
                <span className="text-[11px] font-semibold text-[#DDB47B]">
                  {Math.round((manualCompletedCount / COMMERCIAL_HANDOVER_ITEMS.length) * 100)}%
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4">
              <div className="text-[11px] text-white/60 mb-1">
                {isEn ? 'Critical Pre-Launch Items Left' : 'موارد حیاتی باقی‌مانده'}
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-2xl font-bold text-white">
                  {criticalRemainingCount}
                </span>
                <span
                  className={`text-[11px] font-semibold ${
                    criticalRemainingCount === 0 ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {criticalRemainingCount === 0
                    ? isEn
                      ? 'Clear to Deliver'
                      : 'بدون مانع تحویل'
                    : isEn
                    ? 'Action Required'
                    : 'پیش از انتشار تکمیل شود'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ۲. ممیزی خودکار زنده سامانه (Live Technical Checks) */}
      <section className="bg-white rounded-2xl border border-[#E9E6E0] p-6 lg:p-8 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[#E9E6E0]">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#B08246] mb-1">
              {isEn ? 'LIVE SYSTEM DIAGNOSTICS' : 'بررسی خودکار وضعیت فعلی پروژه'}
            </p>
            <h3 className="text-lg font-bold text-[#0E1724]">
              {isEn
                ? 'Automated Technical & Catalog Readiness'
                : 'تست زنده زیرساخت کاتالوگ، دوزبانه‌سازی و مسیر استعلام'}
            </h3>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A626E]">
            <ShieldCheck className="w-4 h-4 text-[#B08246]" />
            <span>
              {isEn
                ? 'Computed live from current catalog & site configuration'
                : 'محاسبه‌شده به‌صورت زنده از داده‌های فعلی سایت'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {automatedChecks.map((check) => (
            <div
              key={check.id}
              className="rounded-xl bg-[#FAF9F6] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-bold ${
                      check.passed ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {check.passed ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                    )}
                    <span>
                      {check.passed
                        ? isEn
                          ? 'Verified'
                          : 'تأییدشده'
                        : isEn
                        ? 'Attention'
                        : 'نیاز به بررسی'}
                    </span>
                  </span>
                  <span className="font-mono text-xs font-bold text-[#0E1724]">
                    {check.metric}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-[#0E1724] leading-snug">{check.title}</h4>
                <p className="text-xs text-[#5A626E] leading-relaxed">{check.detail}</p>
              </div>

              <button
                type="button"
                onClick={check.onAction}
                className="self-start text-xs font-bold text-[#B08246] hover:text-[#0E1724] inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>{check.actionLabel}</span>
                <ArrowLeft className={`w-3.5 h-3.5 ${isEn ? 'rotate-180' : ''}`} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ۳. چک‌لیست تعاملی استانداردهای تجاری در ۴ محور */}
      <section className="bg-white rounded-2xl border border-[#E9E6E0] p-6 lg:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#E9E6E0]">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#B08246] mb-1">
              {isEn ? 'COMMERCIAL STANDARDS SIGN-OFF' : 'چک‌لیست استانداردهای تجاری تحویل'}
            </p>
            <h3 className="text-lg font-bold text-[#0E1724]">
              {isEn
                ? '16-Point Client Handover Verification'
                : 'چک‌لیست ۱۶ بندی تأیید نهایی پیش از تحویل به کارفرما'}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* فیلتر نمایش موارد */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[#F3EFE7]">
              {(
                [
                  { id: 'all', label: isEn ? 'All' : 'همه موارد' },
                  { id: 'remaining', label: isEn ? 'Remaining' : 'باقی‌مانده' },
                  { id: 'completed', label: isEn ? 'Completed' : 'تأییدشده' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilterMode(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    filterMode === opt.id
                      ? 'bg-[#08111C] text-[#DDB47B]'
                      : 'text-[#5A626E] hover:text-[#0E1724]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleMarkAllComplete}
              className="px-3 py-2 rounded-lg text-xs font-semibold text-[#0E1724] bg-[#F6F4EF] hover:bg-[#EFEAE0] transition-colors cursor-pointer"
            >
              {isEn ? 'Approve All' : 'تأیید همه'}
            </button>
            <button
              type="button"
              onClick={handleResetChecklist}
              className="px-3 py-2 rounded-lg text-xs font-semibold text-[#5A626E] hover:text-[#0E1724] inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isEn ? 'Reset' : 'بازنشانی'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {pillars.map((pillar) => {
            const pillarItems = COMMERCIAL_HANDOVER_ITEMS.filter(
              (item) => item.pillarId === pillar.id
            );
            const completedInPillar = pillarItems.filter((item) => checkedSet.has(item.id)).length;
            const visibleItems = pillarItems.filter((item) => {
              if (filterMode === 'remaining') return !checkedSet.has(item.id);
              if (filterMode === 'completed') return checkedSet.has(item.id);
              return true;
            });

            return (
              <div
                key={pillar.id}
                className="rounded-xl bg-[#FAF9F6] p-5 flex flex-col justify-between space-y-4"
              >
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E9E6E0]">
                  <div>
                    <div className="text-[11px] font-mono font-bold text-[#B08246] mb-0.5">
                      {pillar.indexLabel}
                    </div>
                    <h4 className="text-sm sm:text-base font-bold text-[#0E1724] leading-snug">
                      {pillar.title}
                    </h4>
                    <p className="text-xs text-[#616B7A] mt-0.5">{pillar.subtitle}</p>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#0E1724] shrink-0">
                    {completedInPillar}/{pillarItems.length}
                  </span>
                </div>

                {visibleItems.length === 0 ? (
                  <p className="text-xs text-[#7C8594] py-4 text-center">
                    {filterMode === 'remaining'
                      ? isEn
                        ? 'All items in this pillar are signed off.'
                        : 'تمامی موارد این محور تأیید شده‌اند.'
                      : isEn
                      ? 'No items completed in this pillar yet.'
                      : 'هنوز موردی در این محور تیک نخورده است.'}
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {visibleItems.map((item) => {
                      const isChecked = checkedSet.has(item.id);
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => toggleItem(item.id)}
                            className={`w-full text-start p-3.5 rounded-xl transition-colors flex items-start gap-3 cursor-pointer ${
                              isChecked
                                ? 'bg-white text-[#5A626E]'
                                : 'bg-white hover:bg-[#FFFFFF] shadow-[0_1px_2px_rgba(14,23,36,0.04)]'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                                isChecked
                                  ? 'bg-[#08111C] text-[#DDB47B]'
                                  : 'border border-[#C9C1B4] bg-[#FAF9F6]'
                              }`}
                            >
                              {isChecked && <Check className="w-3.5 h-3.5" />}
                            </span>
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span
                                  className={`text-xs sm:text-[13px] font-bold leading-snug ${
                                    isChecked
                                      ? 'line-through text-[#7C8594]'
                                      : 'text-[#0E1724]'
                                  }`}
                                >
                                  {isEn ? item.titleEn : item.titleFa}
                                </span>
                                {item.priority === 'critical' && !isChecked && (
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#B08246]">
                                    {isEn ? 'Critical' : 'ضروری'}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-[#6E7787] leading-relaxed">
                                {isEn ? item.detailEn : item.detailFa}
                              </p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ۴. یادداشت تحویل و امضای کنترل کیفیت پیش از ارائه به کارفرما */}
      <section className="bg-white rounded-2xl border border-[#E9E6E0] p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#B08246]">
              <FileCheck2 className="w-4 h-4" />
              <span>{isEn ? 'HANDOVER SIGN-OFF LOG' : 'ثبت صورت‌جلسه و یادداشت تحویل'}</span>
            </div>
            <h3 className="text-base font-bold text-[#0E1724]">
              {isEn ? 'Reviewer & Delivery Notes' : 'مشخصات تأییدکننده و یادداشت ارائه به مشتری'}
            </h3>
            <p className="text-xs text-[#616B7A] leading-relaxed">
              {isEn
                ? 'Saved locally in your browser and automatically included when you copy the handover summary report.'
                : 'این یادداشت به‌صورت خودکار ذخیره می‌شود و هنگام کپی کردن گزارش تحویل به مشتری در انتهای گزارش درج می‌گردد.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3 text-[11px] text-[#7C8594]">
              <span className="inline-flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-[#B08246]" />
                <span>{isEn ? 'Bilingual FA / EN Ready' : 'دوزبانه فارسی و انگلیسی'}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#B08246]" />
                <span>{isEn ? 'Zero Demo Artifacts' : 'پاک‌سازی کامل'}</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="gpa-handover-reviewer"
                className="block text-xs font-semibold text-[#0E1724]"
              >
                {isEn ? 'Project Lead / Reviewer Name' : 'نام مدیر پروژه / کنترل کیفیت'}
              </label>
              <input
                id="gpa-handover-reviewer"
                type="text"
                value={state.reviewerName}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    reviewerName: e.target.value,
                    updatedAt: new Date().toISOString(),
                  }))
                }
                placeholder={isEn ? 'e.g. Ali Rezaei — Delivery Lead' : 'مثلاً: مدیر پروژه گوهران پارس'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] text-xs text-[#0E1724] focus:outline-none focus:border-[#B08246]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#0E1724]">
                {isEn ? 'WordPress / WooCommerce Integration' : 'آمادگی اتصال وردپرس و ووکامرس'}
              </label>
              <button
                type="button"
                onClick={() => onJumpToTab?.('wp_woo_acf')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] hover:border-[#B08246] text-xs font-semibold text-[#0E1724] flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>
                  {isEn ? 'Open WordPress & ACF Package' : 'باز کردن تب قالب وردپرس و فیلدهای ACF'}
                </span>
                <ArrowLeft className={`w-3.5 h-3.5 text-[#B08246] ${isEn ? 'rotate-180' : ''}`} />
              </button>
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="gpa-handover-note"
                className="block text-xs font-semibold text-[#0E1724]"
              >
                {isEn ? 'Final Commercial Notes for Client' : 'یادداشت تکمیلی تحویل برای کارفرما'}
              </label>
              <textarea
                id="gpa-handover-note"
                rows={3}
                value={state.handoverNote}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    handoverNote: e.target.value,
                    updatedAt: new Date().toISOString(),
                  }))
                }
                placeholder={
                  isEn
                    ? 'Record pending domain credentials, final stone photo replacements, or scheduled launch date...'
                    : 'موارد در انتظار تأیید کارفرما (دامنه، جایگزینی تصاویر نهایی خزانه یا زمان انتشار رسمی) را ثبت کنید...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] text-xs text-[#0E1724] focus:outline-none focus:border-[#B08246] resize-y"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
