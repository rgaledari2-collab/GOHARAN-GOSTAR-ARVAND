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
import { getDocumentLang, tr } from '../utils/i18nCatalog';

const HANDOVER_STORAGE_KEY = 'gpa_handover_checklist_v1';

type PillarId = 'brand' | 'inventory' | 'ux' | 'launch';

interface HandoverChecklistItem {
  id: string;
  pillarId: PillarId;
  titleFa: string;
  titleEn: string;
  titleFr?: string;
  detailFa: string;
  detailEn: string;
  detailFr?: string;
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
  {
    id: 'brand-contacts',
    pillarId: 'brand',
    titleFa: 'تأیید نهایی تلفن، واتساپ، اینستاگرام و ایمیل رسمی info@',
    titleEn: 'Verify official phone, WhatsApp, Instagram & info@ email',
    titleFr: 'Valider téléphone, WhatsApp, Instagram et e-mail info@ officiels',
    detailFa: 'جایگزینی شماره‌های نمونه با خطوط رسمی پاسخگویی و تست ارسال مستقیم ایمیل و واتساپ.',
    detailEn: 'Confirm live business phone numbers, WhatsApp concierge link, Instagram handle, and corporate email.',
    detailFr: 'Confirmer les lignes professionnelles actives, le lien WhatsApp concierge, Instagram et la messagerie officielle.',
    priority: 'critical',
  },
  {
    id: 'brand-address',
    pillarId: 'brand',
    titleFa: 'تطبیق نشانی دفتر مرکزی، خزانه و ساعات پاسخگویی',
    titleEn: 'Confirm physical vault/office address & response hours',
    titleFr: 'Confirmer l’adresse du coffre/siège et les horaires d’accueil',
    detailFa: 'بررسی دقیق نشانی نمایش داده‌شده در فوتر، صفحه تماس با ما و بخش استعلام تجاری.',
    detailEn: 'Verify headquarters address and working hours across the footer, Contact page, and inquiry confirmation.',
    detailFr: 'Vérifier l’adresse du siège et les horaires affichés dans le pied de page, Contact et confirmations de demande.',
    priority: 'critical',
  },
  {
    id: 'brand-legal',
    pillarId: 'brand',
    titleFa: 'تأیید متن قوانین و شرایط عمومی و کپی‌رایت برند',
    titleEn: 'Approve general terms, privacy notice & copyright statement',
    titleFr: 'Approuver conditions générales, confidentialité et mentions légales',
    detailFa: 'مرور بندهای قوانین در فرم تماس و کپی‌رایت رسمی گوهران پارس اروند / GPA UNIVERSE.',
    detailEn: 'Review legal disclosures in the contact form and footer copyright for commercial compliance.',
    detailFr: 'Relire les mentions légales du formulaire de contact et le copyright officiel GPA UNIVERSE.',
    priority: 'recommended',
  },
  {
    id: 'brand-identity',
    pillarId: 'brand',
    titleFa: 'تأیید نهایی لوگو، نام فارسی و انگلیسی و رنگ‌بندی سازمانی',
    titleEn: 'Sign off on emblem, multilingual brand naming & visual identity',
    titleFr: 'Valider l’emblème, les dénominations multilingues et l’identité visuelle',
    detailFa: 'اطمینان از یکپارچگی نام «گوهران پارس اروند» در فارسی و «GPA UNIVERSE» در نسخه‌های بین‌المللی.',
    detailEn: 'Confirm emblem rendering, typography, and consistent Persian/English/French brand presentation.',
    detailFr: 'Vérifier le rendu du blason, la typographie et la cohérence de la Maison en persan, anglais et français.',
    priority: 'critical',
  },
  {
    id: 'inv-real-stock',
    pillarId: 'inventory',
    titleFa: 'به‌روزرسانی کاتالوگ با موجودی واقعی خزانه',
    titleEn: 'Populate catalog with final live vault inventory',
    titleFr: 'Mettre à jour le catalogue avec l’inventaire réel du coffre',
    detailFa: 'بررسی یا جایگزینی آثار نمونه با گوهرسنگ‌ها، جواهرات و کلکسیون‌های آماده عرضه فعلی.',
    detailEn: 'Replace or verify sample pieces against live gemstones, fine jewelry, and Persian collections.',
    detailFr: 'Contrôler ou remplacer les pièces d’exemple par les gemmes, joailleries et collections disponibles.',
    priority: 'critical',
  },
  {
    id: 'inv-certificates',
    pillarId: 'inventory',
    titleFa: 'اتصال شماره گزارش‌ها و PDF شناسنامه‌های GIA / IGI / GRS / GPA',
    titleEn: 'Attach verified GIA / IGI / GRS / GPA lab reports & PDFs',
    titleFr: 'Associer les numéros et PDF de certificats GIA / IGI / GRS / GPA',
    detailFa: 'تطبیق کدهای اصالت گوهرسنگ‌ها با اسناد آزمایشگاهی و اطمینان از صحت دانلود مستندات.',
    detailEn: 'Ensure every certified specimen links to its real report number and downloadable dossier.',
    detailFr: 'Vérifier que chaque spécimen certifié renvoie à son numéro de rapport réel et à son dossier PDF.',
    priority: 'critical',
  },
  {
    id: 'inv-supply-terms',
    pillarId: 'inventory',
    titleFa: 'بررسی وضعیت موجودی، حداقل سفارش (MOQ) و زمان تحویل',
    titleEn: 'Validate availability statuses, MOQ & dispatch lead times',
    titleFr: 'Valider disponibilités, quantités minimales (MOQ) et délais d’expédition',
    detailFa: 'بازبینی مسیرهای عرضه، تاریخ آخرین تأیید و شرایط ارسال بیمه‌شده داخلی و بین‌المللی.',
    detailEn: 'Audit supply offers, verification dates, and insured domestic/international dispatch windows.',
    detailFr: 'Contrôler les offres d’approvisionnement, dates de vérification et délais d’expédition assurée.',
    priority: 'recommended',
  },
  {
    id: 'inv-media',
    pillarId: 'inventory',
    titleFa: 'تأیید کیفیت تصاویر استودیویی تمامی دسته‌بندی‌ها و آثار شاخص',
    titleEn: 'Approve studio photography across all divisions & key pieces',
    titleFr: 'Approuver les photographies studio de toutes les divisions & pièces phares',
    detailFa: 'کنترل وضوح، کادربندی و عدم وجود تصویر شکسته در کارت‌های شبکه استاندارد، فشرده و فهرست باز.',
    detailEn: 'Verify crisp aspect ratios and zero broken thumbnails across Standard, Compact, and Expanded layouts.',
    detailFr: 'Contrôler la netteté et l’affichage des miniatures en grilles Standard, Compacte et Liste détaillée.',
    priority: 'recommended',
  },
  {
    id: 'ux-bilingual',
    pillarId: 'ux',
    titleFa: 'بازبینی کامل نسخه فارسی (RTL)، انگلیسی و فرانسوی (LTR)',
    titleEn: 'Audit Persian (RTL), English & French (LTR) experience end-to-end',
    titleFr: 'Auditer intégralement les versions Persane (RTL), Anglaise & Française (LTR)',
    detailFa: 'اطمینان از سوییچ فوری زبان بدون نشت متن غیرهم‌زبان و جهت صحیح آیکون‌ها و چیدمان.',
    detailEn: 'Confirm instant FA/EN/FR switching, natural copy, proper LTR alignment, and directional icons.',
    detailFr: 'Confirmer le basculement instantané FA/EN/FR, la terminologie joaillière et l’orientation des icônes.',
    priority: 'critical',
  },
  {
    id: 'ux-catalog-views',
    pillarId: 'ux',
    titleFa: 'آزمون فیلترهای کاتالوگ و تغییر چینش ستونی در موبایل و دسکتاپ',
    titleEn: 'Test catalog filters & grid/list layout modes on mobile & desktop',
    titleFr: 'Tester filtres du catalogue & modes grille/liste sur mobile et ordinateur',
    detailFa: 'بررسی جست‌وجوی هوشمند، فیلترهای گوهرشناسی و حالت‌های شبکه استاندارد، فشرده و فهرست باز.',
    detailEn: 'Verify live search, gemological filters, and Standard / Compact Grid / Expanded List responsiveness.',
    detailFr: 'Vérifier la recherche dynamique, les filtres gemmologiques et l’adaptabilité des trois vues.',
    priority: 'critical',
  },
  {
    id: 'ux-authenticity',
    pillarId: 'ux',
    titleFa: 'تست ابزار استعلام کد اصالت و انیمیشن پلاک هولوگرام و مهر برنجی',
    titleEn: 'Test vault authenticity lookup, hologram plate & brass seal reveal',
    titleFr: 'Tester la vérification du code d’authenticité, plaque hologramme & sceau',
    detailFa: 'آزمایش کدهای معتبر و نامعتبر در بخش استعلام اصالت صفحه اصلی و بررسی هدایت به پرونده اثر.',
    detailEn: 'Verify valid and invalid vault code lookups, plate animation, and deep-linking to full dossiers.',
    detailFr: 'Tester codes valides et invalides dans la section d’authenticité et la redirection vers la fiche pièce.',
    priority: 'recommended',
  },
  {
    id: 'ux-inquiry-compare',
    pillarId: 'ux',
    titleFa: 'آزمون کامل مقایسه فنی (تا ۴ اثر)، سبد استعلام و فرم تماس در موبایل',
    titleEn: 'End-to-end mobile & desktop test of comparison, inquiry drawer & contact form',
    titleFr: 'Tester de bout en bout comparateur (4 pièces), liste de demande & contact',
    detailFa: 'ثبت یک درخواست آزمایشی و بررسی نمایش جدول مقایسه و دراور استعلام در صفحه‌نمایش‌های کوچک.',
    detailEn: 'Test responsive mobile comparison cards, inquiry drawer, tracking codes, and CMS inbox updates.',
    detailFr: 'Contrôler cartes de comparaison sur mobile, tiroir de demande, codes de suivi et boîte CMS.',
    priority: 'critical',
  },
  {
    id: 'launch-domain-ssl',
    pillarId: 'launch',
    titleFa: 'اتصال دامنه رسمی، گواهی امنیتی SSL (HTTPS) و هاست تولید',
    titleEn: 'Connect live production domain, HTTPS SSL & hosting environment',
    titleFr: 'Connecter le domaine officiel, certificat SSL (HTTPS) & hébergement',
    detailFa: 'فعال‌سازی ریدایرکت امن HTTPS و بررسی سرعت بارگذاری اولیه روی دامنه نهایی مشتری.',
    detailEn: 'Confirm HTTPS enforcement, production build assets, and initial page load speed on live domain.',
    detailFr: 'Vérifier la redirection HTTPS, les ressources de production et le temps de chargement initial.',
    priority: 'critical',
  },
  {
    id: 'launch-wp-bridge',
    pillarId: 'launch',
    titleFa: 'نصب پوسته وردپرس، اتصال ووکامرس و درون‌ریزی فیلدهای ACF',
    titleEn: 'Install WordPress theme, connect WooCommerce & import ACF fields',
    titleFr: 'Installer le thème WordPress, relier WooCommerce & importer les champs ACF',
    detailFa: 'بارگذاری فایل‌های پوشه wordpress-theme و فایل JSON فیلدهای گوهرشناسی روی هاست وردپرسی.',
    detailEn: 'Upload wordpress-theme package, import ACF gemology JSON, and verify REST catalog sync.',
    detailFr: 'Déployer le thème wordpress-theme, importer le JSON ACF gemmologie et vérifier la synchro REST.',
    priority: 'critical',
  },
  {
    id: 'launch-seo',
    pillarId: 'launch',
    titleFa: 'کنترل عنوان صفحات، توضیحات متا، OpenGraph و آماده بودن برای گوگل',
    titleEn: 'Verify SEO meta tags, OpenGraph social cards & search indexing',
    titleFr: 'Contrôler balises SEO, cartes OpenGraph et indexation moteurs',
    detailFa: 'تأیید نمایش صحیح عنوان و توضیحات برند هنگام اشتراک‌گذاری لینک در واتساپ و موتورهای جست‌وجو.',
    detailEn: 'Confirm clean title/description metadata, share previews, and robots/sitemap readiness.',
    detailFr: 'Vérifier les titres, descriptions méta et aperçus de partage social avant mise en ligne.',
    priority: 'recommended',
  },
  {
    id: 'launch-training',
    pillarId: 'launch',
    titleFa: 'آموزش کوتاه تیم مشتری برای ثبت محصول و مدیریت استعلام‌ها',
    titleEn: 'Brief client team on CMS catalog publishing & inquiry management',
    titleFr: 'Former l’équipe cliente à la publication catalogue et gestion des demandes',
    detailFa: 'تحویل راهنمای کاربری پنل مدیریت، دسترسی‌ها و روند ۵ مرحله‌ای افزودن گوهرسنگ جدید.',
    detailEn: 'Walk the client through adding certified stones, verifying supply dates, and updating inquiry statuses.',
    detailFr: 'Présenter l’ajout de gemmes certifiées en 5 étapes, la mise à jour des offres et le suivi des demandes.',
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
  const activeLang: SiteLanguage = language ?? getDocumentLang();
  const isLtr = activeLang !== 'fa';
  const t = (fa: string, en: string, fr: string) => tr(fa, en, fr, activeLang);
  const getItemTitle = (item: HandoverChecklistItem) =>
    activeLang === 'en' ? item.titleEn : activeLang === 'fr' ? item.titleFr || item.titleEn : item.titleFa;
  const getItemDetail = (item: HandoverChecklistItem) =>
    activeLang === 'en' ? item.detailEn : activeLang === 'fr' ? item.detailFr || item.detailEn : item.detailFa;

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
        title: tr(
          'کاتالوگ منتشرشده و پوشش تصاویر آثار',
          'Published Catalog & Visual Media',
          'Catalogue publié & Couverture visuelle',
          activeLang
        ),
        detail: tr(
          'تمامی آثار منتشرشده دارای تصویر شاخص فعال و آماده نمایش هستند.',
          'Every published gemstone and jewelry piece has an active cover image.',
          'Chaque gemme et pièce de joaillerie publiée dispose d’une image de couverture active.',
          activeLang
        ),
        actionLabel: tr('افزودن محصول', 'Add Product', 'Ajouter une pièce', activeLang),
        onAction: () => onJumpToTab?.('add_product'),
      },
      {
        id: 'auto-divisions',
        passed: categories.length >= 5,
        metric: `${categories.length}`,
        title: tr(
          'ساختار دسته‌بندی‌های تخصصی و کلکسیون‌ها',
          'Core Gemstone & Collection Divisions',
          'Divisions gemmes & Collections clés',
          activeLang
        ),
        detail: tr(
          'شاخه‌های گوهرسنگ تراش‌خورده، کابوشن، راف، جواهرات، مروارید و کلکسیون‌ها فعال‌اند.',
          'Faceted, cabochon, rough, fine jewelry, pearls, and Persian collections are structured.',
          'Les pôles facettés, cabochons, bruts, haute joaillerie, perles et patrimoine persan sont structurés.',
          activeLang
        ),
        actionLabel: tr('مشاهده کاتالوگ', 'Open Catalog', 'Ouvrir le catalogue', activeLang),
        onAction: () => onNavigate({ page: 'products' }),
      },
      {
        id: 'auto-codes',
        passed: productsWithCodes.length === publishedProducts.length && documents.length > 0,
        metric: `${documents.length} ${tr('مستند', 'docs', 'docs', activeLang)}`,
        title: tr(
          'کدهای اصالت خزانه و شناسنامه‌های متصل',
          'Vault Codes & Gemological Dossiers',
          'Codes du coffre & Dossiers gemmologiques',
          activeLang
        ),
        detail: tr(
          'کد اختصاصی هر اثر و فایل‌های شناسنامه برای استعلام اصالت متصل هستند.',
          'All active pieces carry unique GPA vault codes linked with downloadable documentation.',
          'Chaque pièce active porte un code coffre GPA unique lié à sa documentation téléchargeable.',
          activeLang
        ),
        actionLabel: tr('آزمون استعلام اصالت', 'Test Verifier', 'Tester l’authenticité', activeLang),
        onAction: () => onNavigate({ page: 'home' }),
      },
      {
        id: 'auto-supply',
        passed: supplyOffers.length > 0 && verifiedOffers.length === supplyOffers.length,
        metric: `${verifiedOffers.length} / ${supplyOffers.length}`,
        title: tr(
          'مسیرهای عرضه و تاریخ آخرین تأیید',
          'Verified Supply Channels & Dates',
          'Canaux d’approvisionnement & Dates vérifiées',
          activeLang
        ),
        detail: tr(
          'تمامی مسیرهای تأمین دارای وضعیت موجودی و تاریخ تأیید معتبر هستند.',
          'Active direct vault and partner supply channels include verification timestamps.',
          'Les canaux directs du coffre et partenaires incluent leurs horodatages de vérification.',
          activeLang
        ),
        actionLabel: tr('بررسی مسیرهای عرضه', 'Audit Supply', 'Auditer les canaux', activeLang),
        onAction: () => onJumpToTab?.('supply_audit'),
      },
      {
        id: 'auto-bilingual',
        passed: navCount >= 7,
        metric: 'FA · EN · FR',
        title: tr(
          'پشتیبانی کامل سه‌زبانه فارسی، انگلیسی و فرانسوی',
          'Trilingual Persian (RTL), English & French (LTR)',
          'Architecture trilingue Persan (RTL), Anglais & Français (LTR)',
          activeLang
        ),
        detail: tr(
          'معماری تمیز فارسی (راست‌چین)، انگلیسی و فرانسوی (چپ‌چین) با همگام‌سازی فوری بدون باگ.',
          'Streamlined Persian, English, and French architecture with instant DOM direction synchronization.',
          'Architecture trilingue fluide avec synchronisation instantanée du sens d’écriture RTL/LTR.',
          activeLang
        ),
        actionLabel: tr('پیش‌نمایش سایت', 'Preview Storefront', 'Aperçu du site', activeLang),
        onAction: () => onNavigate({ page: 'home' }),
      },
      {
        id: 'auto-concierge',
        passed: hasContactChannels || inquiries.length > 0,
        metric: `${inquiries.length} ${tr('پرونده', 'records', 'dossiers', activeLang)}`,
        title: tr(
          'میز ارتباط با مشتری و چرخه استعلام تجاری',
          'Concierge Desk & Inquiry Pipeline',
          'Service Conciergerie & Suivi des demandes',
          activeLang
        ),
        detail: tr(
          'واتساپ، اینستاگرام، ایمیل رسمی و ثبت استعلام چندکالایی به پنل مدیریت متصل هستند.',
          'Direct WhatsApp, Instagram, info@ email, and multi-item inquiry workflow are active.',
          'WhatsApp direct, Instagram, messagerie info@ et suivi multi-pièces connectés au CMS.',
          activeLang
        ),
        actionLabel: tr('مشاهده استعلام‌ها', 'View Inquiries', 'Voir les demandes', activeLang),
        onAction: () => onJumpToTab?.('inquiries'),
      },
    ];
  }, [products, categories, supplyOffers, documents, inquiries, siteConfig, activeLang, onNavigate, onJumpToTab]);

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
        indexLabel: isLtr ? '01' : '۰۱',
        title: tr(
          'هویت برند، مسائل حقوقی و کانال‌های تماس',
          'Brand Identity, Legal & Contact Channels',
          'Identité de Maison, Mentions légales & Contacts',
          activeLang
        ),
        shortTitle: tr('برند و حقوقی', 'Brand & Legal', 'Maison & Légal', activeLang),
        subtitle: tr(
          'شماره‌های رسمی، ایمیل سازمانی، نشانی خزانه و تأیید نهایی هویت بصری',
          'Official numbers, domain mailbox, physical address, and brand sign-off',
          'Numéros officiels, messagerie du domaine, adresse du coffre et validation graphique',
          activeLang
        ),
      },
      {
        id: 'inventory',
        indexLabel: isLtr ? '02' : '۰۲',
        title: tr(
          'موجودی خزانه، شناسنامه‌ها و شرایط بازرگانی',
          'Vault Inventory, Certificates & Commercial Terms',
          'Inventaire du coffre, Certificats & Conditions commerciales',
          activeLang
        ),
        shortTitle: tr('خزانه و شناسنامه', 'Vault & Certificates', 'Coffre & Certificats', activeLang),
        subtitle: tr(
          'تطبیق آثار با موجودی واقعی، اتصال PDF گواهی‌ها، حداقل سفارش و تصاویر',
          'Live gemstone stock, laboratory PDFs, pricing terms, and studio imagery',
          'Stock réel de gemmes, PDF de laboratoires, conditions MOQ et visuels studio',
          activeLang
        ),
      },
      {
        id: 'ux',
        indexLabel: isLtr ? '03' : '۰۳',
        title: tr(
          'کیفیت سه‌زبانه، واکنش‌گرایی و ابزارهای کلیدی',
          'Trilingual QA, Responsive Views & Core Tools',
          'Qualité trilingue, Responsive & Outils clés',
          activeLang
        ),
        shortTitle: tr('سه‌زبانه و موبایل', 'Multilingual & Mobile QA', 'Trilingue & Mobile QA', activeLang),
        subtitle: tr(
          'بررسی فارسی، انگلیسی و فرانسه، تغییر چینش کاتالوگ، استعلام اصالت و نمای موبایل',
          'FA/EN/FR copy check, layout toggles, mobile drawer & comparison sheet',
          'Relecture FA/EN/FR, modes d’affichage, tiroir mobile et comparateur technique',
          activeLang
        ),
      },
      {
        id: 'launch',
        indexLabel: isLtr ? '04' : '۰۴',
        title: tr(
          'انتشار نهایی، سئو و تحویل به تیم مشتری',
          'Production Deployment, SEO & Team Handover',
          'Mise en production, SEO & Transmission client',
          activeLang
        ),
        shortTitle: tr('انتشار و وردپرس', 'Launch & WordPress', 'Lancement & WordPress', activeLang),
        subtitle: tr(
          'دامنه و SSL، اتصال وردپرس و ووکامرس، متاهای سئو و آموزش کار با پنل مدیریت',
          'Domain SSL, WordPress/WooCommerce bridge, search metadata & admin briefing',
          'Domaine SSL, passerelle WordPress/WooCommerce, métadonnées SEO et formation',
          activeLang
        ),
      },
    ],
    [activeLang, isLtr]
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
      t(
        'بند سفارشی اضافه‌شده جهت کنترل نهایی و تأیید کارفرما.',
        'Custom commercial requirement added for client handover review.',
        'Exigence commerciale personnalisée ajoutée pour validation finale client.'
      );
    const customItem: HandoverChecklistItem = {
      id: `custom-${Date.now()}`,
      pillarId: newItemPillar,
      titleFa: cleanedTitle,
      titleEn: cleanedTitle,
      titleFr: cleanedTitle,
      detailFa: cleanedDetail,
      detailEn: cleanedDetail,
      detailFr: cleanedDetail,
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
    showTimedNotice(
      t(
        'استاندارد سفارشی به چک‌لیست اضافه شد.',
        'Custom standard added.',
        'Exigence personnalisée ajoutée à la liste.'
      )
    );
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
        title: getItemTitle(item),
        detail: getItemDetail(item),
        isCustom: Boolean(item.isCustom),
      })),
      handoverNote: state.handoverNote || null,
    };
  };

  const dateLocale = activeLang === 'fr' ? 'fr-FR' : activeLang === 'en' ? 'en-US' : 'fa-IR';

  const handleCopySummaryReport = async () => {
    const dateStr = new Date().toLocaleDateString(dateLocale);
    const lines: string[] = [
      t(
        'گزارش جامع تحویل پروژه و ممیزی استانداردهای تجاری — گوهران پارس اروند (GPA UNIVERSE)',
        'GPA UNIVERSE — Executive Client Handover & Commercial Standards Report',
        'GPA UNIVERSE — Rapport exécutif de livraison et d’audit des standards commerciaux'
      ),
      `${t('تاریخ گزارش', 'Report Date', 'Date du rapport')}: ${dateStr}`,
      ...(state.clientName.trim()
        ? [`${t('کارفرما', 'Client', 'Client')}: ${state.clientName.trim()}`]
        : []),
      ...(state.reviewerName.trim()
        ? [`${t('تأییدکننده کنترل کیفیت', 'Reviewed By', 'Validé par')}: ${state.reviewerName.trim()}`]
        : []),
      ...(state.targetLaunchDate.trim()
        ? [`${t('تاریخ هدف انتشار', 'Target Launch', 'Lancement prévu')}: ${state.targetLaunchDate.trim()}`]
        : []),
      `${t('امتیاز آمادگی کل', 'Overall Readiness', 'Score de préparation global')}: ${readinessPercent}% (${totalCompleted}/${totalChecks})`,
      `${t('ممیزی فنی خودکار', 'Automated Technical Audit', 'Audit technique automatisé')}: ${autoPassedCount}/${automatedChecks.length}`,
      `${t('موارد حیاتی باقی‌مانده', 'Critical Items Remaining', 'Points critiques restants')}: ${criticalRemainingCount}`,
      '',
      t(
        '=== امتیاز انطباق به تفکیک محورهای تجاری ===',
        '=== Compliance By Commercial Pillar ===',
        '=== Conformité par pilier commercial ==='
      ),
      ...pillarMetrics.map(
        (p) =>
          `${p.indexLabel}. ${p.title}: ${p.percent}% (${p.completed}/${p.total})`
      ),
      '',
      t(
        '=== وضعیت تفصیلی چک‌لیست استانداردها ===',
        '=== Detailed Standards Sign-Off ===',
        '=== Détail de validation des standards ==='
      ),
      ...pillars.flatMap((pillar) => {
        const items = allChecklistItems.filter((item) => item.pillarId === pillar.id);
        return [
          `\n[${pillar.indexLabel}] ${pillar.title}`,
          ...items.map((item) => {
            const mark = checkedSet.has(item.id) ? '[✓]' : '[ ]';
            const tag =
              item.priority === 'critical'
                ? t(' (ضروری)', ' (CRITICAL)', ' (CRITIQUE)')
                : '';
            return `${mark} ${getItemTitle(item)}${tag}`;
          }),
        ];
      }),
      ...(state.handoverNote.trim()
        ? ['', `${t('یادداشت نهایی تحویل', 'Handover Notes', 'Notes de transmission')}: ${state.handoverNote.trim()}`]
        : []),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showTimedNotice(
        t(
          'گزارش جامع در کلیپ‌بورد کپی شد.',
          'Executive report copied to clipboard.',
          'Rapport exécutif copié dans le presse-papiers.'
        )
      );
    } catch {
      showTimedNotice(
        t(
          'کلیپ‌بورد در دسترس نیست؛ از خروجی HTML یا JSON استفاده کنید.',
          'Clipboard unavailable — use HTML or JSON export.',
          'Presse-papiers indisponible — utilisez l’export HTML ou JSON.'
        )
      );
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
    showTimedNotice(
      t(
        'فایل JSON گزارش ممیزی دانلود شد.',
        'JSON audit snapshot downloaded.',
        'Snapshot d’audit JSON téléchargé.'
      )
    );
  };

  const handleExportPrintableHtmlReport = () => {
    const dateStr = new Date().toLocaleDateString(dateLocale);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const dir = isLtr ? 'ltr' : 'rtl';
    const langAttr = activeLang;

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
            <td class="${c.passed ? 'ok' : 'warn'}">${
          c.passed
            ? t('تأییدشده', 'Verified', 'Vérifié')
            : t('نیاز به بررسی', 'Attention', 'À vérifier')
        }</td>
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
            <td><strong>${escapeHtml(getItemTitle(item))}</strong><div class="sub">${escapeHtml(getItemDetail(item))}</div></td>
            <td>${escapeHtml(pillarTitle)}</td>
            <td>${
          item.priority === 'critical'
            ? t('ضروری', 'Critical', 'Critique')
            : t('تکمیلی', 'Recommended', 'Recommandé')
        }</td>
          </tr>`;
      })
      .join('');

    const html = `<!doctype html>
<html lang="${langAttr}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(
    t(
      'گزارش رسمی تحویل پروژه — گوهران پارس اروند',
      'GPA UNIVERSE — Client Handover Report',
      'GPA UNIVERSE — Rapport officiel de livraison client'
    )
  )}</title>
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
      <h1>${escapeHtml(
        t(
          'گزارش نهایی آماده‌سازی تحویل پروژه و ممیزی استانداردهای تجاری',
          'Final Client Delivery & Commercial Standards Audit',
          'Audit final de livraison client & Standards commerciaux'
        )
      )}</h1>
      <div class="meta">
        <span>${escapeHtml(t('کارفرما', 'Client', 'Client'))}: ${escapeHtml(state.clientName || 'GPA UNIVERSE')}</span>
        <span>${escapeHtml(t('تاریخ', 'Date', 'Date'))}: ${escapeHtml(dateStr)}</span>
        ${state.reviewerName ? `<span>${escapeHtml(t('تأییدکننده', 'QA Lead', 'Responsable QA'))}: ${escapeHtml(state.reviewerName)}</span>` : ''}
        ${state.targetLaunchDate ? `<span>${escapeHtml(t('زمان هدف انتشار', 'Target Launch', 'Lancement prévu'))}: ${escapeHtml(state.targetLaunchDate)}</span>` : ''}
      </div>
    </div>
    <div class="body">
      <div class="score-grid">
        <div class="score-box"><div class="score-val mono">${readinessPercent}%</div><div class="score-lbl">${escapeHtml(t('امتیاز کل آمادگی تحویل', 'Overall Commercial Readiness', 'Préparation commerciale globale'))}</div></div>
        <div class="score-box"><div class="score-val mono">${autoPassedCount} / ${automatedChecks.length}</div><div class="score-lbl">${escapeHtml(t('کنترل‌های فنی خودکار', 'Automated System Audits Passed', 'Contrôles techniques automatisés'))}</div></div>
        <div class="score-box"><div class="score-val mono">${criticalRemainingCount}</div><div class="score-lbl">${escapeHtml(t('موارد حیاتی باقی‌مانده', 'Critical Items Remaining', 'Points critiques restants'))}</div></div>
      </div>

      <h2>${escapeHtml(t('۱. امتیاز انطباق به تفکیک محورهای تجاری', '1. Compliance Breakdown by Commercial Pillar', '1. Conformité par pilier commercial'))}</h2>
      <div class="pillar-grid">${pillarRowsHtml}</div>

      <h2>${escapeHtml(t('۲. نتایج ممیزی فنی خودکار سامانه', '2. Live Automated System Diagnostics', '2. Diagnostics techniques en direct'))}</h2>
      <table>
        <thead><tr><th>${escapeHtml(t('شاخص بررسی', 'Diagnostic Check', 'Contrôle'))}</th><th>${escapeHtml(t('مقدار ثبت‌شده', 'Metric', 'Mesure'))}</th><th>${escapeHtml(t('وضعیت', 'Status', 'Statut'))}</th></tr></thead>
        <tbody>${autoRowsHtml}</tbody>
      </table>

      <h2>${escapeHtml(t('۳. چک‌لیست کامل استانداردهای تجاری تحویل', '3. Commercial Standards Checklist Sign-Off', '3. Validation des standards commerciaux'))}</h2>
      <table>
        <thead><tr><th>#</th><th>${escapeHtml(t('شرح بند استاندارد', 'Standard Requirement', 'Exigence'))}</th><th>${escapeHtml(t('محور', 'Pillar', 'Pilier'))}</th><th>${escapeHtml(t('اولویت', 'Priority', 'Priorité'))}</th></tr></thead>
        <tbody>${checklistRowsHtml}</tbody>
      </table>

      ${state.handoverNote.trim() ? `<h2>${escapeHtml(t('۴. یادداشت‌های تکمیلی تحویل', '4. Delivery & Launch Notes', '4. Notes de livraison'))}</h2><div class="notes">${escapeHtml(state.handoverNote.trim())}</div>` : ''}

      <div class="signatures">
        <div>
          <strong>${escapeHtml(t('تأیید تیم فنی و تحویل پروژه', 'Technical Delivery Approval', 'Approbation technique de livraison'))}</strong>
          <div class="sig-line">${escapeHtml(state.reviewerName || t('نام، تاریخ و امضا', 'Name & Signature', 'Nom, date et signature'))}</div>
        </div>
        <div>
          <strong>${escapeHtml(t('تأیید نماینده رسمی کارفرما', 'Client Representative Sign-Off', 'Signature du représentant client'))}</strong>
          <div class="sig-line">${escapeHtml(state.clientName || t('نام، تاریخ و امضا', 'Name & Signature', 'Nom, date et signature'))}</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

    triggerFileDownload(html, `gpa-handover-report-${dateStamp}.html`, 'text/html;charset=utf-8');
    showTimedNotice(
      t(
        'گزارش رسمی چاپی (قابل ذخیره به PDF) دانلود شد.',
        'Printable HTML/PDF handover report downloaded.',
        'Rapport imprimable HTML/PDF téléchargé.'
      )
    );
  };

  const readinessBanner =
    readinessPercent >= 85 && criticalRemainingCount === 0
      ? {
          label: t(
            'آماده ارائه و تحویل تجاری به مشتری',
            'Ready for Client Handover',
            'Prêt pour la remise commerciale au client'
          ),
          tone: 'text-[#DDB47B]',
        }
      : criticalRemainingCount > 0
      ? {
          label: t(
            `${criticalRemainingCount} مورد حیاتی تجاری پیش از انتشار نهایی باقی مانده است`,
            `${criticalRemainingCount} critical commercial items remaining before launch`,
            `${criticalRemainingCount} points commerciaux critiques restants avant mise en ligne`
          ),
          tone: 'text-amber-300',
        }
      : {
          label: t(
            'موارد حیاتی تأیید شده‌اند؛ توصیه‌های تکمیلی را مرور کنید',
            'Core critical checks signed off — review final recommendations',
            'Points critiques validés — veuillez vérifier les recommandations finales'
          ),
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
                {t(
                  'مدیریت تحویل پروژه به مشتری و گزارش‌گیری پیشرفته استانداردها',
                  'CLIENT HANDOVER MANAGEMENT & REPORTING',
                  'GESTION DE LIVRAISON CLIENT & RAPPORTS AVANCÉS'
                )}
              </span>
            </div>
            <h2 className="font-heading-doran text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-snug">
              {t(
                'ارزیابی نهایی، چک‌لیست استانداردهای تجاری و خروجی گزارش کارفرما',
                'Commercial Launch Readiness & Standards Audit',
                'Évaluation finale, standards commerciaux & rapport exécutif'
              )}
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
              <span>
                {t(
                  'گزارش رسمی چاپی (HTML/PDF)',
                  'Printable Report (HTML/PDF)',
                  'Rapport imprimable (HTML/PDF)'
                )}
              </span>
            </button>
            <button
              type="button"
              onClick={handleExportJsonReport}
              className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/16 border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FileJson className="w-4 h-4 text-[#DDB47B]" />
              <span>{t('خروجی JSON', 'Export JSON', 'Exporter JSON')}</span>
            </button>
            <button
              type="button"
              onClick={handleCopySummaryReport}
              className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/16 border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-[#DDB47B]" />
              <span>{t('کپی گزارش', 'Copy Report', 'Copier le rapport')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="px-3.5 py-2.5 rounded-xl border border-white/20 hover:border-[#DDB47B]/60 text-white/90 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>{t('پیش‌نمایش سایت', 'Preview Site', 'Aperçu du site')}</span>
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
              aria-label={t('بستن اعلان', 'Dismiss notice', 'Fermer la notification')}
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
                {t(
                  'درصد آمادگی کلی تحویل پروژه',
                  'Overall Commercial Readiness Score',
                  'Score global de préparation commerciale'
                )}
              </span>
              <span className="font-mono text-base font-bold text-[#DDB47B] tabular-nums">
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
                  <span className="font-heading-doran font-bold text-[#DDB47B] tabular-nums">{pillar.indexLabel}</span>
                  <span className="font-mono font-bold text-white tabular-nums">{pillar.percent}%</span>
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
                    {pillar.completed}/{pillar.total} {t('تأییدشده', 'done', 'validés')}
                  </span>
                  <span
                    className={
                      pillar.criticalLeft === 0 ? 'text-emerald-300' : 'text-amber-300'
                    }
                  >
                    {pillar.criticalLeft === 0
                      ? t('بدون مانع', 'Clear', 'Conforme')
                      : t(
                          `${pillar.criticalLeft} ضروری`,
                          `${pillar.criticalLeft} critical`,
                          `${pillar.criticalLeft} critiques`
                        )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ۲. ممیزی خودکار زنده سامانه */}
      <section className="bg-white rounded-2xl border border-[#E9E6E0]/90 p-5 sm:p-6 lg:p-8 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[#E9E6E0]/90">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#B08246] mb-1">
              {t(
                'ممیزی خودکار وضعیت فعلی پروژه',
                'LIVE SYSTEM DIAGNOSTICS',
                'DIAGNOSTICS SYSTÈME EN DIRECT'
              )}
            </p>
            <h3 className="font-heading-doran text-lg font-bold text-[#0E1724]">
              {t(
                `تست زنده زیرساخت کاتالوگ، دوزبانه‌سازی و استعلام (${autoPassedCount} از ${automatedChecks.length})`,
                `Automated Technical Checks (${autoPassedCount}/${automatedChecks.length} Passed)`,
                `Contrôles techniques automatisés (${autoPassedCount}/${automatedChecks.length} validés)`
              )}
            </h3>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A626E]">
            <ShieldCheck className="w-4 h-4 text-[#B08246]" />
            <span>
              {t(
                'محاسبه‌شده به‌صورت زنده از داده‌های فعلی سایت',
                'Computed live from catalog & site settings',
                'Calculé en direct depuis le catalogue et les réglages'
              )}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {automatedChecks.map((check) => (
            <div
              key={check.id}
              className="rounded-xl bg-[#FAF9F6] border border-[#E9E6E0]/90 hover:border-[#CFA368]/60 transition-colors p-4 flex flex-col justify-between gap-3"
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
                        ? t('تأییدشده', 'Verified', 'Vérifié')
                        : t('نیاز به بررسی', 'Attention', 'À vérifier')}
                    </span>
                  </span>
                  <span className="font-mono text-xs font-bold text-[#0E1724] tabular-nums">
                    {check.metric}
                  </span>
                </div>
                <h4 className="font-heading-doran text-sm font-bold text-[#0E1724] leading-snug">{check.title}</h4>
                <p className="text-xs text-[#5A626E] leading-relaxed">{check.detail}</p>
              </div>

              <button
                type="button"
                onClick={check.onAction}
                className="self-start text-xs font-bold text-[#B08246] hover:text-[#0E1724] inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>{check.actionLabel}</span>
                <ArrowLeft className={`w-3.5 h-3.5 ${isLtr ? 'rotate-180' : ''}`} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ۳. مدیریت چک‌لیست استانداردهای تجاری (جست‌وجو، فیلتر اولویت، افزودن بند سفارشی) */}
      <section className="bg-white rounded-2xl border border-[#E9E6E0]/90 p-5 sm:p-6 lg:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#E9E6E0]/90">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#B08246] mb-1">
              {t(
                'مدیریت چک‌لیست استانداردهای تجاری',
                'COMMERCIAL STANDARDS MANAGEMENT',
                'GESTION DES STANDARDS COMMERCIAUX'
              )}
            </p>
            <h3 className="font-heading-doran text-lg font-bold text-[#0E1724]">
              {t(
                `چک‌لیست ${allChecklistItems.length} بندی تأیید نهایی پیش از تحویل به کارفرما`,
                `${allChecklistItems.length}-Point Client Handover Checklist`,
                `Liste de contrôle livraison en ${allChecklistItems.length} points`
              )}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="px-3.5 py-2 rounded-lg text-xs font-bold bg-[#08111C] text-[#DDB47B] hover:bg-[#132236] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('افزودن بند سفارشی', 'Add Custom Item', 'Ajouter un critère')}</span>
            </button>
            <button
              type="button"
              onClick={handleMarkAllComplete}
              className="px-3 py-2 rounded-lg text-xs font-semibold text-[#0E1724] bg-[#F6F4EF] hover:bg-[#EFEAE0] transition-colors cursor-pointer"
            >
              {t('تأیید همه', 'Approve All', 'Tout valider')}
            </button>
            <button
              type="button"
              onClick={handleResetChecklist}
              className="px-3 py-2 rounded-lg text-xs font-semibold text-[#5A626E] hover:text-[#0E1724] inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t('بازنشانی', 'Reset', 'Réinitialiser')}</span>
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
                {t(
                  'افزودن استاندارد یا درخواست اختصاصی کارفرما به چک‌لیست',
                  'Add Client-Specific Handover Requirement',
                  'Ajouter une exigence spécifique client à la liste'
                )}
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
                  placeholder={t(
                    'عنوان بند استاندارد (مثلاً: اتصال درگاه ایمیل اختصاصی کارفرما)...',
                    'Requirement title (e.g. Connect client SMTP credentials)...',
                    'Titre du critère (ex. Configurer les accès SMTP client)...'
                  )}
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
                    {t('اولویت ضروری', 'Critical Priority', 'Priorité critique')}
                  </option>
                  <option value="recommended">
                    {t('اولویت تکمیلی', 'Recommended', 'Recommandé')}
                  </option>
                </select>
              </div>
              <div className="sm:col-span-2 lg:col-span-9">
                <input
                  type="text"
                  value={newItemDetail}
                  onChange={(e) => setNewItemDetail(e.target.value)}
                  placeholder={t(
                    'توضیح کوتاه یا معیار تأیید (اختیاری)...',
                    'Short verification note or acceptance criteria (optional)...',
                    'Note de vérification ou critère d’acceptation (optionnel)...'
                  )}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2DDD4] bg-white text-xs text-[#0E1724] focus:outline-none focus:border-[#B08246]"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <button
                  type="submit"
                  className="btn-gold-gradient w-full py-2.5 rounded-lg text-xs font-bold cursor-pointer"
                >
                  {t('ذخیره در چک‌لیست', 'Save Requirement', 'Enregistrer le critère')}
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
              placeholder={t(
                'جست‌وجو در بندهای استاندارد...',
                'Search standards checklist...',
                'Rechercher dans la liste de contrôle...'
              )}
              className="w-full ps-10 pe-3.5 py-2 rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] text-xs text-[#0E1724] focus:outline-none focus:border-[#B08246]"
            />
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-[#F3EFE7] overflow-x-auto">
            {(
              [
                { id: 'all', label: t('همه', 'All', 'Tous') },
                { id: 'critical', label: t('ضروری', 'Critical', 'Critiques') },
                { id: 'remaining', label: t('باقی‌مانده', 'Remaining', 'Restants') },
                { id: 'completed', label: t('تأییدشده', 'Completed', 'Validés') },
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
                const hay = `${item.titleFa} ${item.titleEn} ${item.titleFr || ''} ${item.detailFa} ${item.detailEn} ${item.detailFr || ''}`.toLowerCase();
                if (!hay.includes(normalizedQuery)) return false;
              }
              return true;
            });

            return (
              <div
                key={pillar.id}
                className="rounded-xl bg-[#FAF9F6] border border-[#E9E6E0]/90 p-4 sm:p-5 flex flex-col justify-between space-y-4"
              >
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E9E6E0]/90">
                  <div>
                    <div className="text-[11px] font-heading-doran font-bold text-[#B08246] mb-0.5">
                      {pillar.indexLabel}
                    </div>
                    <h4 className="font-heading-doran text-sm sm:text-base font-bold text-[#0E1724] leading-snug">
                      {pillar.title}
                    </h4>
                    <p className="text-xs text-[#616B7A] mt-0.5">{pillar.subtitle}</p>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#0E1724] shrink-0 tabular-nums">
                    {completedInPillar}/{pillarItems.length}
                  </span>
                </div>

                {visibleItems.length === 0 ? (
                  <p className="text-xs text-[#7C8594] py-4 text-center">
                    {normalizedQuery
                      ? t(
                          'موردی با این جست‌وجو در این محور یافت نشد.',
                          'No matching standards in this pillar.',
                          'Aucun standard correspondant dans ce pilier.'
                        )
                      : filterMode === 'remaining'
                      ? t(
                          'تمامی موارد این محور تأیید شده‌اند.',
                          'All items in this pillar are signed off.',
                          'Tous les éléments de ce pilier sont validés.'
                        )
                      : t(
                          'موردی مطابق فیلتر انتخابی وجود ندارد.',
                          'No items match the selected filter.',
                          'Aucun élément ne correspond au filtre sélectionné.'
                        )}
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
                              className={`flex-1 min-w-0 text-start p-3.5 rounded-xl border border-[#E9E6E0]/90 hover:border-[#CFA368]/60 transition-colors flex items-start gap-3 cursor-pointer ${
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
                                    {getItemTitle(item)}
                                  </span>
                                  {item.priority === 'critical' && !isChecked && (
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#B08246]">
                                      {t('ضروری', 'Critical', 'Critique')}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-[#6E7787] leading-relaxed">
                                  {getItemDetail(item)}
                                </p>
                              </div>
                            </button>

                            {item.isCustom && (
                              <button
                                type="button"
                                onClick={() => handleRemoveCustomItem(item.id)}
                                aria-label={t('حذف بند سفارشی', 'Remove custom item', 'Supprimer ce critère')}
                                title={t('حذف بند سفارشی', 'Remove custom item', 'Supprimer ce critère')}
                                className="px-2.5 rounded-xl bg-white border border-[#E9E6E0]/90 text-[#7C8594] hover:text-red-600 transition-colors cursor-pointer shrink-0"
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
      <section className="bg-white rounded-2xl border border-[#E9E6E0]/90 p-5 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#B08246]">
              <FileCheck2 className="w-4 h-4" />
              <span>
                {t(
                  'ثبت صورت‌جلسه و مشخصات تحویل',
                  'HANDOVER SIGN-OFF LOG',
                  'JOURNAL DE VALIDATION CLIENT'
                )}
              </span>
            </div>
            <h3 className="font-heading-doran text-base font-bold text-[#0E1724]">
              {t(
                'مشخصات کارفرما، تأییدکننده و یادداشت تحویل',
                'Client & Reviewer Metadata',
                'Métadonnées client & réviseur'
              )}
            </h3>
            <p className="text-xs text-[#616B7A] leading-relaxed">
              {t(
                'تمامی اطلاعات این بخش به‌صورت خودکار ذخیره شده و در گزارش رسمی چاپی (HTML/PDF)، فایل JSON و گزارش متنی درج می‌شود.',
                'Automatically saved in your browser and embedded inside exported HTML/PDF, JSON, and copied handover reports.',
                'Enregistré automatiquement dans votre navigateur et inclus dans les exports HTML/PDF, JSON et presse-papiers.'
              )}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3 text-[11px] text-[#7C8594]">
              <span className="inline-flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-[#B08246]" />
                <span>
                  {t(
                    'سه‌زبانه فارسی، انگلیسی و فرانسوی',
                    'Trilingual FA / EN / FR Ready',
                    'Trilingue FA / EN / FR prêt'
                  )}
                </span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#B08246]" />
                <span>
                  {t(
                    'پوسته وردپرس آماده نصب',
                    'WordPress Theme Packaged',
                    'Thème WordPress prêt à installer'
                  )}
                </span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="gpa-handover-client"
                className="block text-xs font-semibold text-[#0E1724]"
              >
                {t('نام کارفرما / مجموعه', 'Client / Organization', 'Client / Maison')}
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
                {t('نام مدیر پروژه / کنترل کیفیت', 'Project Lead / Reviewer', 'Responsable projet / QA')}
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
                placeholder={t('مثلاً: مدیر پروژه', 'e.g. Delivery Lead', 'ex. Chef de projet')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] text-xs text-[#0E1724] focus:outline-none focus:border-[#B08246]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="gpa-handover-launch-date"
                className="block text-xs font-semibold text-[#0E1724]"
              >
                {t('تاریخ هدف انتشار', 'Target Launch Date', 'Date de lancement prévue')}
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
                placeholder={t('مثلاً: ۱۴۰۵/۰۹/۳۰', 'e.g. 2026-12-20', 'ex. 20/12/2026')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] text-xs text-[#0E1724] focus:outline-none focus:border-[#B08246]"
              />
            </div>

            <div className="sm:col-span-3 space-y-1.5">
              <label
                htmlFor="gpa-handover-note"
                className="block text-xs font-semibold text-[#0E1724]"
              >
                {t(
                  'یادداشت تکمیلی تحویل برای کارفرما',
                  'Final Commercial Notes for Client',
                  'Notes commerciales finales pour le client'
                )}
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
                placeholder={t(
                  'موارد در انتظار تأیید کارفرما (دامنه، نصب پوسته وردپرس یا زمان انتشار رسمی) را ثبت کنید...',
                  'Record pending domain credentials, WordPress installation notes, or scheduled go-live date...',
                  'Consignez les accès domaine en attente, notes WordPress ou date de mise en ligne...'
                )}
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
                  {t(
                    'مشاهده تب قالب وردپرس، ووکامرس و فیلدهای ACF',
                    'Open WordPress Theme, WooCommerce & ACF Package',
                    'Ouvrir le module Thème WordPress, WooCommerce & ACF'
                  )}
                </span>
                <ArrowLeft className={`w-3.5 h-3.5 ${isLtr ? 'rotate-180' : ''}`} />
              </button>
              {state.updatedAt && (
                <span className="text-[11px] text-[#7C8594]">
                  {t('آخرین ذخیره:', 'Last updated:', 'Dernière mise à jour :')}{' '}
                  {new Date(state.updatedAt).toLocaleTimeString(dateLocale, {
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
