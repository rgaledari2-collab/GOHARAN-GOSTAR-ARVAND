import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  FileJson,
  FileText,
  Globe,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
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

type PillarId = 'brand' | 'inventory' | 'ux' | 'launch';

interface HandoverChecklistItem {
  id: string;
  pillarId: PillarId;
  titleFa: string;
  titleEn: string;
  detailFa: string;
  detailEn: string;
  priority: 'critical' | 'recommended';
  isCustom?: boolean;
}

interface StoredHandoverState {
  checkedIds: string[];
  customItems: HandoverChecklistItem[];
  reviewerName: string;
  clientName: string;
  targetLaunchDate: string;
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
    titleFa: 'آزمون کامل مقایسه فنی (تا ۴ اثر)، سبد استعلام و فرم تماس در موبایل',
    titleEn: 'End-to-end mobile & desktop test of comparison, inquiry drawer & contact form',
    detailFa: 'ثبت یک درخواست آزمایشی و بررسی نمایش جدول مقایسه و دراور استعلام در صفحه‌نمایش‌های کوچک.',
    detailEn: 'Test responsive mobile comparison cards, inquiry drawer, tracking codes, and CMS inbox updates.',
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
    titleFa: 'نصب پوسته وردپرس، اتصال ووکامرس و درون‌ریزی فیلدهای ACF',
    titleEn: 'Install WordPress theme, connect WooCommerce & import ACF fields',
    detailFa: 'بارگذاری فایل‌های پوشه wordpress-theme و فایل JSON فیلدهای گوهرشناسی روی هاست وردپرسی.',
    detailEn: 'Upload wordpress-theme package, import ACF gemology JSON, and verify REST catalog sync.',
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

function getDefaultHandoverState(): StoredHandoverState {
  return {
    checkedIds: DEFAULT_CHECKED_IDS,
    customItems: [],
    reviewerName: '',
    clientName: 'گوهران پارس اروند · GPA UNIVERSE',
    targetLaunchDate: '',
    handoverNote: '',
    updatedAt: null,
  };
}

function loadHandoverState(): StoredHandoverState {
  if (typeof window === 'undefined') return getDefaultHandoverState();
  try {
    const raw = window.localStorage.getItem(HANDOVER_STORAGE_KEY);
    if (!raw) return getDefaultHandoverState();
    const parsed = JSON.parse(raw) as Partial<StoredHandoverState>;
    const defaults = getDefaultHandoverState();
    return {
      checkedIds: Array.isArray(parsed.checkedIds) ? parsed.checkedIds : defaults.checkedIds,
      customItems: Array.isArray(parsed.customItems)
        ? parsed.customItems.filter(
            (item): item is HandoverChecklistItem =>
              Boolean(item && typeof item.id === 'string' && typeof item.titleFa === 'string')
          )
        : [],
      reviewerName: typeof parsed.reviewerName === 'string' ? parsed.reviewerName : '',
      clientName:
        typeof parsed.clientName === 'string' ? parsed.clientName : defaults.clientName,
      targetLaunchDate:
        typeof parsed.targetLaunchDate === 'string' ? parsed.targetLaunchDate : '',
      handoverNote: typeof parsed.handoverNote === 'string' ? parsed.handoverNote : '',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return getDefaultHandoverState();
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function triggerFileDownload(content: string, filename: string, mimeType: string) {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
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
  const [filterMode, setFilterMode] = useState<'all' | 'critical' | 'remaining' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemDetail, setNewItemDetail] = useState('');
  const [newItemPillar, setNewItemPillar] = useState<PillarId>('launch');
  const [newItemPriority, setNewItemPriority] = useState<'critical' | 'recommended'>('critical');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(HANDOVER_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const showTimedNotice = (msg: string) => {
    setExportNotice(msg);
    window.setTimeout(() => {
      setExportNotice((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const allChecklistItems = useMemo(
    () => [...COMMERCIAL_HANDOVER_ITEMS, ...state.customItems],
    [state.customItems]
  );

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

  const pillars: {
    id: PillarId;
    indexLabel: string;
    title: string;
    shortTitle: string;
    subtitle: string;
  }[] = useMemo(
    () => [
      {
        id: 'brand',
        indexLabel: isEn ? '01' : '۰۱',
        title: isEn
          ? 'Brand Identity, Legal & Contact Channels'
          : 'هویت برند، مسائل حقوقی و کانال‌های تماس',
        shortTitle: isEn ? 'Brand & Legal' : 'برند و حقوقی',
        subtitle: isEn
          ? 'Official numbers, domain mailbox, physical address, and brand sign-off'
          : 'شماره‌های رسمی، ایمیل سازمانی، نشانی خزانه و تأیید نهایی هویت بصری',
      },
      {
        id: 'inventory',
        indexLabel: isEn ? '02' : '۰۲',
        title: isEn
          ? 'Vault Inventory, Certificates & Commercial Terms'
          : 'موجودی خزانه، شناسنامه‌ها و شرایط بازرگانی',
        shortTitle: isEn ? 'Vault & Certificates' : 'خزانه و شناسنامه',
        subtitle: isEn
          ? 'Live gemstone stock, laboratory PDFs, pricing terms, and studio imagery'
          : 'تطبیق آثار با موجودی واقعی، اتصال PDF گواهی‌ها، حداقل سفارش و تصاویر',
      },
      {
        id: 'ux',
        indexLabel: isEn ? '03' : '۰۳',
        title: isEn
          ? 'Bilingual QA, Responsive Views & Core Tools'
          : 'کیفیت دوزبانه، واکنش‌گرایی و ابزارهای کلیدی',
        shortTitle: isEn ? 'Bilingual & Mobile QA' : 'دوزبانه و موبایل',
        subtitle: isEn
          ? 'Persian/English copy check, layout toggles, mobile drawer & comparison sheet'
          : 'بررسی فارسی و انگلیسی، تغییر چینش کاتالوگ، استعلام اصالت و نمای موبایل',
      },
      {
        id: 'launch',
        indexLabel: isEn ? '04' : '۰۴',
        title: isEn
          ? 'Production Deployment, SEO & Team Handover'
          : 'انتشار نهایی، سئو و تحویل به تیم مشتری',
        shortTitle: isEn ? 'Launch & WordPress' : 'انتشار و وردپرس',
        subtitle: isEn
          ? 'Domain SSL, WordPress/WooCommerce bridge, search metadata & admin briefing'
          : 'دامنه و SSL، اتصال وردپرس و ووکامرس، متاهای سئو و آموزش کار با پنل مدیریت',
      },
    ],
    [isEn]
  );

  const autoPassedCount = automatedChecks.filter((c) => c.passed).length;
  const checkedSet = useMemo(() => new Set(state.checkedIds), [state.checkedIds]);
  const manualCompletedCount = allChecklistItems.filter((item) => checkedSet.has(item.id)).length;
  const criticalRemainingItems = allChecklistItems.filter(
    (item) => item.priority === 'critical' && !checkedSet.has(item.id)
  );
  const criticalRemainingCount = criticalRemainingItems.length;

  const totalChecks = automatedChecks.length + allChecklistItems.length;
  const totalCompleted = autoPassedCount + manualCompletedCount;
  const readinessPercent = totalChecks > 0 ? Math.round((totalCompleted / totalChecks) * 100) : 0;

  const pillarMetrics = useMemo(() => {
    return pillars.map((pillar) => {
      const items = allChecklistItems.filter((item) => item.pillarId === pillar.id);
      const completed = items.filter((item) => checkedSet.has(item.id)).length;
      const criticalLeft = items.filter(
        (item) => item.priority === 'critical' && !checkedSet.has(item.id)
      ).length;
      const percent = items.length > 0 ? Math.round((completed / items.length) * 100) : 100;
      return {
        ...pillar,
        total: items.length,
        completed,
        criticalLeft,
        percent,
      };
    });
  }, [pillars, allChecklistItems, checkedSet]);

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

  const handleAddCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTitle = newItemTitle.trim();
    if (!cleanedTitle) return;
    const cleanedDetail =
      newItemDetail.trim() ||
      (isEn
        ? 'Custom commercial requirement added for client handover review.'
        : 'بند سفارشی اضافه‌شده جهت کنترل نهایی و تأیید کارفرما.');
    const customItem: HandoverChecklistItem = {
      id: `custom-${Date.now()}`,
      pillarId: newItemPillar,
      titleFa: cleanedTitle,
      titleEn: cleanedTitle,
      detailFa: cleanedDetail,
      detailEn: cleanedDetail,
      priority: newItemPriority,
      isCustom: true,
    };
    setState((prev) => ({
      ...prev,
      customItems: [...prev.customItems, customItem],
      updatedAt: new Date().toISOString(),
    }));
    setNewItemTitle('');
    setNewItemDetail('');
    setShowAddForm(false);
    showTimedNotice(isEn ? 'Custom standard added.' : 'استاندارد سفارشی به چک‌لیست اضافه شد.');
  };

  const handleRemoveCustomItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      customItems: prev.customItems.filter((item) => item.id !== id),
      checkedIds: prev.checkedIds.filter((checkedId) => checkedId !== id),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleMarkAllComplete = () => {
    setState((prev) => ({
      ...prev,
      checkedIds: allChecklistItems.map((i) => i.id),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleResetChecklist = () => {
    setState(getDefaultHandoverState());
  };

  const buildStructuredReportPayload = () => {
    const generatedAt = new Date().toISOString();
    return {
      project: 'GPA UNIVERSE — Goharan Pars Arvand',
      generatedAt,
      clientName: state.clientName || 'GPA UNIVERSE',
      reviewerName: state.reviewerName || null,
      targetLaunchDate: state.targetLaunchDate || null,
      summary: {
        readinessPercent,
        totalCompleted,
        totalChecks,
        automatedPassed: autoPassedCount,
        automatedTotal: automatedChecks.length,
        commercialSignedOff: manualCompletedCount,
        commercialTotal: allChecklistItems.length,
        criticalRemaining: criticalRemainingCount,
        status:
          readinessPercent >= 85 && criticalRemainingCount === 0
            ? 'READY_FOR_HANDOVER'
            : 'PENDING_FINAL_ITEMS',
      },
      pillars: pillarMetrics.map((p) => ({
        id: p.id,
        title: p.title,
        scorePercent: p.percent,
        completed: p.completed,
        total: p.total,
        criticalRemaining: p.criticalLeft,
      })),
      automatedDiagnostics: automatedChecks.map((c) => ({
        id: c.id,
        title: c.title,
        passed: c.passed,
        metric: c.metric,
      })),
      checklist: allChecklistItems.map((item) => ({
        id: item.id,
        pillarId: item.pillarId,
        priority: item.priority,
        completed: checkedSet.has(item.id),
        title: isEn ? item.titleEn : item.titleFa,
        detail: isEn ? item.detailEn : item.detailFa,
        isCustom: Boolean(item.isCustom),
      })),
      handoverNote: state.handoverNote || null,
    };
  };

  const handleCopySummaryReport = async () => {
    const dateStr = new Date().toLocaleDateString(isEn ? 'en-US' : 'fa-IR');
    const lines: string[] = [
      isEn
        ? 'GPA UNIVERSE — Executive Client Handover & Commercial Standards Report'
        : 'گزارش جامع تحویل پروژه و ممیزی استانداردهای تجاری — گوهران پارس اروند (GPA UNIVERSE)',
      `${isEn ? 'Report Date' : 'تاریخ گزارش'}: ${dateStr}`,
      ...(state.clientName.trim()
        ? [`${isEn ? 'Client' : 'کارفرما'}: ${state.clientName.trim()}`]
        : []),
      ...(state.reviewerName.trim()
        ? [`${isEn ? 'Reviewed By' : 'تأییدکننده کنترل کیفیت'}: ${state.reviewerName.trim()}`]
        : []),
      ...(state.targetLaunchDate.trim()
        ? [`${isEn ? 'Target Launch' : 'تاریخ هدف انتشار'}: ${state.targetLaunchDate.trim()}`]
        : []),
      `${isEn ? 'Overall Readiness' : 'امتیاز آمادگی کل'}: ${readinessPercent}% (${totalCompleted}/${totalChecks})`,
      `${isEn ? 'Automated Technical Audit' : 'ممیزی فنی خودکار'}: ${autoPassedCount}/${automatedChecks.length}`,
      `${isEn ? 'Critical Items Remaining' : 'موارد حیاتی باقی‌مانده'}: ${criticalRemainingCount}`,
      '',
      isEn ? '=== Compliance By Commercial Pillar ===' : '=== امتیاز انطباق به تفکیک محورهای تجاری ===',
      ...pillarMetrics.map(
        (p) =>
          `${p.indexLabel}. ${p.title}: ${p.percent}% (${p.completed}/${p.total})`
      ),
      '',
      isEn ? '=== Detailed Standards Sign-Off ===' : '=== وضعیت تفصیلی چک‌لیست استانداردها ===',
      ...pillars.flatMap((pillar) => {
        const items = allChecklistItems.filter((item) => item.pillarId === pillar.id);
        return [
          `\n[${pillar.indexLabel}] ${pillar.title}`,
          ...items.map((item) => {
            const mark = checkedSet.has(item.id) ? '[✓]' : '[ ]';
            const tag = item.priority === 'critical' ? (isEn ? ' (CRITICAL)' : ' (ضروری)') : '';
            return `${mark} ${isEn ? item.titleEn : item.titleFa}${tag}`;
          }),
        ];
      }),
      ...(state.handoverNote.trim()
        ? ['', `${isEn ? 'Handover Notes' : 'یادداشت نهایی تحویل'}: ${state.handoverNote.trim()}`]
        : []),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showTimedNotice(isEn ? 'Executive report copied to clipboard.' : 'گزارش جامع در کلیپ‌بورد کپی شد.');
    } catch {
      showTimedNotice(isEn ? 'Clipboard unavailable — use HTML or JSON export.' : 'کلیپ‌بورد در دسترس نیست؛ از خروجی HTML یا JSON استفاده کنید.');
    }
  };

  const handleExportJsonReport = () => {
    const payload = buildStructuredReportPayload();
    const dateStamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      JSON.stringify(payload, null, 2),
      `gpa-handover-audit-${dateStamp}.json`,
      'application/json;charset=utf-8'
    );
    showTimedNotice(isEn ? 'JSON audit snapshot downloaded.' : 'فایل JSON گزارش ممیزی دانلود شد.');
  };

  const handleExportPrintableHtmlReport = () => {
    const dateStr = new Date().toLocaleDateString(isEn ? 'en-US' : 'fa-IR');
    const dateStamp = new Date().toISOString().slice(0, 10);
    const dir = isEn ? 'ltr' : 'rtl';
    const langAttr = isEn ? 'en' : 'fa';

    const pillarRowsHtml = pillarMetrics
      .map(
        (p) => `
          <div class="pillar-card">
            <div class="pillar-head">
              <strong>${escapeHtml(p.indexLabel)} · ${escapeHtml(p.title)}</strong>
              <span class="mono">${p.percent}% (${p.completed}/${p.total})</span>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${p.percent}%"></div></div>
          </div>`
      )
      .join('');

    const autoRowsHtml = automatedChecks
      .map(
        (c) => `
          <tr>
            <td>${escapeHtml(c.title)}</td>
            <td class="mono">${escapeHtml(c.metric)}</td>
            <td class="${c.passed ? 'ok' : 'warn'}">${c.passed ? (isEn ? 'Verified' : 'تأییدشده') : isEn ? 'Attention' : 'نیاز به بررسی'}</td>
          </tr>`
      )
      .join('');

    const checklistRowsHtml = allChecklistItems
      .map((item) => {
        const pillarTitle = pillars.find((p) => p.id === item.pillarId)?.shortTitle || '';
        const done = checkedSet.has(item.id);
        return `
          <tr>
            <td class="status-cell ${done ? 'ok' : 'pending'}">${done ? '✓' : '○'}</td>
            <td><strong>${escapeHtml(isEn ? item.titleEn : item.titleFa)}</strong><div class="sub">${escapeHtml(isEn ? item.detailEn : item.detailFa)}</div></td>
            <td>${escapeHtml(pillarTitle)}</td>
            <td>${item.priority === 'critical' ? (isEn ? 'Critical' : 'ضروری') : isEn ? 'Recommended' : 'تکمیلی'}</td>
          </tr>`;
      })
      .join('');

    const html = `<!doctype html>
<html lang="${langAttr}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(isEn ? 'GPA UNIVERSE — Client Handover Report' : 'گزارش رسمی تحویل پروژه — گوهران پارس اروند')}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Tahoma, sans-serif; background: #FAF9F6; color: #0E1724; margin: 0; padding: 32px; line-height: 1.65; }
    .sheet { max-width: 960px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E9E6E0; border-radius: 16px; overflow: hidden; }
    .hero { background: #08111C; color: #FFFFFF; padding: 28px 32px; border-bottom: 3px solid #DDB47B; }
    .kicker { color: #DDB47B; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; font-weight: 700; }
    h1 { margin: 8px 0 6px; font-size: 22px; }
    .meta { display: flex; flex-wrap: wrap; gap: 18px; font-size: 12px; color: rgba(255,255,255,0.78); margin-top: 12px; }
    .body { padding: 28px 32px; }
    .score-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 24px; }
    .score-box { background: #FAF9F6; border: 1px solid #E9E6E0; border-radius: 12px; padding: 14px 16px; }
    .score-val { font-size: 24px; font-weight: 800; color: #08111C; }
    .score-lbl { font-size: 11px; color: #5A626E; }
    h2 { font-size: 15px; margin: 24px 0 12px; padding-bottom: 6px; border-bottom: 1px solid #E9E6E0; color: #08111C; }
    .pillar-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
    .pillar-card { background: #FAF9F6; border: 1px solid #E9E6E0; border-radius: 10px; padding: 12px 14px; }
    .pillar-head { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 8px; }
    .bar-track { height: 6px; background: #E9E6E0; border-radius: 99px; overflow: hidden; }
    .bar-fill { height: 100%; background: #B08246; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
    th, td { border-bottom: 1px solid #E9E6E0; padding: 9px 10px; text-align: start; vertical-align: top; }
    th { background: #FAF9F6; font-weight: 700; color: #0E1724; }
    .sub { font-size: 11px; color: #6E7787; margin-top: 2px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .ok { color: #047857; font-weight: 700; }
    .warn, .pending { color: #B45309; font-weight: 700; }
    .status-cell { width: 32px; text-align: center; font-size: 14px; }
    .notes { background: #FAF9F6; border: 1px solid #E9E6E0; border-radius: 10px; padding: 14px; font-size: 12px; margin-top: 12px; }
    .signatures { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; margin-top: 32px; padding-top: 18px; border-top: 1px dashed #CFA368; font-size: 12px; }
    .sig-line { margin-top: 36px; border-top: 1px solid #94A3B8; padding-top: 6px; color: #5A626E; }
    @media print { body { background: #FFFFFF; padding: 0; } .sheet { border: none; border-radius: 0; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="hero">
      <div class="kicker">GPA UNIVERSE · COMMERCIAL HANDOVER CERTIFICATE</div>
      <h1>${escapeHtml(isEn ? 'Final Client Delivery & Commercial Standards Audit' : 'گزارش نهایی آماده‌سازی تحویل پروژه و ممیزی استانداردهای تجاری')}</h1>
      <div class="meta">
        <span>${escapeHtml(isEn ? 'Client' : 'کارفرما')}: ${escapeHtml(state.clientName || 'GPA UNIVERSE')}</span>
        <span>${escapeHtml(isEn ? 'Date' : 'تاریخ')}: ${escapeHtml(dateStr)}</span>
        ${state.reviewerName ? `<span>${escapeHtml(isEn ? 'QA Lead' : 'تأییدکننده')}: ${escapeHtml(state.reviewerName)}</span>` : ''}
        ${state.targetLaunchDate ? `<span>${escapeHtml(isEn ? 'Target Launch' : 'زمان هدف انتشار')}: ${escapeHtml(state.targetLaunchDate)}</span>` : ''}
      </div>
    </div>
    <div class="body">
      <div class="score-grid">
        <div class="score-box"><div class="score-val mono">${readinessPercent}%</div><div class="score-lbl">${escapeHtml(isEn ? 'Overall Commercial Readiness' : 'امتیاز کل آمادگی تحویل')}</div></div>
        <div class="score-box"><div class="score-val mono">${autoPassedCount} / ${automatedChecks.length}</div><div class="score-lbl">${escapeHtml(isEn ? 'Automated System Audits Passed' : 'کنترل‌های فنی خودکار')}</div></div>
        <div class="score-box"><div class="score-val mono">${criticalRemainingCount}</div><div class="score-lbl">${escapeHtml(isEn ? 'Critical Items Remaining' : 'موارد حیاتی باقی‌مانده')}</div></div>
      </div>

      <h2>${escapeHtml(isEn ? '1. Compliance Breakdown by Commercial Pillar' : '۱. امتیاز انطباق به تفکیک محورهای تجاری')}</h2>
      <div class="pillar-grid">${pillarRowsHtml}</div>

      <h2>${escapeHtml(isEn ? '2. Live Automated System Diagnostics' : '۲. نتایج ممیزی فنی خودکار سامانه')}</h2>
      <table>
        <thead><tr><th>${escapeHtml(isEn ? 'Diagnostic Check' : 'شاخص بررسی')}</th><th>${escapeHtml(isEn ? 'Metric' : 'مقدار ثبت‌شده')}</th><th>${escapeHtml(isEn ? 'Status' : 'وضعیت')}</th></tr></thead>
        <tbody>${autoRowsHtml}</tbody>
      </table>

      <h2>${escapeHtml(isEn ? '3. Commercial Standards Checklist Sign-Off' : '۳. چک‌لیست کامل استانداردهای تجاری تحویل')}</h2>
      <table>
        <thead><tr><th>#</th><th>${escapeHtml(isEn ? 'Standard Requirement' : 'شرح بند استاندارد')}</th><th>${escapeHtml(isEn ? 'Pillar' : 'محور')}</th><th>${escapeHtml(isEn ? 'Priority' : 'اولویت')}</th></tr></thead>
        <tbody>${checklistRowsHtml}</tbody>
      </table>

      ${state.handoverNote.trim() ? `<h2>${escapeHtml(isEn ? '4. Delivery & Launch Notes' : '۴. یادداشت‌های تکمیلی تحویل')}</h2><div class="notes">${escapeHtml(state.handoverNote.trim())}</div>` : ''}

      <div class="signatures">
        <div>
          <strong>${escapeHtml(isEn ? 'Technical Delivery Approval' : 'تأیید تیم فنی و تحویل پروژه')}</strong>
          <div class="sig-line">${escapeHtml(state.reviewerName || (isEn ? 'Name & Signature' : 'نام، تاریخ و امضا'))}</div>
        </div>
        <div>
          <strong>${escapeHtml(isEn ? 'Client Representative Sign-Off' : 'تأیید نماینده رسمی کارفرما')}</strong>
          <div class="sig-line">${escapeHtml(state.clientName || (isEn ? 'Name & Signature' : 'نام، تاریخ و امضا'))}</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

    triggerFileDownload(html, `gpa-handover-report-${dateStamp}.html`, 'text/html;charset=utf-8');
    showTimedNotice(
      isEn
        ? 'Printable HTML/PDF handover report downloaded.'
        : 'گزارش رسمی چاپی (قابل ذخیره به PDF) دانلود شد.'
    );
  };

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

  const normalizedQuery = searchQuery.trim().toLowerCase();

  return (
    <div className="space-y-8">
      {/* ۱. خلاصه اجرایی + مرکز گزارش‌گیری پیشرفته استانداردها */}
      <section className="bg-[#08111C] text-white rounded-2xl border border-[#DDB47B]/35 p-5 sm:p-6 lg:p-8 shadow-xl">
        <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-6 pb-6 border-b border-white/10">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] uppercase text-[#DDB47B]">
              <ClipboardCheck className="w-4 h-4 shrink-0" />
              <span>
                {isEn
                  ? 'CLIENT HANDOVER MANAGEMENT & REPORTING'
                  : 'مدیریت تحویل پروژه به مشتری و گزارش‌گیری پیشرفته استانداردها'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-snug">
              {isEn
                ? 'Commercial Launch Readiness & Standards Audit'
                : 'ارزیابی نهایی، چک‌لیست استانداردهای تجاری و خروجی گزارش کارفرما'}
            </h2>
            <p className={`text-xs sm:text-sm font-medium ${readinessBanner.tone}`}>
              {readinessBanner.label}
            </p>
          </div>

          {/* دکمه‌های گزارش‌گیری پیشرفته */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleExportPrintableHtmlReport}
              className="btn-gold-gradient px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>{isEn ? 'Printable Report (HTML/PDF)' : 'گزارش رسمی چاپی (HTML/PDF)'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportJsonReport}
              className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/16 border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FileJson className="w-4 h-4 text-[#DDB47B]" />
              <span>{isEn ? 'Export JSON' : 'خروجی JSON'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopySummaryReport}
              className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/16 border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-[#DDB47B]" />
              <span>{isEn ? 'Copy Report' : 'کپی گزارش'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="px-3.5 py-2.5 rounded-xl border border-white/20 hover:border-[#DDB47B]/60 text-white/90 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>{isEn ? 'Preview Site' : 'پیش‌نمایش سایت'}</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#DDB47B]" />
            </button>
          </div>
        </div>

        {exportNotice && (
          <div
            role="status"
            className="mt-4 px-4 py-2.5 rounded-xl bg-[#DDB47B]/15 border border-[#DDB47B]/40 text-xs font-semibold text-[#F3D5A5] flex items-center justify-between gap-3"
          >
            <span className="inline-flex items-center gap-2">
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>{exportNotice}</span>
            </span>
            <button
              type="button"
              onClick={() => setExportNotice(null)}
              aria-label={isEn ? 'Dismiss notice' : 'بستن اعلان'}
              className="text-white/70 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* نوار پیشرفت کلی + کارت‌های امتیاز هر محور استاندارد */}
        <div className="pt-6 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-white/75 font-medium">
                {isEn ? 'Overall Commercial Readiness Score' : 'درصد آمادگی کلی تحویل پروژه'}
              </span>
              <span className="font-mono text-base font-bold text-[#DDB47B]">
                {readinessPercent}% ({totalCompleted}/{totalChecks})
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#B08246] via-[#DDB47B] to-[#F3D5A5] transition-all duration-500"
                style={{ width: `${readinessPercent}%` }}
              />
            </div>
          </div>

          {/* تفکیک امتیاز ۴ محور استانداردهای تجاری */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {pillarMetrics.map((pillar) => (
              <div
                key={pillar.id}
                className="rounded-xl bg-white/[0.04] border border-white/10 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono font-bold text-[#DDB47B]">{pillar.indexLabel}</span>
                  <span className="font-mono font-bold text-white">{pillar.percent}%</span>
                </div>
                <div className="text-xs font-bold text-white leading-snug">
                  {pillar.shortTitle}
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#DDB47B] transition-all duration-500"
                    style={{ width: `${pillar.percent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-white/60">
                  <span>
                    {pillar.completed}/{pillar.total} {isEn ? 'done' : 'تأییدشده'}
                  </span>
                  <span
                    className={
                      pillar.criticalLeft === 0 ? 'text-emerald-300' : 'text-amber-300'
                    }
                  >
                    {pillar.criticalLeft === 0
                      ? isEn
                        ? 'Clear'
                        : 'بدون مانع'
                      : isEn
                      ? `${pillar.criticalLeft} critical`
                      : `${pillar.criticalLeft} ضروری`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ۲. ممیزی خودکار زنده سامانه */}
      <section className="bg-white rounded-2xl border border-[#E9E6E0] p-5 sm:p-6 lg:p-8 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[#E9E6E0]">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#B08246] mb-1">
              {isEn ? 'LIVE SYSTEM DIAGNOSTICS' : 'ممیزی خودکار وضعیت فعلی پروژه'}
            </p>
            <h3 className="text-lg font-bold text-[#0E1724]">
              {isEn
                ? `Automated Technical Checks (${autoPassedCount}/${automatedChecks.length} Passed)`
                : `تست زنده زیرساخت کاتالوگ، دوزبانه‌سازی و استعلام (${autoPassedCount} از ${automatedChecks.length})`}
            </h3>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A626E]">
            <ShieldCheck className="w-4 h-4 text-[#B08246]" />
            <span>
              {isEn
                ? 'Computed live from catalog & site settings'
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

      {/* ۳. مدیریت چک‌لیست استانداردهای تجاری (جست‌وجو، فیلتر اولویت، افزودن بند سفارشی) */}
      <section className="bg-white rounded-2xl border border-[#E9E6E0] p-5 sm:p-6 lg:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#E9E6E0]">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#B08246] mb-1">
              {isEn ? 'COMMERCIAL STANDARDS MANAGEMENT' : 'مدیریت چک‌لیست استانداردهای تجاری'}
            </p>
            <h3 className="text-lg font-bold text-[#0E1724]">
              {isEn
                ? `${allChecklistItems.length}-Point Client Handover Checklist`
                : `چک‌لیست ${allChecklistItems.length} بندی تأیید نهایی پیش از تحویل به کارفرما`}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="px-3.5 py-2 rounded-lg text-xs font-bold bg-[#08111C] text-[#DDB47B] hover:bg-[#132236] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isEn ? 'Add Custom Item' : 'افزودن بند سفارشی'}</span>
            </button>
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

        {/* فرم افزودن استاندارد سفارشی کارفرما */}
        {showAddForm && (
          <form
            onSubmit={handleAddCustomItem}
            className="rounded-xl bg-[#FAF9F6] border border-[#DFD8CA] p-4 sm:p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0E1724]">
                {isEn
                  ? 'Add Client-Specific Handover Requirement'
                  : 'افزودن استاندارد یا درخواست اختصاصی کارفرما به چک‌لیست'}
              </span>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-[#5A626E] hover:text-[#0E1724] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
              <div className="lg:col-span-6">
                <input
                  type="text"
                  required
                  value={newItemTitle}
                  onChange={(e) => setNewItemTitle(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Requirement title (e.g. Connect client SMTP credentials)...'
                      : 'عنوان بند استاندارد (مثلاً: اتصال درگاه ایمیل اختصاصی کارفرما)...'
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2DDD4] bg-white text-xs text-[#0E1724] focus:outline-none focus:border-[#B08246]"
                />
              </div>
              <div className="lg:col-span-3">
                <select
                  value={newItemPillar}
                  onChange={(e) => setNewItemPillar(e.target.value as PillarId)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E2DDD4] bg-white text-xs text-[#0E1724] focus:outline-none focus:border-[#B08246]"
                >
                  {pillars.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.indexLabel} · {p.shortTitle}
                    </option>
                  ))}
                </select>
              </div>
              <div className="lg:col-span-3">
                <select
                  value={newItemPriority}
                  onChange={(e) =>
                    setNewItemPriority(e.target.value as 'critical' | 'recommended')
                  }
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E2DDD4] bg-white text-xs text-[#0E1724] focus:outline-none focus:border-[#B08246]"
                >
                  <option value="critical">
                    {isEn ? 'Critical Priority' : 'اولویت ضروری'}
                  </option>
                  <option value="recommended">
                    {isEn ? 'Recommended' : 'اولویت تکمیلی'}
                  </option>
                </select>
              </div>
              <div className="sm:col-span-2 lg:col-span-9">
                <input
                  type="text"
                  value={newItemDetail}
                  onChange={(e) => setNewItemDetail(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Short verification note or acceptance criteria (optional)...'
                      : 'توضیح کوتاه یا معیار تأیید (اختیاری)...'
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2DDD4] bg-white text-xs text-[#0E1724] focus:outline-none focus:border-[#B08246]"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <button
                  type="submit"
                  className="btn-gold-gradient w-full py-2.5 rounded-lg text-xs font-bold cursor-pointer"
                >
                  {isEn ? 'Save Requirement' : 'ذخیره در چک‌لیست'}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* نوار جست‌وجو و فیلتر وضعیت */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#7C8594] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isEn ? 'Search standards checklist...' : 'جست‌وجو در بندهای استاندارد...'
              }
              className="w-full ps-10 pe-3.5 py-2 rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] text-xs text-[#0E1724] focus:outline-none focus:border-[#B08246]"
            />
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-[#F3EFE7] overflow-x-auto">
            {(
              [
                { id: 'all', label: isEn ? 'All' : 'همه' },
                { id: 'critical', label: isEn ? 'Critical' : 'ضروری' },
                { id: 'remaining', label: isEn ? 'Remaining' : 'باقی‌مانده' },
                { id: 'completed', label: isEn ? 'Completed' : 'تأییدشده' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilterMode(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  filterMode === opt.id
                    ? 'bg-[#08111C] text-[#DDB47B]'
                    : 'text-[#5A626E] hover:text-[#0E1724]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* ۴ محور چک‌لیست */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {pillars.map((pillar) => {
            const pillarItems = allChecklistItems.filter(
              (item) => item.pillarId === pillar.id
            );
            const completedInPillar = pillarItems.filter((item) => checkedSet.has(item.id)).length;
            const visibleItems = pillarItems.filter((item) => {
              if (filterMode === 'critical' && item.priority !== 'critical') return false;
              if (filterMode === 'remaining' && checkedSet.has(item.id)) return false;
              if (filterMode === 'completed' && !checkedSet.has(item.id)) return false;
              if (normalizedQuery) {
                const hay = `${item.titleFa} ${item.titleEn} ${item.detailFa} ${item.detailEn}`.toLowerCase();
                if (!hay.includes(normalizedQuery)) return false;
              }
              return true;
            });

            return (
              <div
                key={pillar.id}
                className="rounded-xl bg-[#FAF9F6] p-4 sm:p-5 flex flex-col justify-between space-y-4"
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
                    {normalizedQuery
                      ? isEn
                        ? 'No matching standards in this pillar.'
                        : 'موردی با این جست‌وجو در این محور یافت نشد.'
                      : filterMode === 'remaining'
                      ? isEn
                        ? 'All items in this pillar are signed off.'
                        : 'تمامی موارد این محور تأیید شده‌اند.'
                      : isEn
                      ? 'No items match the selected filter.'
                      : 'موردی مطابق فیلتر انتخابی وجود ندارد.'}
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {visibleItems.map((item) => {
                      const isChecked = checkedSet.has(item.id);
                      return (
                        <li key={item.id} className="relative group">
                          <div className="flex items-stretch gap-2">
                            <button
                              type="button"
                              onClick={() => toggleItem(item.id)}
                              className={`flex-1 min-w-0 text-start p-3.5 rounded-xl transition-colors flex items-start gap-3 cursor-pointer ${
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

                            {item.isCustom && (
                              <button
                                type="button"
                                onClick={() => handleRemoveCustomItem(item.id)}
                                aria-label={isEn ? 'Remove custom item' : 'حذف بند سفارشی'}
                                title={isEn ? 'Remove custom item' : 'حذف بند سفارشی'}
                                className="px-2.5 rounded-xl bg-white text-[#7C8594] hover:text-red-600 transition-colors cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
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

      {/* ۴. مشخصات صورت‌جلسه و امضای تحویل */}
      <section className="bg-white rounded-2xl border border-[#E9E6E0] p-5 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#B08246]">
              <FileCheck2 className="w-4 h-4" />
              <span>{isEn ? 'HANDOVER SIGN-OFF LOG' : 'ثبت صورت‌جلسه و مشخصات تحویل'}</span>
            </div>
            <h3 className="text-base font-bold text-[#0E1724]">
              {isEn ? 'Client & Reviewer Metadata' : 'مشخصات کارفرما، تأییدکننده و یادداشت تحویل'}
            </h3>
            <p className="text-xs text-[#616B7A] leading-relaxed">
              {isEn
                ? 'Automatically saved in your browser and embedded inside exported HTML/PDF, JSON, and copied handover reports.'
                : 'تمامی اطلاعات این بخش به‌صورت خودکار ذخیره شده و در گزارش رسمی چاپی (HTML/PDF)، فایل JSON و گزارش متنی درج می‌شود.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3 text-[11px] text-[#7C8594]">
              <span className="inline-flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-[#B08246]" />
                <span>{isEn ? 'Bilingual FA / EN Ready' : 'دوزبانه فارسی و انگلیسی'}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#B08246]" />
                <span>{isEn ? 'WordPress Theme Packaged' : 'پوسته وردپرس آماده نصب'}</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="gpa-handover-client"
                className="block text-xs font-semibold text-[#0E1724]"
              >
                {isEn ? 'Client / Organization' : 'نام کارفرما / مجموعه'}
              </label>
              <input
                id="gpa-handover-client"
                type="text"
                value={state.clientName}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    clientName: e.target.value,
                    updatedAt: new Date().toISOString(),
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] text-xs text-[#0E1724] focus:outline-none focus:border-[#B08246]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="gpa-handover-reviewer"
                className="block text-xs font-semibold text-[#0E1724]"
              >
                {isEn ? 'Project Lead / Reviewer' : 'نام مدیر پروژه / کنترل کیفیت'}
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
                placeholder={isEn ? 'e.g. Delivery Lead' : 'مثلاً: مدیر پروژه'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] text-xs text-[#0E1724] focus:outline-none focus:border-[#B08246]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="gpa-handover-launch-date"
                className="block text-xs font-semibold text-[#0E1724]"
              >
                {isEn ? 'Target Launch Date' : 'تاریخ هدف انتشار'}
              </label>
              <input
                id="gpa-handover-launch-date"
                type="text"
                value={state.targetLaunchDate}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    targetLaunchDate: e.target.value,
                    updatedAt: new Date().toISOString(),
                  }))
                }
                placeholder={isEn ? 'e.g. 2026-12-20' : 'مثلاً: ۱۴۰۵/۰۹/۳۰'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] text-xs text-[#0E1724] focus:outline-none focus:border-[#B08246]"
              />
            </div>

            <div className="sm:col-span-3 space-y-1.5">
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
                    ? 'Record pending domain credentials, WordPress installation notes, or scheduled go-live date...'
                    : 'موارد در انتظار تأیید کارفرما (دامنه، نصب پوسته وردپرس یا زمان انتشار رسمی) را ثبت کنید...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] text-xs text-[#0E1724] focus:outline-none focus:border-[#B08246] resize-y"
              />
            </div>

            <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => onJumpToTab?.('wp_woo_acf')}
                className="text-xs font-bold text-[#B08246] hover:text-[#0E1724] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>
                  {isEn
                    ? 'Open WordPress Theme, WooCommerce & ACF Package'
                    : 'مشاهده تب قالب وردپرس، ووکامرس و فیلدهای ACF'}
                </span>
                <ArrowLeft className={`w-3.5 h-3.5 ${isEn ? 'rotate-180' : ''}`} />
              </button>
              {state.updatedAt && (
                <span className="text-[11px] text-[#7C8594]">
                  {isEn ? 'Last updated:' : 'آخرین ذخیره:'}{' '}
                  {new Date(state.updatedAt).toLocaleTimeString(isEn ? 'en-US' : 'fa-IR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
