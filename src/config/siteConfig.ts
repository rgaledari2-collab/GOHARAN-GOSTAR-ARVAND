/**
 * معماری Data-Driven و WordPress-Ready از روز اول (طبق ۳ قانون طلایی):
 * ۱. قانون ۱ (جداسازی کامل طراحی از محتوا): تمامی متون، عناوین، شماره‌های تماس، ایمیل‌ها، اسلایدها، کارت‌های صفحه اصلی و موجودیت‌های کاتالوگ از لایه داده مرکزی خوانده می‌شوند.
 * ۲. قانون ۲ (مسیردهی استاندارد فایل‌ها و تصاویر): تابع resolveAssetUrl به‌صورت خودکار مسیر ریشه قالب وردپرس (get_template_directory_uri) یا متغیر محیطی BASE_URL را اعمال می‌کند.
 * ۳. قانون ۳ (پل ارتباطی کامل WordPress): پشتیبانی هم‌زمان از تزریق مستقیم PHP (window.__WP_INITIAL_DATA__)، فراخوانی Headless REST API (/wp-json/tsi/v1/bootstrap) و ثبت فرم‌های استعلام در دیتابیس وردپرس (/wp-json/tsi/v1/inquiries).
 */

import heroPortImg from '../assets/images/hero_port_logistics_1793884480654.webp';
import petrochemicalImg from '../assets/images/petrochemical_industrial_supply_1793884480691.webp';
import headquartersImg from '../assets/images/executive_trade_headquarters_1793884481440.webp';
import airCargoImg from '../assets/images/air_cargo_charter_1793884484130.webp';
import heroFacetedGemsImg from '../assets/images/hero_faceted_gemstones_1795335405828.webp';
import heroFineJewelryImg from '../assets/images/hero_fine_jewelry_pearls_1795335405482.webp';
import heroGemologyRoughImg from '../assets/images/hero_gemology_rough_turquoise_1795335403656.webp';
import catCabochonImg from '../assets/images/cat_cabochon_turquoise_1795335405654.webp';
import catRoughCrystalsImg from '../assets/images/cat_rough_crystals_1795335406579.webp';
import gemEmeraldDemantoidImg from '../assets/images/gem_emerald_demantoid_macro_1795862388543.webp';
import gemNaturalPearlsImg from '../assets/images/gem_natural_pearls_luxury_1795862385739.webp';
import gemLabCertImg from '../assets/images/gem_lab_certification_desk_1795862386684.webp';
import colPersianHeritageImg from '../assets/images/col_persian_heritage_saffron_1795862388354.webp';
import type {
  CategoryItem,
  AttributeDefinition,
  BrandItem,
  SupplierItem,
  SupplyOfferItem,
  ProductDocumentItem,
  ProductItem,
  IndustryItem,
  ServiceItem,
  KnowledgeArticle,
  IranProvinceHub,
  InquirySubmissionRecord,
} from '../data/tradeHouseData';
import {
  extractAcfGemologyFields,
  mapWooCommerceProductToGpaEntities,
  type WooCommerceRestProduct,
} from '../utils/wpWooAndAcfMapper';

export interface WordPressBootstrapPayload {
  siteConfig?: Partial<SiteConfig>;
  categories?: CategoryItem[];
  attributes?: AttributeDefinition[];
  brands?: BrandItem[];
  suppliers?: SupplierItem[];
  products?: ProductItem[];
  supplyOffers?: SupplyOfferItem[];
  documents?: ProductDocumentItem[];
  industries?: IndustryItem[];
  services?: ServiceItem[];
  articles?: KnowledgeArticle[];
  hubs?: IranProvinceHub[];
  inquiries?: InquirySubmissionRecord[];
}

declare global {
  interface Window {
    /** مسیر ریشه قالب وردپرس که توسط wp_localize_script و get_template_directory_uri() تزریق می‌شود */
    __WP_THEME_URI__?: string;
    /** آدرس ریشه REST API وردپرس (مثلاً /wp-json/tsi/v1) */
    __WP_API_ROOT__?: string;
    /** توکن امنیتی REST API وردپرس (wp_create_nonce('wp_rest')) */
    __WP_NONCE__?: string;
    /** داده‌های اولیه که مستقیم از دیتابیس وردپرس (CPT / ACF / Options) در صفحه تزریق می‌شوند */
    __WP_INITIAL_DATA__?: WordPressBootstrapPayload;
  }
}

/**
 * قانون ۲: تابع استاندارد مسیردهی فایل‌ها و تصاویر
 * اگر پروژه داخل قالب وردپرس باشد، از window.__WP_THEME_URI__ (معادل get_template_directory_uri) استفاده می‌کند؛
 * و در محیط React/Vite از متغیر ریشه یا ماژول باندل‌شده بهره می‌برد.
 */
/**
 * بررسی امن بودن پیوندهای خروجی تا طرح‌های خطرناک مثل javascript: یا data: در href/src رندر نشوند.
 */
export function isSafeExternalUrl(rawUrl?: string): boolean {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl, typeof window !== 'undefined' ? window.location.origin : 'https://gpauniverse.com');
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function resolveAssetUrl(assetPathOrBundledUrl: string): string {
  if (!assetPathOrBundledUrl) return '';
  if (
    assetPathOrBundledUrl.startsWith('http://') ||
    assetPathOrBundledUrl.startsWith('https://')
  ) {
    return assetPathOrBundledUrl;
  }
  if (assetPathOrBundledUrl.startsWith('data:')) {
    return /^data:image\/(png|jpe?g|webp|gif);/i.test(assetPathOrBundledUrl)
      ? assetPathOrBundledUrl
      : '';
  }
  if (/^\s*(javascript|vbscript):/i.test(assetPathOrBundledUrl)) {
    return '';
  }

  const wpThemeUri =
    typeof window !== 'undefined' && window.__WP_THEME_URI__
      ? window.__WP_THEME_URI__.replace(/\/$/, '')
      : '';

  if (wpThemeUri && !assetPathOrBundledUrl.startsWith('/src/')) {
    const cleanRel = assetPathOrBundledUrl.replace(/^\//, '');
    return `${wpThemeUri}/${cleanRel}`;
  }

  if (assetPathOrBundledUrl.startsWith('/assets/')) {
    const baseUrl = import.meta.env.BASE_URL || './';
    const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    return `${normalizedBase}${assetPathOrBundledUrl.replace(/^\//, '')}`;
  }

  return assetPathOrBundledUrl;
}

/** تصاویر باندل‌شده با import استاندارد (قانون ۲) */
export const BUNDLED_STUDIO_ASSETS = {
  gpaLogo: resolveAssetUrl('/assets/aistudio/IMG_20261110_144428_111_999a3512.jpg'),
  heroLogistics: resolveAssetUrl(heroPortImg),
  petrochemical: resolveAssetUrl(petrochemicalImg),
  headquarters: resolveAssetUrl(headquartersImg),
  airCargo: resolveAssetUrl(airCargoImg),
  heroFacetedGems: resolveAssetUrl(heroFacetedGemsImg),
  heroFineJewelry: resolveAssetUrl(heroFineJewelryImg),
  heroGemologyRough: resolveAssetUrl(heroGemologyRoughImg),
  catCabochon: resolveAssetUrl(catCabochonImg),
  catRoughCrystals: resolveAssetUrl(catRoughCrystalsImg),
  gemEmeraldDemantoid: resolveAssetUrl(gemEmeraldDemantoidImg),
  gemNaturalPearls: resolveAssetUrl(gemNaturalPearlsImg),
  gemLabCertification: resolveAssetUrl(gemLabCertImg),
  colPersianHeritage: resolveAssetUrl(colPersianHeritageImg),
  // تصاویر واقعی و اختصاصی آپلودشده توسط تجارتخانه گوهران پارس اروند
  realDemantoidFaceted: resolveAssetUrl('/assets/aistudio/InShot_20261217_010452763_b93376f9.jpg'),
  realRoughBlueTourmaline: resolveAssetUrl('/assets/aistudio/InShot_20261125_143350625_bf8c2cae.jpg'),
  realIgiReports: resolveAssetUrl('/assets/aistudio/IMG_20261217_121550_607_79ff5d9a.jpg'),
  realPearlsSilk: resolveAssetUrl('/assets/aistudio/InShot_20261215_020518701_2f069ba5.jpg'),
  realDemantoidLoupe: resolveAssetUrl('/assets/aistudio/InShot_20261215_020652132_ec0e2b54.jpg'),
  realTurquoisePendant: resolveAssetUrl('/assets/aistudio/20251022_095817_b35bc009.jpg'),
  realOpalPearlJewelry: resolveAssetUrl('/assets/aistudio/file_000000000e0c82109a31fd0fba53722b_3c66d4c6.png'),
  // تصاویر جدید اختصاصی برای معرفی گوهرهای شاخص صفحه اصلی و گالری پرونده آثار
  realDemantoidRow: resolveAssetUrl('/assets/aistudio/file_000000009e9c821090a8600c1d6f7508_7094bf6c.png'),
  realAfghanistanParadise: resolveAssetUrl('/assets/aistudio/file_00000000cc6c8210bd6599e5f075ff28_6dab0279.png'),
  realTurquoiseShowcase: resolveAssetUrl('/assets/aistudio/IMG_20261218_231742_532_b7de3f66.jpg'),
  realPearlsQuartet: resolveAssetUrl('/assets/aistudio/file_00000000df3881f48de5b75ea41cb9ad_bbdfc5ea.png'),
  // کارت‌های شناسنامه، اینکلوژن دُم‌اسبی، زمرد پنجشیر و جفت دمانتوئید دارای گزارش IGI
  realDemantoidHorsetailPlate: resolveAssetUrl('/assets/aistudio/InShot_20251101_143620616_4060bd50.jpg'),
  realDemantoidCardPlate: resolveAssetUrl('/assets/aistudio/InShot_20251029_223915036_1a5eb2bf.jpg'),
  realPanjshirEmeraldPlate: resolveAssetUrl('/assets/aistudio/InShot_20251030_010520600_871a577f.jpg'),
  realDemantoidIgiPair: resolveAssetUrl('/assets/aistudio/file_000000003fcc81f5b32ee5e9adcfc767_85dfdf4f.png'),
};

/**
 * کلاس کادربندی بهینه (object-position) برای هر تصویر واقعی آپلودشده
 * تا گوهر اصلی همیشه در مرکز دید بماند و واترمارک گوشه عکس‌ها بریده نشود.
 */
export function getCatalogImageFocalClass(src?: string): string {
  if (!src) return 'object-center';
  if (src.includes('InShot_20261217_010452763_b93376f9')) return 'object-[50%_54%]';
  if (src.includes('InShot_20261125_143350625_bf8c2cae')) return 'object-[50%_46%]';
  if (src.includes('IMG_20261217_121550_607_79ff5d9a')) return 'object-center';
  if (src.includes('InShot_20261215_020518701_2f069ba5')) return 'object-[50%_46%]';
  if (src.includes('InShot_20261215_020652132_ec0e2b54')) return 'object-[50%_42%]';
  if (src.includes('20251022_095817_b35bc009')) return 'object-[50%_44%]';
  if (src.includes('file_000000000e0c82109a31fd0fba53722b_3c66d4c6')) return 'object-[50%_48%]';
  if (src.includes('file_000000009e9c821090a8600c1d6f7508_7094bf6c')) return 'object-[50%_52%]';
  if (src.includes('file_00000000cc6c8210bd6599e5f075ff28_6dab0279')) return 'object-center';
  if (src.includes('IMG_20261218_231742_532_b7de3f66')) return 'object-center';
  if (src.includes('file_00000000df3881f48de5b75ea41cb9ad_bbdfc5ea')) return 'object-center';
  if (src.includes('InShot_20251101_143620616_4060bd50')) return 'object-center';
  if (src.includes('InShot_20251029_223915036_1a5eb2bf')) return 'object-center';
  if (src.includes('InShot_20251030_010520600_871a577f')) return 'object-center';
  if (src.includes('file_000000003fcc81f5b32ee5e9adcfc767_85dfdf4f')) return 'object-center';
  return 'object-center';
}

export interface HeroSlideConfig {
  id: string;
  kicker: string;
  titleWhite: string;
  titleGold: string;
  description: string;
  bgImage: string;
  bgAlt: string;
}

export interface FloatingCategoryCardConfig {
  id: string;
  title: string;
  subtitle: string;
  slug: string;
  image: string;
  visualType: string;
}

export interface BentoSelectedProductConfig {
  id: string;
  slug: string;
  title: string;
  code: string;
  subtitle: string;
  visualType: string;
  image: string;
}

export type SiteLanguage = 'fa' | 'en' | 'fr';

export interface NavLeafItemConfig {
  id: string;
  labelFa: string;
  labelEn: string;
  labelFr?: string;
  slug: string;
  searchQuery?: string;
  externalUrl?: string;
  featured?: boolean;
  children?: NavLeafItemConfig[];
}

export interface NavSubItemConfig {
  id: string;
  labelFa: string;
  labelEn: string;
  labelFr?: string;
  subtitleFa: string;
  subtitleEn: string;
  subtitleFr?: string;
  slug: string;
  targetPage:
    | 'home'
    | 'about'
    | 'products'
    | 'category-landing'
    | 'services'
    | 'knowledge'
    | 'downloads'
    | 'inquiry'
    | 'contact'
    | 'discover-iran';
  searchQuery?: string;
  disabled?: boolean;
  items?: NavLeafItemConfig[];
}

export interface NavMenuItemConfig {
  id:
    | 'home'
    | 'about-us'
    | 'gemstones-jewelry'
    | 'collections'
    | 'catalogue'
    | 'fairs-news'
    | 'discover-iran'
    | 'shop'
    | 'contact-us';
  order: number;
  labelFa: string;
  labelEn: string;
  labelFr?: string;
  targetPage:
    | 'home'
    | 'about'
    | 'products'
    | 'category-landing'
    | 'services'
    | 'knowledge'
    | 'downloads'
    | 'inquiry'
    | 'contact'
    | 'discover-iran';
  disabled?: boolean;
  badgeFa?: string;
  badgeEn?: string;
  badgeFr?: string;
  children?: NavSubItemConfig[];
}

export interface SiteConfig {
  identity: {
    persianBrandName: string;
    brandName: string;
    brandTagline: string;
    shortCode: string;
    logoUrl: string;
    persianSubtitle: string;
    footerDescription: string;
    copyrightText: string;
    footerPromises: string[];
  };
  contact: {
    phoneDisplay: string;
    phoneHref: string;
    email: string;
    address: string;
    whatsappUrl: string;
    whatsappDisplay: string;
    instagramUrl: string;
    instagramHandle: string;
  };
  navigationMenu: NavMenuItemConfig[];
  hero: {
    slides: HeroSlideConfig[];
    searchPlaceholder: string;
    searchButtonLabel: string;
    popularSearchesLabel: string;
    popularSearches: { label: string; q: string }[];
    quickCards: {
      id: string;
      title: string;
      subtitle: string;
      targetPage: 'inquiry' | 'products' | 'industries' | 'services' | 'knowledge';
      iconKey: 'handshake' | 'box' | 'factory' | 'book';
    }[];
  };
  floatingCategories: {
    kicker: string;
    titlePreset1: string;
    titlePreset2: string;
    viewAllLabel: string;
    preset1: FloatingCategoryCardConfig[];
    preset2: FloatingCategoryCardConfig[];
  };
  bentoRow1: {
    companyIntro: {
      title: string;
      subtitle: string;
      ctaLabel: string;
      modalKicker: string;
      modalTitle: string;
      modalBadge: string;
      modalDescription: string;
      modalHighlights: { title: string; subtitle: string }[];
      modalButtonLabel: string;
    };
    selectedProducts: {
      title: string;
      viewAllLabel: string;
      items: BentoSelectedProductConfig[];
    };
    capabilities: {
      title: string;
      subtitle: string;
      ctaLabel: string;
      pillars: {
        id: string;
        title: string;
        iconKey: 'shield' | 'warehouse' | 'handshake' | 'globe';
      }[];
    };
  };
  bentoRow2: {
    partnershipFlow: {
      kicker: string;
      title: string;
      subtitle: string;
      ctaLabel: string;
      steps: { num: string; title: string; subtitle: string }[];
    };
    globalSupply: {
      kicker: string;
      title: string;
      ctaLabel: string;
      metrics: {
        title: string;
        subtitle: string;
        iconKey: 'zap' | 'shield' | 'globe';
      }[];
    };
  };
  partnerBrandsStrip: {
    title: string;
    brands: { name: string; style: string }[];
  };
  bottomFeatureCards: {
    id: string;
    title: string;
    subtitle: string;
    targetPage: 'inquiry' | 'industries' | 'services' | 'knowledge';
    iconKey: 'handshake' | 'factory' | 'book';
    bgImage: string;
  }[];
  specimenArchiveSection: {
    kicker: string;
    title: string;
    ctaLabel: string;
  };
}

/**
 * معماری کامل و به‌روزرسانی‌شده منوی اصلی ۷ بخشی و زیرمجموعه‌های چندسطحی (دقیقاً مطابق نقشه اصلاح‌شده ارسالی):
 * 1. Home (خانه)
 * 2. About Us (درباره ما)
 * 3. Gemstones & Jewelry (سنگ‌های قیمتی و جواهرات) -> ۸ زیرمجموعه کامل:
 *    - Faceted gemstones (۳۱ گونه گوهرسنگ تراش فست)
 *    - Cabochon gemstones (۱۶ گونه گوهرسنگ دامله / کابوشن)
 *    - Rough gemstones (۵ گونه گوهرسنگ راف / خام)
 *    - Jewelry (۸ زیرشاخه جواهرات)
 *    - Pearl (مروارید — ۷ زیرشاخه)
 *    - Accessories (اکسسوری‌ها)
 *    - Gemological services (گزارش‌های بین‌المللی GIA/IGI/GRS/HRD و گزارش‌های داخلی AGSI)
 *    - Education (آموزش)
 * 4. Collections (کلکسیون‌ها) -> ۷ زیرمجموعه
 * 5. Discover Iran (کشف ایران — غیرفعال در حال حاضر اما موجود در ساختار سایت)
 * 6. Shop (فروشگاه)
 * 7. Contact Us (تماس با ما — صفحه اختصاصی با واتساپ، اینستاگرام و فرم ارسال ایمیل به info@)
 */
export const DEFAULT_NAVIGATION_MENU: NavMenuItemConfig[] = [
  {
    id: 'home',
    order: 1,
    labelFa: 'خانه',
    labelEn: 'Home',
    labelFr: 'Accueil',
    targetPage: 'home',
  },
  {
    id: 'about-us',
    order: 2,
    labelFa: 'درباره ما',
    labelEn: 'About Us',
    labelFr: 'À propos',
    targetPage: 'about',
  },
  {
    id: 'gemstones-jewelry',
    order: 3,
    labelFa: 'سنگ‌های قیمتی و جواهرات',
    labelEn: 'Gemstones & Jewelry',
    labelFr: 'Pierres précieuses & Joaillerie',
    targetPage: 'products',
    children: [
      {
        id: 'faceted-gemstones',
        labelFa: 'گوهرسنگ‌های تراش فست',
        labelEn: 'Faceted gemstones',
        labelFr: 'Pierres facettées',
        subtitleFa: '۳۱ گونه گوهرسنگ اصیل با تراش فست استاندارد و شناسنامه معتبر',
        subtitleEn: '31 precision-cut natural gemstones with certified grading',
        subtitleFr: '31 variétés de gemmes naturelles taillées avec certificat gemmologique',
        slug: 'faceted-gemstones',
        targetPage: 'products',
        searchQuery: 'Faceted',
        items: [
          {
            id: 'fac-demantoid-garnet',
            labelFa: 'گارنت دمانتوئید',
            labelEn: 'Demantoid garnet',
            labelFr: 'Grenat démantoïde',
            slug: 'demantoid-garnet',
            searchQuery: 'Demantoid garnet',
            featured: true,
          },
          {
            id: 'fac-diamond',
            labelFa: 'الماس',
            labelEn: 'Diamond',
            labelFr: 'Diamant',
            slug: 'diamond',
            searchQuery: 'Diamond',
            featured: true,
          },
          {
            id: 'fac-emerald',
            labelFa: 'زمرد',
            labelEn: 'Emerald',
            labelFr: 'Émeraude',
            slug: 'emerald',
            searchQuery: 'Emerald',
            featured: true,
          },
          {
            id: 'fac-ruby',
            labelFa: 'روبی (یاقوت سرخ)',
            labelEn: 'Ruby',
            labelFr: 'Rubis',
            slug: 'ruby',
            searchQuery: 'Ruby',
            featured: true,
          },
          {
            id: 'fac-sapphire',
            labelFa: 'سافایر (یاقوت‌های کبود و رنگی)',
            labelEn: 'Sapphire (Blue & Fancy)',
            labelFr: 'Saphir (Bleu & Couleur)',
            slug: 'sapphire',
            searchQuery: 'Sapphire',
            featured: true,
          },
          {
            id: 'fac-spinel',
            labelFa: 'اسپینل (لعل)',
            labelEn: 'Spinel',
            labelFr: 'Spinelle',
            slug: 'spinel',
            searchQuery: 'Spinel',
          },
          {
            id: 'fac-tourmaline',
            labelFa: 'تورمالین',
            labelEn: 'Tourmaline',
            labelFr: 'Tourmaline',
            slug: 'tourmaline',
            searchQuery: 'Tourmaline',
          },
          {
            id: 'fac-tanzanite',
            labelFa: 'تانزانایت',
            labelEn: 'Tanzanite',
            labelFr: 'Tanzanite',
            slug: 'tanzanite',
            searchQuery: 'Tanzanite',
          },
          {
            id: 'fac-tsavorite-garnet',
            labelFa: 'ساورایت',
            labelEn: 'Tsavorite garnet',
            labelFr: 'Grenat tsavorite',
            slug: 'tsavorite-garnet',
            searchQuery: 'Tsavorite garnet',
          },
          {
            id: 'fac-aquamarine',
            labelFa: 'آکوامارین',
            labelEn: 'Aquamarine',
            labelFr: 'Aigue-marine',
            slug: 'aquamarine',
            searchQuery: 'Aquamarine',
          },
          {
            id: 'fac-topaz',
            labelFa: 'توپاز',
            labelEn: 'Topaz',
            labelFr: 'Topaze',
            slug: 'topaz',
            searchQuery: 'Topaz',
          },
          {
            id: 'fac-peridot',
            labelFa: 'زبرجد (پریدوت)',
            labelEn: 'Peridot',
            labelFr: 'Péridot',
            slug: 'peridot',
            searchQuery: 'Peridot',
          },
          {
            id: 'fac-amethyst',
            labelFa: 'آمتیست',
            labelEn: 'Amethyst',
            labelFr: 'Améthyste',
            slug: 'amethyst',
            searchQuery: 'Amethyst',
          },
          {
            id: 'fac-citrine',
            labelFa: 'سیترین',
            labelEn: 'Citrine',
            labelFr: 'Citrine',
            slug: 'citrine',
            searchQuery: 'Citrine',
          },
          {
            id: 'fac-ametrine',
            labelFa: 'آمترین',
            labelEn: 'Ametrine',
            labelFr: 'Amétrine',
            slug: 'ametrine',
            searchQuery: 'Ametrine',
          },
          {
            id: 'fac-alexandrite',
            labelFa: 'الکساندریت',
            labelEn: 'Alexandrite',
            labelFr: 'Alexandrite',
            slug: 'alexandrite',
            searchQuery: 'Alexandrite',
          },
          {
            id: 'fac-andradite-garnet',
            labelFa: 'گارنت آندرادیت',
            labelEn: 'Andradite garnet',
            labelFr: 'Grenat andradite',
            slug: 'andradite-garnet',
            searchQuery: 'Andradite garnet',
          },
          {
            id: 'fac-rhodolite-garnet',
            labelFa: 'گارنت رودولیت',
            labelEn: 'Rhodolite garnet',
            labelFr: 'Grenat rhodolite',
            slug: 'rhodolite-garnet',
            searchQuery: 'Rhodolite garnet',
          },
          {
            id: 'fac-malaia-garnet',
            labelFa: 'گارنت مالایا',
            labelEn: 'Malaia garnet',
            labelFr: 'Grenat malaia',
            slug: 'malaia-garnet',
            searchQuery: 'Malaia garnet',
          },
          {
            id: 'fac-spessartite-garnet',
            labelFa: 'گارنت اسپاسارتیت',
            labelEn: 'Spessartite garnet',
            labelFr: 'Grenat spessartite',
            slug: 'spessartite-garnet',
            searchQuery: 'Spessartite garnet',
          },
          {
            id: 'fac-pyrope-almandine',
            labelFa: 'پایروپ و آلماندین',
            labelEn: 'Pyrope & Almandine',
            labelFr: 'Pyrope & Almandin',
            slug: 'pyrope-and-almandine',
            searchQuery: 'Pyrope & Almandine',
          },
          {
            id: 'fac-quartz',
            labelFa: 'کوارتز',
            labelEn: 'Quartz',
            labelFr: 'Quartz',
            slug: 'quartz-faceted',
            searchQuery: 'Quartz',
          },
          {
            id: 'fac-diopside',
            labelFa: 'دیوپسید',
            labelEn: 'Diopside',
            labelFr: 'Diopside',
            slug: 'diopside',
            searchQuery: 'Diopside',
          },
          {
            id: 'fac-spodumene',
            labelFa: 'اسپودومن',
            labelEn: 'Spodumene',
            labelFr: 'Spodumène',
            slug: 'spodumene',
            searchQuery: 'Spodumene',
          },
          {
            id: 'fac-zircon',
            labelFa: 'زیرکن',
            labelEn: 'Zircon',
            labelFr: 'Zircon',
            slug: 'zircon',
            searchQuery: 'Zircon',
          },
          {
            id: 'fac-kunzite',
            labelFa: 'کونزایت',
            labelEn: 'Kunzite',
            labelFr: 'Kunzite',
            slug: 'kunzite',
            searchQuery: 'Kunzite',
          },
          {
            id: 'fac-titanite-sphene',
            labelFa: 'تیتانیت (اسفن)',
            labelEn: 'Titanite (Sphene)',
            labelFr: 'Titanite (Sphène)',
            slug: 'titanite-sphene',
            searchQuery: 'Titanite Sphene',
          },
          {
            id: 'fac-grossular',
            labelFa: 'گروسولار',
            labelEn: 'Grossular',
            labelFr: 'Grossulaire',
            slug: 'grossular',
            searchQuery: 'Grossular',
          },
          {
            id: 'fac-other-beryls',
            labelFa: 'سایر بریل‌ها',
            labelEn: 'Other Beryls',
            labelFr: 'Autres béryls',
            slug: 'other-beryls',
            searchQuery: 'Other Beryls',
          },
          {
            id: 'fac-afghanite',
            labelFa: 'افغانایت',
            labelEn: 'Afghanite',
            labelFr: 'Afghanite',
            slug: 'afghanite',
            searchQuery: 'Afghanite',
          },
          {
            id: 'fac-other-faceted',
            labelFa: 'سایر گوهرسنگ‌های تراش فست',
            labelEn: 'Other Faceted gemstones',
            labelFr: 'Autres pierres facettées',
            slug: 'other-faceted-gemstones',
            searchQuery: 'Faceted gemstones',
          },
        ],
      },
      {
        id: 'cabochon-gemstones',
        labelFa: 'گوهرسنگ‌های دامله (کابوشن)',
        labelEn: 'Cabochon gemstones',
        labelFr: 'Pierres cabochon',
        subtitleFa: '۱۶ گونه گوهرسنگ دامله و کلکسیونی با صیقل آینه‌ای',
        subtitleEn: '16 curated smooth-domed cabochon natural gemstones',
        subtitleFr: '16 variétés de cabochons naturels au poli miroir',
        slug: 'cabochon-gemstones',
        targetPage: 'products',
        searchQuery: 'Cabochon',
        items: [
          {
            id: 'cab-demantoid-garnet',
            labelFa: 'گارنت دمانتوئید',
            labelEn: 'Demantoid garnet',
            labelFr: 'Grenat démantoïde',
            slug: 'cabochon-demantoid-garnet',
            searchQuery: 'Demantoid garnet',
          },
          {
            id: 'cab-corundum',
            labelFa: 'کروندوم (یاقوت)',
            labelEn: 'Corundum',
            labelFr: 'Corindon',
            slug: 'cabochon-corundum',
            searchQuery: 'Corundum',
          },
          {
            id: 'cab-turquoise',
            labelFa: 'فیروزه',
            labelEn: 'Turquoise',
            labelFr: 'Turquoise',
            slug: 'cabochon-turquoise',
            searchQuery: 'Turquoise',
            featured: true,
          },
          {
            id: 'cab-opal',
            labelFa: 'اوپال',
            labelEn: 'Opal',
            labelFr: 'Opale',
            slug: 'cabochon-opal',
            searchQuery: 'Opal',
          },
          {
            id: 'cab-agate',
            labelFa: 'عقیق',
            labelEn: 'Agate',
            labelFr: 'Agate',
            slug: 'cabochon-agate',
            searchQuery: 'Agate',
          },
          {
            id: 'cab-quartz',
            labelFa: 'کوارتز',
            labelEn: 'Quartz',
            labelFr: 'Quartz',
            slug: 'cabochon-quartz',
            searchQuery: 'Quartz',
          },
          {
            id: 'cab-lapis-lazuli',
            labelFa: 'لاجورد',
            labelEn: 'Lapis lazuli',
            labelFr: 'Lapis-lazuli',
            slug: 'cabochon-lapis-lazuli',
            searchQuery: 'Lapis lazuli',
          },
          {
            id: 'cab-labradorite',
            labelFa: 'لابرادوریت',
            labelEn: 'Labradorite',
            labelFr: 'Labradorite',
            slug: 'cabochon-labradorite',
            searchQuery: 'Labradorite',
          },
          {
            id: 'cab-tiger-eye',
            labelFa: 'چشم ببر',
            labelEn: 'Tiger Eye',
            labelFr: 'Œil-de-tigre',
            slug: 'cabochon-tiger-eye',
            searchQuery: 'Tiger Eye',
          },
          {
            id: 'cab-chrysoberyl',
            labelFa: 'کریزوبریل',
            labelEn: 'Chrysoberyl',
            labelFr: 'Chrysobéryl',
            slug: 'cabochon-chrysoberyl',
            searchQuery: 'Chrysoberyl',
          },
          {
            id: 'cab-chrysocolla',
            labelFa: 'کریزوکولا',
            labelEn: 'Chrysocolla',
            labelFr: 'Chrysocolle',
            slug: 'cabochon-chrysocolla',
            searchQuery: 'Chrysocolla',
          },
          {
            id: 'cab-jade',
            labelFa: 'یشم (جید)',
            labelEn: 'Jade',
            labelFr: 'Jade',
            slug: 'cabochon-jade',
            searchQuery: 'Jade',
          },
          {
            id: 'cab-jet',
            labelFa: 'شبق (جت)',
            labelEn: 'Jet',
            labelFr: 'Jais',
            slug: 'cabochon-jet',
            searchQuery: 'Jet',
          },
          {
            id: 'cab-sunstone',
            labelFa: 'سنگ خورشید (سان‌استون)',
            labelEn: 'Sunstone',
            labelFr: 'Pierre de soleil',
            slug: 'cabochon-sunstone',
            searchQuery: 'Sunstone',
          },
          {
            id: 'cab-moonstone',
            labelFa: 'سنگ ماه (مون‌استون)',
            labelEn: 'Moonstone',
            labelFr: 'Pierre de lune',
            slug: 'cabochon-moonstone',
            searchQuery: 'Moonstone',
          },
          {
            id: 'cab-other-cabochon',
            labelFa: 'سایر گوهرسنگ‌های دامله',
            labelEn: 'Other cabochon gemstones',
            labelFr: 'Autres pierres cabochon',
            slug: 'other-cabochon-gemstones',
            searchQuery: 'Cabochon',
          },
        ],
      },
      {
        id: 'rough-gemstones',
        labelFa: 'گوهرسنگ‌های راف (خام)',
        labelEn: 'Rough gemstones',
        labelFr: 'Pierres brutes',
        subtitleFa: 'تأمین مستقیم راف معدنی و بلورهای طبیعی مناسب تراش',
        subtitleEn: 'Direct mine-to-market rough crystals and uncut gem parcels',
        subtitleFr: 'Cristaux bruts naturels et lots issus directement des mines',
        slug: 'rough-gemstones',
        targetPage: 'products',
        searchQuery: 'Rough',
        items: [
          {
            id: 'rough-demantoid-garnet',
            labelFa: 'گارنت دمانتوئید راف',
            labelEn: 'Demantoid garnet',
            labelFr: 'Grenat démantoïde brut',
            slug: 'rough-demantoid-garnet',
            searchQuery: 'Demantoid garnet rough',
          },
          {
            id: 'rough-emerald',
            labelFa: 'زمرد راف',
            labelEn: 'Emerald',
            labelFr: 'Émeraude brute',
            slug: 'rough-emerald',
            searchQuery: 'Emerald rough',
          },
          {
            id: 'rough-tourmaline',
            labelFa: 'تورمالین راف',
            labelEn: 'Tourmaline',
            labelFr: 'Tourmaline brute',
            slug: 'rough-tourmaline',
            searchQuery: 'Tourmaline rough',
          },
          {
            id: 'rough-garnet',
            labelFa: 'گارنت راف',
            labelEn: 'Garnet',
            labelFr: 'Grenat brut',
            slug: 'rough-garnet',
            searchQuery: 'Garnet rough',
          },
          {
            id: 'rough-other',
            labelFa: 'سایر گوهرسنگ‌های راف',
            labelEn: 'Other rough gemstones',
            labelFr: 'Autres pierres brutes',
            slug: 'other-rough-gemstones',
            searchQuery: 'Rough gemstones',
          },
        ],
      },
      {
        id: 'jewelry',
        labelFa: 'جواهرات',
        labelEn: 'Jewelry',
        labelFr: 'Haute Joaillerie',
        subtitleFa: 'مجموعه جواهرات با طراحی سفارشی و کلکسیونی مزین به گوهرسنگ‌های طبیعی',
        subtitleEn: 'Fine bespoke jewelry set with natural precious gemstones',
        subtitleFr: 'Créations joaillières serties de pierres précieuses naturelles certifiées',
        slug: 'jewelry',
        targetPage: 'products',
        searchQuery: 'Jewelry',
        items: [
          {
            id: 'jewelry-rings',
            labelFa: 'انگشتر',
            labelEn: 'Rings',
            labelFr: 'Bagues',
            slug: 'rings',
            searchQuery: 'Rings',
          },
          {
            id: 'jewelry-engagement-wedding',
            labelFa: 'حلقه نامزدی و ازدواج',
            labelEn: 'Engagement & Wedding Rings',
            labelFr: 'Bagues de fiançailles & Alliances',
            slug: 'engagement-wedding-rings',
            searchQuery: 'Engagement Wedding Rings',
          },
          {
            id: 'jewelry-earrings',
            labelFa: 'گوشواره',
            labelEn: 'Earrings',
            labelFr: "Boucles d'oreilles",
            slug: 'earrings',
            searchQuery: 'Earrings',
          },
          {
            id: 'jewelry-necklaces-pendants',
            labelFa: 'گردنبند و آویز',
            labelEn: 'Necklaces & Pendants',
            labelFr: 'Colliers & Pendentifs',
            slug: 'necklaces-and-pendants',
            searchQuery: 'Necklaces',
          },
          {
            id: 'jewelry-bracelets',
            labelFa: 'دستبند',
            labelEn: 'Bracelets',
            labelFr: 'Bracelets',
            slug: 'bracelets',
            searchQuery: 'Bracelets',
          },
          {
            id: 'jewelry-anklets',
            labelFa: 'پابند',
            labelEn: 'Anklets',
            labelFr: 'Chaînes de cheville',
            slug: 'anklets',
            searchQuery: 'Anklets',
          },
          {
            id: 'jewelry-brooches',
            labelFa: 'سنجاق سینه',
            labelEn: 'Brooches',
            labelFr: 'Broches',
            slug: 'brooches',
            searchQuery: 'Brooch',
          },
          {
            id: 'jewelry-sets',
            labelFa: 'سرویس و نیم‌ست جواهر',
            labelEn: 'Jewelry Sets',
            labelFr: 'Parures complètes',
            slug: 'jewelry-sets',
            searchQuery: 'Jewelry Sets',
          },
        ],
      },
      {
        id: 'pearl',
        labelFa: 'مروارید',
        labelEn: 'Pearl',
        labelFr: 'Perles de culture',
        subtitleFa: 'مرواریدهای پرورشی آب شیرین، آکویا، دریای جنوب و تاهیتی',
        subtitleEn: 'Cultured freshwater, Akoya, South Sea & Tahitian pearls',
        subtitleFr: 'Perles de culture d’eau douce, Akoya, mers du Sud et Tahiti',
        slug: 'pearl',
        targetPage: 'products',
        searchQuery: 'Pearl',
        items: [
          {
            id: 'pearl-rings',
            labelFa: 'انگشتر',
            labelEn: 'Rings',
            labelFr: 'Bagues',
            slug: 'pearl-rings',
            searchQuery: 'Pearl Rings',
          },
          {
            id: 'pearl-earrings',
            labelFa: 'گوشواره',
            labelEn: 'Earrings',
            labelFr: "Boucles d'oreilles",
            slug: 'pearl-earrings',
            searchQuery: 'Pearl Earrings',
          },
          {
            id: 'pearl-necklaces-pendants',
            labelFa: 'گردنبند و آویز',
            labelEn: 'Necklaces & Pendants',
            labelFr: 'Colliers & Pendentifs',
            slug: 'pearl-necklaces-and-pendants',
            searchQuery: 'Pearl Necklaces',
          },
          {
            id: 'pearl-bracelets',
            labelFa: 'دستبند',
            labelEn: 'Bracelets',
            labelFr: 'Bracelets',
            slug: 'pearl-bracelets',
            searchQuery: 'Pearl Bracelets',
          },
          {
            id: 'pearl-anklets',
            labelFa: 'پابند',
            labelEn: 'Anklets',
            labelFr: 'Chaînes de cheville',
            slug: 'pearl-anklets',
            searchQuery: 'Pearl Anklets',
          },
          {
            id: 'pearl-brooches',
            labelFa: 'سنجاق سینه',
            labelEn: 'Brooches',
            labelFr: 'Broches',
            slug: 'pearl-brooches',
            searchQuery: 'Pearl Brooch',
          },
          {
            id: 'pearl-sets',
            labelFa: 'سرویس و نیم‌ست جواهر',
            labelEn: 'Jewelry Sets',
            labelFr: 'Parures complètes',
            slug: 'pearl-sets',
            searchQuery: 'Pearl Sets',
          },
        ],
      },
      {
        id: 'accessories',
        labelFa: 'اکسسوری‌ها',
        labelEn: 'Accessories',
        labelFr: 'Accessoires de luxe',
        subtitleFa: 'اکسسوری‌های فاخر، جعبه‌های کلکسیونی و ملزومات گوهرشناسی',
        subtitleEn: 'Luxury gemstone accessories, bespoke pieces & presentation cases',
        subtitleFr: 'Accessoires précieux, écrins de collection et pièces sur mesure',
        slug: 'accessories',
        targetPage: 'products',
        searchQuery: 'Accessories',
      },
      {
        id: 'gemological-services',
        labelFa: 'خدمات گوهرشناسی',
        labelEn: 'Gemological services',
        labelFr: 'Services gemmologiques',
        subtitleFa: 'آزمایشگاه تخصصی تعیین اصالت و صدور شناسنامه بین‌المللی و ایرانی',
        subtitleEn: 'Certified laboratory testing, grading, and origin verification reports',
        subtitleFr: 'Analyses spectroscopiques, certification d’origine et rapports officiels',
        slug: 'gemological-services',
        targetPage: 'services',
        items: [
          {
            id: 'srv-intl-gem-reports',
            labelFa: 'گزارش‌های گوهرشناسی بین‌المللی',
            labelEn: 'International gemological reports',
            labelFr: 'Rapports gemmologiques internationaux',
            slug: 'international-gemological-reports',
            searchQuery: 'International gemological reports',
            children: [
              {
                id: 'srv-intl-gia',
                labelFa: 'گواهی GIA',
                labelEn: 'GIA',
                labelFr: 'Certificat GIA',
                slug: 'gia-report',
                searchQuery: 'GIA',
                externalUrl: 'https://www.gia.edu/',
              },
              {
                id: 'srv-intl-igi',
                labelFa: 'گواهی IGI',
                labelEn: 'IGI',
                labelFr: 'Certificat IGI',
                slug: 'igi-report',
                searchQuery: 'IGI',
                externalUrl: 'https://www.igi.org/',
              },
              {
                id: 'srv-intl-grs',
                labelFa: 'گواهی GRS',
                labelEn: 'GRS',
                labelFr: 'Certificat GRS',
                slug: 'grs-report',
                searchQuery: 'GRS',
                externalUrl: 'https://www.gemresearch.ch/',
              },
            ],
          },
          {
            id: 'srv-iran-gem-reports',
            labelFa: 'گزارش‌های گوهرشناسی ایران',
            labelEn: 'Iranian gemological reports',
            labelFr: 'Rapports gemmologiques d’Iran',
            slug: 'iranian-gemological-reports',
            searchQuery: 'Iranian gemological reports',
            children: [
              {
                id: 'srv-iran-gpa-reports',
                labelFa: 'گواهی AGSI',
                labelEn: 'AGSI',
                labelFr: 'Certificat AGSI',
                slug: 'agsi-reports',
                searchQuery: 'AGSI',
                externalUrl: 'https://gemagsi.com/',
              },
            ],
          },
        ],
      },
      {
        id: 'gem-education',
        labelFa: 'آموزش',
        labelEn: 'Education',
        labelFr: 'Formation gemmologique',
        subtitleFa: 'دوره‌ها، مقالات علمی و راهنمای تخصصی شناخت سنگ‌های قیمتی',
        subtitleEn: 'Specialized courses, gemology guides, and trade knowledge center',
        subtitleFr: 'Ateliers spécialisés, guides d’expertise et centre de savoir gemmologique',
        slug: 'education',
        targetPage: 'knowledge',
      },
    ],
  },
  {
    id: 'collections',
    order: 4,
    labelFa: 'کلکسیون‌ها',
    labelEn: 'Collections',
    labelFr: 'Collections',
    targetPage: 'products',
    children: [
      {
        id: 'col-persian-saffron',
        labelFa: 'زعفران اصیل ایرانی',
        labelEn: 'Persian Saffron',
        labelFr: 'Safran de Perse',
        subtitleFa: 'زعفران سرگل و سوپرنگین صادراتی با گواهی آنالیز آزمایشگاهی',
        subtitleEn: 'Export-grade Super Negin & Sargol Persian saffron',
        subtitleFr: 'Safran Super Negin d’exportation certifié ISO 3632',
        slug: 'persian-saffron',
        targetPage: 'products',
        searchQuery: 'Saffron',
      },
      {
        id: 'col-nuts-dried-fruits',
        labelFa: 'خشکبار و آجیل ممتاز',
        labelEn: 'Nuts & Dried Fruits',
        labelFr: 'Fruits secs & Pistaches',
        subtitleFa: 'پسته، بادام، کشمش و خشکبار دست‌چین صادراتی ایران',
        subtitleEn: 'Premium Iranian pistachios, almonds, and sun-dried fruits',
        subtitleFr: 'Pistaches d’Iran, amandes et fruits séchés sélectionnés',
        slug: 'nuts-and-dried-fruits',
        targetPage: 'products',
        searchQuery: 'Nuts',
      },
      {
        id: 'col-persian-kilims-carpets',
        labelFa: 'گلیم و فرش دستباف ایرانی',
        labelEn: 'Persian Kilims & Carpets',
        labelFr: 'Tapis & Kilims persans',
        subtitleFa: 'فرش‌های دستباف نفیس و گلیم‌های اصیل مناطق مختلف ایران',
        subtitleEn: 'Authentic handwoven Persian carpets and nomadic kilims',
        subtitleFr: 'Tapis de soie noués main et kilims traditionnels de Perse',
        slug: 'persian-kilims-and-carpets',
        targetPage: 'products',
        searchQuery: 'Carpet',
      },
      {
        id: 'col-persian-miniature-art',
        labelFa: 'هنر مینیاتور ایرانی',
        labelEn: 'Persian Miniature Art',
        labelFr: 'Art de la miniature persane',
        subtitleFa: 'آثار فاخر نگارگری، خاتم‌کاری و صنایع دستی کلکسیونی',
        subtitleEn: 'Masterpiece Persian miniature paintings and fine handicrafts',
        subtitleFr: 'Miniatures signées de maîtres d’Ispahan et artisanat d’art',
        slug: 'persian-miniature-art',
        targetPage: 'products',
        searchQuery: 'Miniature',
      },
      {
        id: 'col-mineral-specimens',
        labelFa: 'نمونه‌های کلکسیونی کانی و بلور',
        labelEn: 'Mineral Specimens',
        labelFr: 'Spécimens minéraux',
        subtitleFa: 'کانی‌ها و کریستال‌های طبیعی موزه‌ای از معادن شاخص ایران',
        subtitleEn: 'Museum-grade natural mineral and crystal specimens',
        subtitleFr: 'Cristaux naturels et spécimens minéralogiques de musée',
        slug: 'mineral-specimens',
        targetPage: 'products',
        searchQuery: 'Mineral',
      },
      {
        id: 'col-corporate-gifts',
        labelFa: 'هدایای سازمانی و نفیس',
        labelEn: 'Corporate Gifts',
        labelFr: "Cadeaux d'affaires",
        subtitleFa: 'پکیج‌های لوکس دیپلماتیک و هدایای اختصاصی مدیران B2B',
        subtitleEn: 'Bespoke executive and diplomatic luxury gift collections',
        subtitleFr: 'Coffrets diplomatiques et cadeaux prestigieux sur mesure',
        slug: 'corporate-gifts',
        targetPage: 'products',
        searchQuery: 'Gifts',
      },
      {
        id: 'col-other-products',
        labelFa: 'سایر محصولات',
        labelEn: 'Other Products',
        labelFr: 'Autres créations',
        subtitleFa: 'سایر آثار منتخب، کلکسیون‌ها و سفارش‌های اختصاصی گوهران پارس اروند',
        subtitleEn: 'Additional curated collections and bespoke editions by GPA UNIVERSE',
        subtitleFr: 'Autres collections exclusives et éditions privées GPA UNIVERSE',
        slug: 'other-products',
        targetPage: 'products',
      },
    ],
  },
  {
    id: 'discover-iran',
    order: 7,
    labelFa: 'کشف ایران',
    labelEn: 'Discover Iran',
    labelFr: "Découvrir l'Iran",
    targetPage: 'discover-iran',
    disabled: true,
    badgeFa: 'به‌زودی',
    badgeEn: 'Soon',
    badgeFr: 'Bientôt',
    children: [
      {
        id: 'disc-destinations',
        labelFa: 'مقاصد گردشگری',
        labelEn: 'Destinations',
        labelFr: 'Destinations',
        subtitleFa: 'معرفی شهرهای تاریخی و قطب‌های فرهنگی ایران',
        subtitleEn: 'Iconic cities, landscapes, and cultural regions of Iran',
        subtitleFr: 'Cités historiques et hauts lieux culturels de Perse',
        slug: 'destinations',
        targetPage: 'discover-iran',
        disabled: true,
      },
      {
        id: 'disc-historical-sites',
        labelFa: 'جاذبه‌ها و آثار تاریخی',
        labelEn: 'Historical Sites',
        labelFr: 'Sites historiques',
        subtitleFa: 'میراث جهانی یونسکو و بناهای باستانی ایران',
        subtitleEn: 'UNESCO World Heritage sites and ancient monuments',
        subtitleFr: 'Sites classés à l’UNESCO et monuments millénaires',
        slug: 'historical-sites',
        targetPage: 'discover-iran',
        disabled: true,
      },
      {
        id: 'disc-iranian-history',
        labelFa: 'تاریخ ایران',
        labelEn: 'Iranian History',
        labelFr: "Histoire de l'Iran",
        subtitleFa: 'مروری بر تمدن چند هزار ساله و تاریخ پارس',
        subtitleEn: 'Millennia of Persian civilization and chronicle',
        subtitleFr: 'Millénaires de civilisation et d’histoire perse',
        slug: 'iranian-history',
        targetPage: 'discover-iran',
        disabled: true,
      },
      {
        id: 'disc-persian-culture-heritage',
        labelFa: 'فرهنگ و میراث ایرانی',
        labelEn: 'Persian Culture & Heritage',
        labelFr: 'Culture & Patrimoine persan',
        subtitleFa: 'آیین‌ها، ادبیات، مهمان‌نوازی و میراث معنوی ایران',
        subtitleEn: 'Traditions, poetry, hospitality, and living heritage',
        subtitleFr: 'Traditions, poésie, hospitalité et patrimoine vivant',
        slug: 'persian-culture-and-heritage',
        targetPage: 'discover-iran',
        disabled: true,
      },
      {
        id: 'disc-arts-crafts',
        labelFa: 'هنرها و صنایع دستی',
        labelEn: 'Arts & Crafts',
        labelFr: 'Arts & Artisanat',
        subtitleFa: 'فیروزه‌کوبی، مینا، خاتم، سفال و هنرهای اصیل ایرانی',
        subtitleEn: 'Master artisans of turquoise inlay, enamel, and textiles',
        subtitleFr: 'Maîtres artisans de la marqueterie de turquoise et de l’émail',
        slug: 'arts-and-crafts',
        targetPage: 'discover-iran',
        disabled: true,
      },
      {
        id: 'disc-persian-cuisine',
        labelFa: 'آشپزی و خوراک ایرانی',
        labelEn: 'Persian Cuisine',
        labelFr: 'Gastronomie persane',
        subtitleFa: 'طعم‌های اصیل زعفران، پسته، ادویه‌ها و خوراک‌های سنتی',
        subtitleEn: 'Saffron-infused culinary artistry and regional flavors',
        subtitleFr: 'Saveurs raffinées au safran, pistache et épices nobles',
        slug: 'persian-cuisine',
        targetPage: 'discover-iran',
        disabled: true,
      },
      {
        id: 'disc-travel-guide',
        labelFa: 'راهنمای سفر',
        labelEn: 'Travel Guide',
        labelFr: 'Guide de voyage',
        subtitleFa: 'اطلاعات کاربردی سفر و بازدید بازرگانی از ایران',
        subtitleEn: 'Essential visitor and trade delegation travel guide',
        subtitleFr: 'Informations pratiques pour les visiteurs et délégations',
        slug: 'travel-guide',
        targetPage: 'discover-iran',
        disabled: true,
      },
    ],
  },
  {
    id: 'catalogue',
    order: 5,
    labelFa: 'کاتالوگ',
    labelEn: 'Catalogue',
    labelFr: 'Catalogue',
    targetPage: 'downloads',
  },
  {
    id: 'fairs-news',
    order: 6,
    labelFa: 'نمایشگاه‌ها و اخبار',
    labelEn: 'Fairs & News',
    labelFr: 'Salons & Actualités',
    targetPage: 'knowledge',
  },
  {
    id: 'shop',
    order: 8,
    labelFa: 'فروشگاه',
    labelEn: 'Shop',
    labelFr: 'Boutique',
    targetPage: 'products',
  },
  {
    id: 'contact-us',
    order: 9,
    labelFa: 'تماس با ما',
    labelEn: 'Contact Us',
    labelFr: 'Nous contacter',
    targetPage: 'contact',
  },
];

/**
 * قانون ۱: منبع واحد حقیقت (Single Source of Truth) برای کل متون، لینک‌ها و تصاویر رابط کاربری
 */
export const DEFAULT_SITE_CONFIG: SiteConfig = {
  identity: {
    persianBrandName: 'گوهران پارس اروند',
    brandName: 'GPA UNIVERSE',
    brandTagline: 'گوهرسنگ‌های قیمتی، جواهرات فاخر و کلکسیون‌های شناسنامه‌دار',
    shortCode: 'GPA',
    logoUrl: BUNDLED_STUDIO_ASSETS.gpaLogo,
    persianSubtitle: 'تجارتخانه گوهران پارس اروند — گوهرسنگ‌های شناسنامه‌دار، جواهرات و کلکسیون‌ها',
    footerDescription:
      'تجارتخانه گوهران پارس اروند (GPA UNIVERSE)؛ مرجع تخصصی عرضه گوهرسنگ‌های تراش فست و کابوشن، راف‌های جواهری، جواهرات فاخر با طراحی سفارشی، مرواریدهای پرورشی، گزارش‌های آزمایشگاه‌های معتبر گوهرشناسی (GIA / IGI / GRS / HRD / AGSI) و کلکسیون‌های اصیل ایرانی با شبکه تأمین بین‌المللی.',
    copyrightText:
      '© ۱۴۰۴ تجارتخانه گوهران پارس اروند (GPA UNIVERSE) · کلیه حقوق محفوظ است',
    footerPromises: ['تضمین اصالت و گزارش‌های گوهرشناسی بین‌المللی', 'تأمین مستقیم از معادن و شبکه صادرات جهانی'],
  },
  contact: {
    phoneDisplay: '',
    phoneHref: '',
    email: 'info@gpauniverse.com',
    address: '',
    whatsappUrl: 'https://wa.me/989370624949',
    whatsappDisplay: '+98 937 062 4949',
    instagramUrl: 'https://instagram.com/gpauniverse',
    instagramHandle: '@gpauniverse',
  },
  navigationMenu: DEFAULT_NAVIGATION_MENU,
  hero: {
    slides: [
      {
        id: '۰۱',
        kicker: 'گوهرسنگ‌های قیمتی، جواهرات فاخر و کلکسیون‌های اصیل ایرانی',
        titleWhite: 'گوهرهای ناب،',
        titleGold: 'جواهراتی ماندگار',
        description:
          'عرضه تخصصی نگین‌های تراش فست (دمانتوئید، الماس، زمرد، روبی، سافایر، تورمالین، اسپینل و ...)، فیروزه‌های نیشابور، راف‌های معدنی و جواهرات سفارشی با گواهی‌های معتبر بین‌المللی و ایرانی.',
        bgImage: BUNDLED_STUDIO_ASSETS.heroFacetedGems,
        bgAlt: 'گوهرسنگ‌های تراش فست دمانتوئید، الماس، زمرد، یاقوت و اسپینل روی سنگ تیره',
      },
      {
        id: '۰۲',
        kicker: 'جواهرات فاخر، مرواریدهای نفیس و اکسسوری‌های کلکسیونی',
        titleWhite: 'پیوند هنر اصیل و',
        titleGold: 'طراحی مدرن در جواهرات فاخر',
        description:
          'مجموعه‌ای برگزیده از جواهرات فاخر در قالب انگشتر، آویز، گوشواره، دستبند و اکسسوری‌های ظریف. درخشش مرواریدهای نفیس در کنار شکوه گارنت دمانتوئید ایران و زیبایی بی‌همتای دیگر گوهرهای طبیعی.',
        bgImage: BUNDLED_STUDIO_ASSETS.realOpalPearlJewelry,
        bgAlt: 'آویز طلای فیلیگری با اوپال سیاه و گارنت دمانتوئید در کنار رشته و گوشواره مروارید پرورشی GPA',
      },
      {
        id: '۰۳',
        kicker: 'گزارش‌های آزمایشگاه‌های گوهرشناسی GIA / IGI / GRS / HRD / AGSI',
        titleWhite: 'گزارش اصالت و خاستگاه هر گوهر',
        titleGold: 'توسط آزمایشگاه‌های معتبر گوهرشناسی',
        description:
          'ارائه خدمات کارشناسی و گزارش‌های معتبر گوهرشناسی بین‌المللی و ایرانی، تأمین مستقیم راف‌های جواهری از معادن منتخب و ارسال بیمه‌شده به گالری‌ها و کلکسیونرهای سراسر جهان.',
        bgImage: BUNDLED_STUDIO_ASSETS.heroGemologyRough,
        bgAlt: 'بلورهای راف زمرد و تورمالین، فیروزه نیشابور و لوپ ۱۰ برابر گوهرشناسی',
      },
    ],
    searchPlaceholder: 'جست‌وجوی گوهرسنگ (دمانتوئید، فیروزه، زمرد)، جواهرات، مروارید یا کد محصول...',
    searchButtonLabel: 'جستجو',
    popularSearchesLabel: 'جست‌وجوهای پرطرفدار:',
    popularSearches: [
      { label: 'دمانتوئید گارنت', q: 'Demantoid' },
      { label: 'فیروزه نیشابور', q: 'فیروزه' },
      { label: 'زمرد و یاقوت', q: 'زمرد' },
      { label: 'مروارید و جواهرات', q: 'جواهرات' },
      { label: 'گزارش‌های GIA و GRS', q: 'گواهی' },
    ],
    quickCards: [
      {
        id: 'hq-1',
        title: 'درخواست همکاری',
        subtitle: 'شروع همکاری B2B',
        targetPage: 'inquiry',
        iconKey: 'handshake',
      },
      {
        id: 'hq-2',
        title: 'فروشگاه و کاتالوگ',
        subtitle: 'گوهرسنگ و جواهرات',
        targetPage: 'products',
        iconKey: 'box',
      },
      {
        id: 'hq-3',
        title: 'خدمات گوهرشناسی',
        subtitle: 'GIA · IGI · GRS · HRD',
        targetPage: 'services',
        iconKey: 'factory',
      },
      {
        id: 'hq-4',
        title: 'آموزش گوهرشناسی',
        subtitle: 'مقالات و راهنماها',
        targetPage: 'knowledge',
        iconKey: 'book',
      },
    ],
  },
  floatingCategories: {
    kicker: 'شاخه‌های تخصصی گوهران پارس',
    titlePreset1: 'گروه‌های کالایی',
    titlePreset2: 'شاخه‌های گوهرشناسی',
    viewAllLabel: 'مشاهده همه گروه‌ها',
    preset1: [
      {
        id: 'fc-1',
        title: 'گوهرسنگ‌های تراش فست',
        subtitle: '۳۱ نوع Faceted',
        slug: 'faceted-gemstones',
        image: BUNDLED_STUDIO_ASSETS.realDemantoidFaceted,
        visualType: 'photo',
      },
      {
        id: 'fc-2',
        title: 'گوهرسنگ‌های کابوشن',
        subtitle: 'فیروزه، اوپال و ۱۶ شاخه',
        slug: 'cabochon-gemstones',
        image: BUNDLED_STUDIO_ASSETS.realTurquoisePendant,
        visualType: 'photo',
      },
      {
        id: 'fc-3',
        title: 'گوهرسنگ‌های راف',
        subtitle: 'بلورهای طبیعی و معدنی',
        slug: 'rough-gemstones',
        image: BUNDLED_STUDIO_ASSETS.realRoughBlueTourmaline,
        visualType: 'photo',
      },
      {
        id: 'fc-4',
        title: 'جواهرات و مروارید',
        subtitle: 'Jewelry, Pearl & Accessories',
        slug: 'fine-jewelry',
        image: BUNDLED_STUDIO_ASSETS.realOpalPearlJewelry,
        visualType: 'photo',
      },
      {
        id: 'fc-5',
        title: 'خدمات گوهرشناسی',
        subtitle: 'گزارش GIA · IGI · GRS · HRD',
        slug: 'gemological-services',
        image: BUNDLED_STUDIO_ASSETS.realIgiReports,
        visualType: 'photo',
      },
    ],
    preset2: [
      {
        id: 'fc-6',
        title: 'دمانتوئید و زمرد',
        subtitle: 'کلکسیون سنگ‌های سبز ممتاز',
        slug: 'faceted-gemstones',
        image: BUNDLED_STUDIO_ASSETS.realDemantoidFaceted,
        visualType: 'photo',
      },
      {
        id: 'fc-7',
        title: 'فیروزه و لاجورد',
        subtitle: 'کابوشن‌های اصیل ایرانی',
        slug: 'cabochon-gemstones',
        image: BUNDLED_STUDIO_ASSETS.realTurquoisePendant,
        visualType: 'photo',
      },
      {
        id: 'fc-8',
        title: 'مروارید و اکسسوری',
        subtitle: 'Pearl & Luxury Accessories',
        slug: 'pearls-and-accessories',
        image: BUNDLED_STUDIO_ASSETS.realPearlsSilk,
        visualType: 'photo',
      },
      {
        id: 'fc-9',
        title: 'نمونه‌های معدنی راف',
        subtitle: 'دمانتوئید، زمرد و تورمالین',
        slug: 'rough-gemstones',
        image: BUNDLED_STUDIO_ASSETS.realDemantoidLoupe,
        visualType: 'photo',
      },
      {
        id: 'fc-10',
        title: 'آموزش و کارشناسی',
        subtitle: 'آکادمی و مشاوره گوهرشناسی',
        slug: 'gemological-services',
        image: BUNDLED_STUDIO_ASSETS.realIgiReports,
        visualType: 'photo',
      },
    ],
  },
  bentoRow1: {
    companyIntro: {
      title: 'معرفی تجارتخانه گوهران پارس اروند',
      subtitle: 'نگاهی به خزانه گوهرسنگ‌ها، گزارش‌های معتبر و شبکه تأمین GPA',
      ctaLabel: 'مشاهده معرفی مجموعه',
      modalKicker: 'تجارتخانه گوهران پارس اروند · GPA UNIVERSE',
      modalTitle: 'معرفی تجارتخانه گوهران پارس اروند و شبکه تأمین جهانی',
      modalBadge: 'GOHARAN PARS ARVAND · GPA UNIVERSE',
      modalDescription:
        'تجارتخانه گوهران پارس اروند (GPA UNIVERSE) عرضه‌کننده تخصصی گوهرسنگ‌های تراش فست و کابوشن، راف‌های جواهری، جواهرات سفارشی، مرواریدهای پرورشی و هماهنگ‌کننده گزارش‌های آزمایشگاه‌های معتبر گوهرشناسی (GIA / IGI / GRS / HRD / AGSI) با پوشش قطب‌های داخلی و صادرات جهانی است.',
      modalHighlights: [
        { title: 'گزارش‌های معتبر و اصالت', subtitle: 'ارائه گزارش‌های GIA · IGI · GRS · HRD · AGSI' },
        { title: 'شبکه تأمین جهانی', subtitle: 'از معادن کرمان و نیشابور تا ژنو، آنتورپ، دبی و هنگ‌کنگ' },
      ],
      modalButtonLabel: 'مشاهده کامل صفحه درباره ما',
    },
    selectedProducts: {
      title: 'آثار و گوهرهای منتخب',
      viewAllLabel: 'مشاهده همه',
      items: [
        {
          id: 'prod-gpa-faceted-gemstones',
          slug: 'certified-faceted-gemstones-collection',
          title: 'دمانتوئید و زمرد',
          code: 'GPA-GEM-001',
          subtitle: 'گوهرسنگ‌های تراش فست شناسنامه‌دار (GIA / IGI / GRS)',
          visualType: 'photo',
          image: BUNDLED_STUDIO_ASSETS.realDemantoidFaceted,
        },
        {
          id: 'prod-gpa-cabochon-turquoise',
          slug: 'premium-cabochon-gemstones-turquoise-opal',
          title: 'فیروزه و کابوشن',
          code: 'GPA-CAB-002',
          subtitle: 'فیروزه نیشابور، اوپال آتشین و لاجورد ممتاز',
          visualType: 'photo',
          image: BUNDLED_STUDIO_ASSETS.realTurquoisePendant,
        },
        {
          id: 'prod-gpa-fine-jewelry-collection',
          slug: 'handcrafted-fine-jewelry-collection',
          title: 'جواهرات فاخر ۱۸K',
          code: 'GPA-JWL-003',
          subtitle: 'انگشتر، آویز اوپال و دمانتوئید و سرویس‌های سفارشی',
          visualType: 'photo',
          image: BUNDLED_STUDIO_ASSETS.realOpalPearlJewelry,
        },
        {
          id: 'prod-gpa-natural-pearls-accessories',
          slug: 'natural-persian-gulf-south-sea-pearls-accessories',
          title: 'مروارید و اکسسوری',
          code: 'GPA-PRL-004',
          subtitle: 'مرواریدهای پرورشی آکویا، دریای جنوب و تاهیتی',
          visualType: 'photo',
          image: BUNDLED_STUDIO_ASSETS.realPearlsSilk,
        },
      ],
    },
    capabilities: {
      title: 'استانداردها و توانمندی‌های ما',
      subtitle: 'تأمین مستقیم از معدن، کارشناسی دقیق، ارسال امن جهانی',
      ctaLabel: 'بیشتر بدانید',
      pillars: [
        { id: 'cap-1', title: 'گزارش‌های GIA / IGI / GRS', iconKey: 'shield' },
        { id: 'cap-2', title: 'خزانه و موجودی مستقیم', iconKey: 'warehouse' },
        { id: 'cap-3', title: 'تأمین از معادن منتخب', iconKey: 'handshake' },
        { id: 'cap-4', title: 'صادرات بیمه‌شده جهانی', iconKey: 'globe' },
      ],
    },
  },
  bentoRow2: {
    partnershipFlow: {
      kicker: 'مسیر همکاری و خرید',
      title: 'ساده، شفاف، تخصصی',
      subtitle: 'از انتخاب گوهر و بررسی شناسنامه تا تحویل بیمه‌شده',
      ctaLabel: 'شروع استعلام تخصصی',
      steps: [
        { num: '۱', title: 'انتخاب گوهر یا کلکسیون', subtitle: 'و بررسی شناسنامه فنی' },
        { num: '۲', title: 'ارسال درخواست', subtitle: 'و تأیید گزارش آزمایشگاه' },
        { num: '۳', title: 'تحویل امن و پلمب‌شده', subtitle: 'داخلی و صادراتی' },
      ],
    },
    globalSupply: {
      kicker: 'شبکه تأمین و صادرات',
      title: 'اصالت معدن، استاندارد جهانی',
      ctaLabel: 'مشاهده خدمات گوهرشناسی',
      metrics: [
        { title: 'کارشناسی دقیق', subtitle: 'و پاسخگویی سریع', iconKey: 'zap' },
        { title: 'تضمین اصالت', subtitle: 'GIA · IGI · GRS · HRD', iconKey: 'shield' },
        { title: 'شبکه صادرات', subtitle: 'اروپا، خلیج فارس و آسیا', iconKey: 'globe' },
      ],
    },
  },
  partnerBrandsStrip: {
    title: 'استانداردها و مراجع گوهرشناسی بین‌المللی',
    brands: [
      { name: 'GIA', style: 'font-serif font-black tracking-[0.2em]' },
      { name: 'IGI', style: 'font-black tracking-[0.22em]' },
      { name: 'GRS', style: 'font-serif font-black tracking-[0.18em]' },
      { name: 'HRD', style: 'font-black tracking-[0.2em]' },
      { name: 'AGSI', style: 'font-black tracking-[0.18em]' },
      { name: 'CIBJO', style: 'font-bold tracking-[0.18em]' },
      { name: 'SSEF', style: 'font-serif font-bold tracking-[0.2em]' },
      { name: 'GÜBELIN', style: 'font-serif font-bold tracking-[0.14em]' },
    ],
  },
  bottomFeatureCards: [
    {
      id: 'bf-1',
      title: 'استعلام و همکاری گالری‌ها',
      subtitle: 'تأمین مستقیم نگین‌های کالیبره، تک‌نگین و سفارش‌های اختصاصی',
      targetPage: 'inquiry',
      iconKey: 'handshake',
      bgImage: BUNDLED_STUDIO_ASSETS.realOpalPearlJewelry,
    },
    {
      id: 'bf-2',
      title: 'گزارش‌ها و خدمات گوهرشناسی',
      subtitle: 'هماهنگی گزارش‌های بین‌المللی (GIA / IGI / GRS / HRD) و داخلی (AGSI)',
      targetPage: 'services',
      iconKey: 'factory',
      bgImage: BUNDLED_STUDIO_ASSETS.realIgiReports,
    },
    {
      id: 'bf-3',
      title: 'نمایشگاه‌ها، اخبار و آموزش',
      subtitle: 'گزارش نمایشگاه‌های بین‌المللی جواهر و مقالات تخصصی گوهرشناسی',
      targetPage: 'knowledge',
      iconKey: 'book',
      bgImage: BUNDLED_STUDIO_ASSETS.realDemantoidLoupe,
    },
  ],
  specimenArchiveSection: {
    kicker: 'خزانه کلکسیون‌ها و آثار شناسنامه‌دار',
    title: 'شناسنامه گوهرسنگ‌ها، جواهرات فاخر، مروارید و کلکسیون‌های ممتاز',
    ctaLabel: 'ورود به فهرست کامل فروشگاه و فیلترهای تخصصی',
  },
};

/**
 * ساختار استاندارد پاسخ‌های REST API هسته وردپرس (/wp-json/wp/v2/)
 */
export interface WPPostV2 {
  id: number | string;
  slug: string;
  status?: string;
  modified?: string;
  title?: { rendered?: string };
  excerpt?: { rendered?: string };
  content?: { rendered?: string };
  featured_media_url?: string;
  tsi_category?: (number | string)[];
  categories?: (number | string)[];
  acf?: Record<string, unknown>;
  meta?: Record<string, unknown>;
  _embedded?: {
    'wp:featuredmedia'?: Array<{
      source_url?: string;
      alt_text?: string;
    }>;
    'wp:term'?: Array<
      Array<{
        id: number | string;
        slug: string;
        name: string;
        taxonomy: string;
      }>
    >;
  };
}

export interface WPTermV2 {
  id: number | string;
  parent?: number | string;
  name: string;
  slug: string;
  description?: string;
  count?: number;
  acf?: Record<string, unknown>;
  meta?: Record<string, unknown>;
}

function stripHtmlTags(html?: string): string {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * استخراج آدرس پایه وردپرس برای فراخوانی مستقیم /wp-json/wp/v2/
 */
export function getWordPressRestBase(): string {
  if (typeof window !== 'undefined' && window.__WP_API_ROOT__) {
    return window.__WP_API_ROOT__
      .replace(/\/tsi\/v1\/?$/, '')
      .replace(/\/wp\/v2\/?$/, '')
      .replace(/\/$/, '');
  }
  const envUrl = import.meta.env.VITE_WP_API_URL;
  if (envUrl) {
    return String(envUrl)
      .replace(/\/tsi\/v1\/?$/, '')
      .replace(/\/wp\/v2\/?$/, '')
      .replace(/\/$/, '');
  }
  return '/wp-json';
}

const WP_SWR_CACHE_KEY = 'gpa_wp_catalog_swr_v1';
let memorySwrCache: WordPressBootstrapPayload | null = null;
let wpProbeNegativeInSession = false;

function readSwrCatalogCache(): WordPressBootstrapPayload | null {
  if (memorySwrCache) return memorySwrCache;
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(WP_SWR_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WordPressBootstrapPayload;
    memorySwrCache = parsed;
    return parsed;
  } catch {
    return null;
  }
}

function writeSwrCatalogCache(payload: WordPressBootstrapPayload): void {
  memorySwrCache = payload;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(WP_SWR_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
}

async function fetchWpJsonEndpoint<T>(url: string, timeoutMs = 1800): Promise<T | null> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer =
    controller && typeof window !== 'undefined'
      ? window.setTimeout(() => controller.abort(), timeoutMs)
      : null;

  try {
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };
    if (typeof window !== 'undefined' && window.__WP_NONCE__) {
      headers['X-WP-Nonce'] = window.__WP_NONCE__;
    }
    const res = await fetch(url, {
      headers,
      signal: controller?.signal,
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    if (timer !== null && typeof window !== 'undefined') {
      window.clearTimeout(timer);
    }
  }
}

/**
 * تبدیل موجودیت Term از /wp-json/wp/v2/tsi_category یا /wp-json/wp/v2/categories به CategoryItem
 */
export function mapWPTermToCategoryItem(term: WPTermV2, index: number): CategoryItem {
  const fields = { ...(term.meta || {}), ...(term.acf || {}) };
  const rawImage =
    (typeof fields.image === 'string' && fields.image) ||
    BUNDLED_STUDIO_ASSETS.heroFacetedGems;

  const selectionCriteria = Array.isArray(fields.selectionCriteria)
    ? (fields.selectionCriteria as string[])
    : typeof fields.selection_criteria === 'string'
      ? fields.selection_criteria.split('|').map((s) => s.trim()).filter(Boolean)
      : ['تطابق دقیق با استانداردهای گوهرشناسی و اصالت', 'ارائه گزارش رسمی GIA / IGI / GRS / HRD / AGSI'];

  const attributeIds = Array.isArray(fields.attributeIds)
    ? (fields.attributeIds as string[])
    : ['attr-grade', 'attr-inspection'];

  return {
    id: String(fields.id || `cat-${term.id}`),
    parentId:
      term.parent && Number(term.parent) > 0 ? `cat-${term.parent}` : null,
    name: term.name || `دسته کالایی ${index + 1}`,
    latinLabel:
      (typeof fields.latinLabel === 'string' && fields.latinLabel) ||
      (typeof fields.latin_label === 'string' && fields.latin_label) ||
      term.slug.replace(/-/g, ' ').toUpperCase(),
    slug: term.slug || `category-${term.id}`,
    shortDescription:
      (typeof fields.shortDescription === 'string' && fields.shortDescription) ||
      stripHtmlTags(term.description) ||
      `تأمین و عرضه تخصصی ${term.name} با مستندات فنی کامل.`,
    description:
      stripHtmlTags(term.description) ||
      `عرضه و تأمین تخصصی ${term.name} با ضمانت اصالت و شناسنامه گوهرشناسی در مجموعه گوهران پارس اروند.`,
    image: resolveAssetUrl(rawImage),
    sortOrder:
      typeof fields.sortOrder === 'number' ? fields.sortOrder : index + 1,
    isFeatured:
      typeof fields.isFeatured === 'boolean' ? fields.isFeatured : true,
    bentoSpan:
      (fields.bentoSpan as 'large' | 'medium' | 'standard') ||
      (index === 0 ? 'large' : index === 1 ? 'medium' : 'standard'),
    selectionCriteria,
    attributeIds,
  };
}

/**
 * تبدیل پست از /wp-json/wp/v2/tsi_product?_embed یا /wp-json/wp/v2/posts?_embed به ProductItem
 */
export function mapWPPostToProductItem(
  post: WPPostV2,
  index: number,
  categories: CategoryItem[]
): ProductItem {
  const fields = { ...(post.meta || {}), ...(post.acf || {}) };
  const embeddedMedia = post._embedded?.['wp:featuredmedia']?.[0];
  const rawImageUrl =
    post.featured_media_url ||
    embeddedMedia?.source_url ||
    (typeof fields.image === 'string' ? fields.image : '') ||
    BUNDLED_STUDIO_ASSETS.heroFacetedGems;

  const resolvedImg = resolveAssetUrl(rawImageUrl);
  const titleText = stripHtmlTags(post.title?.rendered) || `گوهرسنگ منتخب ${index + 1}`;
  const excerptText = stripHtmlTags(post.excerpt?.rendered);
  const contentText = stripHtmlTags(post.content?.rendered);

  // استخراج دسته‌بندی اصلی از تگ‌های embed شده یا آرایه tsi_category / categories
  const embeddedTerms = (post._embedded?.['wp:term'] || []).flat();
  const matchedCategory =
    categories.find((c) =>
      embeddedTerms.some((t) => t.slug === c.slug || `cat-${t.id}` === c.id)
    ) ||
    categories.find((c) =>
      (post.tsi_category || post.categories || []).some(
        (termId) => c.id === `cat-${termId}` || c.id === String(termId)
      )
    ) ||
    categories[0];

  const acfGem = extractAcfGemologyFields(post.acf);

  const acfFeatureList: string[] = [];
  if (acfGem.gpa_carat_weight) acfFeatureList.push(`وزن قیراط / مقدار: ${acfGem.gpa_carat_weight}`);
  if (acfGem.gpa_cut_shape) acfFeatureList.push(`نوع تراش: ${acfGem.gpa_cut_shape}`);
  if (acfGem.gpa_clarity_grade) acfFeatureList.push(`درجه پاکی: ${acfGem.gpa_clarity_grade}`);
  if (acfGem.gpa_lab_authority) {
    acfFeatureList.push(
      `گواهی گوهرشناسی: ${acfGem.gpa_lab_authority}${
        acfGem.gpa_report_number ? ` (#${acfGem.gpa_report_number})` : ''
      }`
    );
  }

  const keyFeatures = Array.isArray(fields.keyFeatures)
    ? (fields.keyFeatures as string[])
    : typeof fields.key_features === 'string'
      ? fields.key_features.split('|').map((s) => s.trim()).filter(Boolean)
      : acfFeatureList.length > 0
        ? acfFeatureList
        : ['دارای شناسنامه اصالت و گزارش گوهرشناسی (GIA / IGI / GRS / HRD / AGSI)', 'تأمین مستقیم از خزانه مرکزی با ارسال بیمه‌شده جهانی'];

  const applications = Array.isArray(fields.applications)
    ? (fields.applications as string[])
    : typeof fields.applications === 'string'
      ? fields.applications.split('|').map((s) => s.trim()).filter(Boolean)
      : ['جواهرسازی فاخر، کلکسیون‌های خصوصی و سرمایه‌گذاری گوهرسنگ'];

  const attributesRecord: Record<string, string> =
    fields.attributes && typeof fields.attributes === 'object'
      ? (fields.attributes as Record<string, string>)
      : {
          'attr-grade':
            acfGem.gpa_clarity_grade ||
            (typeof fields.grade === 'string' && fields.grade) ||
            'GIA / GPA Certified Gem Grade',
          'attr-origin':
            acfGem.gpa_mine_origin ||
            (typeof fields.originCountry === 'string' && fields.originCountry) ||
            'ایران و معادن منتخب بین‌المللی',
          ...(acfGem.gpa_carat_weight ? { 'attr-carat': acfGem.gpa_carat_weight } : {}),
          ...(acfGem.gpa_cut_shape ? { 'attr-cut': acfGem.gpa_cut_shape } : {}),
          ...(acfGem.gpa_color_tone ? { 'attr-color': acfGem.gpa_color_tone } : {}),
          ...(acfGem.gpa_lab_authority ? { 'attr-lab': acfGem.gpa_lab_authority } : {}),
          ...(acfGem.gpa_report_number ? { 'attr-report-no': acfGem.gpa_report_number } : {}),
        };

  return {
    id: String(fields.id || `prod-${post.id}`),
    name: titleText,
    slug: post.slug || `product-${post.id}`,
    productCode:
      acfGem.gpa_product_code ||
      (typeof fields.productCode === 'string' && fields.productCode) ||
      (typeof fields.product_code === 'string' && fields.product_code) ||
      `GPA-${100 + index}`,
    primaryCategoryId:
      (typeof fields.primaryCategoryId === 'string' && fields.primaryCategoryId) ||
      matchedCategory?.id ||
      'cat-faceted-gemstones',
    secondaryCategoryIds: Array.isArray(fields.secondaryCategoryIds)
      ? (fields.secondaryCategoryIds as string[])
      : [],
    brandId:
      (typeof fields.brandId === 'string' && fields.brandId) ||
      'brand-gpa-universe',
    industryIds: Array.isArray(fields.industryIds)
      ? (fields.industryIds as string[])
      : ['ind-jewelry-houses', 'ind-collectors-investors'],
    shortDescription:
      (typeof fields.shortDescription === 'string' && fields.shortDescription) ||
      excerptText ||
      contentText.slice(0, 160) ||
      titleText,
    description:
      contentText ||
      excerptText ||
      `مشخصات گوهرشناسی و شرایط عرضه ${titleText} در مجموعه گوهران پارس اروند (GPA UNIVERSE).`,
    keyFeatures,
    applications,
    originInfo:
      (typeof fields.originInfo === 'string' && fields.originInfo) ||
      'تأمین مستقیم با گواهی اصالت گوهرشناسی',
    packagingSummary:
      (typeof fields.packagingSummary === 'string' && fields.packagingSummary) ||
      'پلمپ امنیتی و جعبه مخمل کلکسیونی با شناسنامه اصالت',
    status: post.status === 'draft' ? 'draft' : 'published',
    isFeatured:
      typeof fields.isFeatured === 'boolean' ? fields.isFeatured : index < 6,
    updatedAt:
      (typeof fields.updatedAt === 'string' && fields.updatedAt) ||
      (post.modified ? post.modified.slice(0, 10) : '۱۴۰۴/۰۸/۱۵'),
    media: [
      {
        id: `media-${post.id}`,
        url: resolvedImg,
        altText: embeddedMedia?.alt_text || titleText,
        caption: `${titleText} — کاتالوگ رسمی گوهران پارس اروند (GPA)`,
        usageType: 'packshot',
      },
    ],
    attributes: attributesRecord,
    synonyms: Array.isArray(fields.synonyms)
      ? (fields.synonyms as string[])
      : [titleText, post.slug],
  };
}

/**
 * تبدیل پست از /wp-json/wp/v2/tsi_brand به BrandItem
 */
export function mapWPPostToBrandItem(post: WPPostV2, index: number): BrandItem {
  const fields = { ...(post.meta || {}), ...(termOrPostFields(post)) };
  const titleText = stripHtmlTags(post.title?.rendered) || `برند ${index + 1}`;
  return {
    id: String(fields.id || `brand-${post.id}`),
    name: titleText,
    latinName:
      (typeof fields.latinName === 'string' && fields.latinName) ||
      post.slug.replace(/-/g, ' ').toUpperCase(),
    slug: post.slug || `brand-${post.id}`,
    ownershipType: fields.ownershipType === 'own' ? 'own' : 'third_party',
    relationshipLabel:
      (fields.relationshipLabel as BrandItem['relationshipLabel']) ||
      'برند همکار',
    originCountry:
      (typeof fields.originCountry === 'string' && fields.originCountry) ||
      'بین‌المللی',
    description:
      stripHtmlTags(post.content?.rendered) ||
      stripHtmlTags(post.excerpt?.rendered) ||
      `تأمین و عرضه محصولات اصلی برند ${titleText}.`,
    website: (typeof fields.website === 'string' && fields.website) || '',
    verificationStatus: 'تأییدشده با مستندات',
    isPublic: true,
  };
}

function termOrPostFields(post: WPPostV2): Record<string, unknown> {
  return post.acf || {};
}

/**
 * همگام‌سازی خودکار siteConfig با محصولات، دسته‌بندی‌ها و برندهای دریافت‌شده از /wp-json/wp/v2/
 * تا تمامی بخش‌های صفحه اصلی (کارت‌های دسته‌بندی شناور، محصولات منتخب Bento Row 1 و نوار برندها)
 * مستقیماً از دیتای زنده وردپرس و ساختار siteConfig تغذیه شوند.
 */
export function syncSiteConfigWithCatalogData(
  baseConfig: SiteConfig,
  products: ProductItem[],
  categories: CategoryItem[],
  brands?: BrandItem[]
): SiteConfig {
  const rootCats = categories
    .filter((c) => c.parentId === null)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const preset1Visuals = ['photo', 'photo', 'photo', 'photo', 'photo'];
  const preset2Visuals = ['photo', 'photo', 'photo', 'photo', 'photo'];

  // اگر کارت‌های گروه‌های کالایی با عکاسی اختصاصی گوهرسنگ و جواهرات پیکربندی شده‌اند، آن‌ها را حفظ کن
  const hasCuratedPhotoDivisions = baseConfig.floatingCategories.preset1.some(
    (item) => item.visualType === 'photo'
  );

  const syncedPreset1: FloatingCategoryCardConfig[] =
    !hasCuratedPhotoDivisions && rootCats.length > 0
      ? rootCats.slice(0, 5).map((cat, idx) => {
          const existing = baseConfig.floatingCategories.preset1[idx];
          const words = cat.name.split(' و ');
          return {
            id: existing?.id || `fc-wp-1-${cat.id}`,
            title: words[0] || cat.name,
            subtitle: words[1] ? `و ${words[1]}` : cat.latinLabel,
            slug: cat.slug,
            image: resolveAssetUrl(cat.image || existing?.image || BUNDLED_STUDIO_ASSETS.heroFacetedGems),
            visualType: existing?.visualType || preset1Visuals[idx % preset1Visuals.length],
          };
        })
      : baseConfig.floatingCategories.preset1;

  const syncedPreset2: FloatingCategoryCardConfig[] =
    !hasCuratedPhotoDivisions && rootCats.length > 0
      ? rootCats.slice(0, 5).map((cat, idx) => {
          const existing = baseConfig.floatingCategories.preset2[idx];
          return {
            id: existing?.id || `fc-wp-2-${cat.id}`,
            title: cat.name,
            subtitle: existing?.subtitle || cat.shortDescription.slice(0, 28),
            slug: cat.slug,
            image: resolveAssetUrl(cat.image || existing?.image || BUNDLED_STUDIO_ASSETS.heroFineJewelry),
            visualType: existing?.visualType || preset2Visuals[idx % preset2Visuals.length],
          };
        })
      : baseConfig.floatingCategories.preset2;

  const featuredProducts = products
    .filter((p) => p.status === 'published' && p.isFeatured)
    .slice(0, 4);

  const hasCuratedPhotoProducts = baseConfig.bentoRow1.selectedProducts.items.some(
    (item) => item.visualType === 'photo'
  );

  const bentoVisuals = ['photo', 'photo', 'photo', 'photo'];
  const syncedSelectedProducts: BentoSelectedProductConfig[] =
    !hasCuratedPhotoProducts && featuredProducts.length > 0
      ? featuredProducts.map((prod, idx) => {
          const existingById = baseConfig.bentoRow1.selectedProducts.items.find(
            (item) => item.id === prod.id || item.slug === prod.slug
          );
          const fallbackSlot = baseConfig.bentoRow1.selectedProducts.items[idx];
          const primaryCategory = categories.find((c) => c.id === prod.primaryCategoryId);
          return {
            id: prod.id,
            slug: prod.slug,
            title:
              existingById?.title ||
              primaryCategory?.name.split(' و ')[0] ||
              prod.name.slice(0, 22),
            code: existingById?.code || prod.productCode,
            subtitle: prod.name,
            visualType:
              existingById?.visualType ||
              fallbackSlot?.visualType ||
              bentoVisuals[idx % bentoVisuals.length],
            image: resolveAssetUrl(
              prod.media[0]?.url ||
                existingById?.image ||
                BUNDLED_STUDIO_ASSETS.gemEmeraldDemantoid
            ),
          };
        })
      : baseConfig.bentoRow1.selectedProducts.items;

  return {
    ...baseConfig,
    floatingCategories: {
      ...baseConfig.floatingCategories,
      preset1: syncedPreset1,
      preset2: syncedPreset2,
    },
    bentoRow1: {
      ...baseConfig.bentoRow1,
      selectedProducts: {
        ...baseConfig.bentoRow1.selectedProducts,
        items: syncedSelectedProducts,
      },
    },
    partnerBrandsStrip: {
      ...baseConfig.partnerBrandsStrip,
      brands:
        brands && brands.length >= 6
          ? brands.slice(0, 8).map((b, i) => ({
              name: b.latinName || b.name,
              style:
                baseConfig.partnerBrandsStrip.brands[i]?.style ||
                'font-black tracking-tight',
            }))
          : baseConfig.partnerBrandsStrip.brands,
    },
  };
}

/**
 * قانون ۳: بازیابی آنی (0ms) تنظیمات و دیتابیس وردپرس از Global Hydration یا کش SWR جلسه
 */
export function getInitialWordPressPayload(): WordPressBootstrapPayload | null {
  if (typeof window !== 'undefined' && window.__WP_INITIAL_DATA__) {
    return window.__WP_INITIAL_DATA__;
  }
  return readSwrCatalogCache();
}

export function mergeSiteConfig(
  base: SiteConfig,
  override?: Partial<SiteConfig>
): SiteConfig {
  if (!override) return base;
  return {
    ...base,
    ...override,
    identity: { ...base.identity, ...(override.identity || {}) },
    contact: { ...base.contact, ...(override.contact || {}) },
    navigationMenu: override.navigationMenu || base.navigationMenu || DEFAULT_NAVIGATION_MENU,
    hero: { ...base.hero, ...(override.hero || {}) },
    floatingCategories: {
      ...base.floatingCategories,
      ...(override.floatingCategories || {}),
    },
    bentoRow1: {
      ...base.bentoRow1,
      ...(override.bentoRow1 || {}),
      companyIntro: {
        ...base.bentoRow1.companyIntro,
        ...(override.bentoRow1?.companyIntro || {}),
      },
      selectedProducts: {
        ...base.bentoRow1.selectedProducts,
        ...(override.bentoRow1?.selectedProducts || {}),
      },
      capabilities: {
        ...base.bentoRow1.capabilities,
        ...(override.bentoRow1?.capabilities || {}),
      },
    },
    bentoRow2: {
      ...base.bentoRow2,
      ...(override.bentoRow2 || {}),
      partnershipFlow: {
        ...base.bentoRow2.partnershipFlow,
        ...(override.bentoRow2?.partnershipFlow || {}),
      },
      globalSupply: {
        ...base.bentoRow2.globalSupply,
        ...(override.bentoRow2?.globalSupply || {}),
      },
    },
    partnerBrandsStrip: {
      ...baseConfigOrOverrideBrands(base, override),
    },
    bottomFeatureCards:
      override.bottomFeatureCards || base.bottomFeatureCards,
    specimenArchiveSection: {
      ...base.specimenArchiveSection,
      ...(override.specimenArchiveSection || {}),
    },
  };
}

/**
 * تولید نسخه سه‌زبانه (فارسی / انگلیسی / فرانسوی) از تنظیمات سایت (SiteConfig)
 * تا با تغییر زبان در هدر، تمامی متون، اسلایدها، کارت‌ها و فوتر نیز متناسب با زبان انتخابی نمایش داده شوند.
 */
export function getLocalizedSiteConfig(
  base: SiteConfig,
  lang: SiteLanguage
): SiteConfig {
  if (lang === 'fa') return base;

  if (lang === 'fr') {
    return {
      ...base,
      identity: {
        ...base.identity,
        persianBrandName: 'GPA UNIVERSE',
        brandName: 'GPA UNIVERSE',
        brandTagline: 'Pierres précieuses certifiées, Haute Joaillerie & Collections persanes',
        persianSubtitle: 'Maison de Haute Joaillerie, Gemmes d’Exception & Trésors de Perse',
        footerDescription:
          'GPA UNIVERSE est une maison internationale de gemmologie et de haute joaillerie spécialisée dans les pierres facettées et cabochons certifiés, les cristaux bruts issus directement des mines, la joaillerie sur mesure en or 18 carats, les perles de culture, les rapports gemmologiques indépendants (GIA · IGI · GRS · HRD · AGSI) et les collections patrimoniales persanes.',
        copyrightText: '© 2026 GPA UNIVERSE · Tous droits réservés',
        footerPromises: [
          'Certification gemmologique indépendante (GIA · IGI · GRS · HRD · AGSI)',
          'Provenance minière directe & Expédition internationale assurée',
        ],
      },
      contact: {
        ...base.contact,
        address: '',
      },
      hero: {
        ...base.hero,
        slides: [
          {
            id: '01',
            kicker: 'Pierres précieuses d’exception, Haute Joaillerie & Collections persanes',
            titleWhite: 'Gemmes Pures &',
            titleGold: 'Joaillerie Intemporelle',
            description:
              'Sélection experte de pierres facettées (grenat démantoïde, émeraude, rubis, tourmaline, spinelle et…), turquoises de Nichapour, cristaux bruts et joaillerie sur mesure avec certificats internationaux.',
            bgImage: base.hero.slides[0]?.bgImage || BUNDLED_STUDIO_ASSETS.heroFacetedGems,
            bgAlt: 'Grenat démantoïde, émeraude, rubis et spinelle facettés sur ardoise sombre',
          },
          {
            id: '02',
            kicker: 'Haute Joaillerie, Perles d’Exception & Accessoires de Collection',
            titleWhite: 'Alliance d’Art Authentique &',
            titleGold: 'Design Contemporain en Haute Joaillerie',
            description:
              'Une collection choisie de bagues, pendentifs, boucles d’oreilles, bracelets et accessoires raffinés. L’éclat des perles d’exception aux côtés du grenat démantoïde d’Iran et d’autres gemmes naturelles d’une rare beauté.',
            bgImage: base.hero.slides[1]?.bgImage || BUNDLED_STUDIO_ASSETS.heroFineJewelry,
            bgAlt: 'Joaillerie en or 18 carats, pendentif émeraude et perles d’exception sur velours sombre',
          },
          {
            id: '03',
            kicker: 'Rapports de Laboratoires · GIA, IGI, GRS, HRD & AGSI',
            titleWhite: 'Authenticité & Origine Certifiées',
            titleGold: 'Par des Laboratoires Gemmologiques Reconnus',
            description:
              'Rapports gemmologiques internationaux et iraniens, fourniture directe de bruts joailliers de qualité gemme et livraison scellée aux collectionneurs et joailliers.',
            bgImage: base.hero.slides[2]?.bgImage || BUNDLED_STUDIO_ASSETS.heroGemologyRough,
            bgAlt: 'Cristaux bruts d’émeraude et de tourmaline, turquoise de Nichapour et loupe 10x de gemmologue',
          },
        ],
        searchPlaceholder: 'Rechercher une gemme, pièce de joaillerie, perle, collection ou code SKU...',
        searchButtonLabel: 'Rechercher',
        popularSearchesLabel: 'Tendances :',
        popularSearches: [
          { label: 'Grenat démantoïde', q: 'Demantoid' },
          { label: 'Émeraude de Colombie', q: 'Emerald' },
          { label: 'Turquoise de Nichapour', q: 'Turquoise' },
          { label: 'Joaillerie & Perles', q: 'Jewelry' },
          { label: 'Rapports GIA & GRS', q: 'GIA' },
        ],
        quickCards: [
          {
            id: 'hq-1',
            title: 'Demande Privée',
            subtitle: 'Devenir Partenaire',
            targetPage: 'inquiry',
            iconKey: 'handshake',
          },
          {
            id: 'hq-2',
            title: 'Boutique & Catalogue',
            subtitle: 'Gemmes & Joaillerie',
            targetPage: 'products',
            iconKey: 'box',
          },
          {
            id: 'hq-3',
            title: 'Services Gemmologiques',
            subtitle: 'GIA · IGI · GRS · HRD',
            targetPage: 'services',
            iconKey: 'factory',
          },
          {
            id: 'hq-4',
            title: 'Salons & Académie',
            subtitle: 'Expositions & Guides',
            targetPage: 'knowledge',
            iconKey: 'book',
          },
        ],
      },
      floatingCategories: {
        ...base.floatingCategories,
        kicker: 'Départements d’Excellence',
        titlePreset1: 'Catégories Principales',
        titlePreset2: 'Lignes Gemmologiques',
        viewAllLabel: 'Voir toutes les divisions',
        preset1: base.floatingCategories.preset1.map((item, idx) => {
          const titles = [
            { title: 'Pierres facettées', subtitle: '31 variétés certifiées' },
            { title: 'Pierres cabochon', subtitle: 'Turquoise, Opale & 16 tailles' },
            { title: 'Pierres brutes', subtitle: 'Cristaux minéraux naturels' },
            { title: 'Joaillerie & Perles', subtitle: 'Bagues, Pendentifs & Perles' },
            { title: 'Services gemmologiques', subtitle: 'GIA · IGI · GRS · HRD' },
          ];
          const fallback = titles[idx % titles.length];
          return {
            ...item,
            title: fallback.title,
            subtitle: fallback.subtitle,
          };
        }),
        preset2: base.floatingCategories.preset2.map((item, idx) => {
          const titles2 = [
            { title: 'Démantoïde & Émeraude', subtitle: 'Gemmes vertes de collection' },
            { title: 'Turquoise de Perse', subtitle: 'Cabochons Nichapour & Lapis' },
            { title: 'Perles & Accessoires', subtitle: 'Perles de culture & Parures' },
            { title: 'Bruts de Mine', subtitle: 'Démantoïde, Émeraude & Tourmaline' },
            { title: 'Laboratoire & Formation', subtitle: 'Certificats & Académie' },
          ];
          const fallback = titles2[idx % titles2.length];
          return {
            ...item,
            title: fallback.title,
            subtitle: fallback.subtitle,
          };
        }),
      },
      bentoRow1: {
        ...base.bentoRow1,
        companyIntro: {
          ...base.bentoRow1.companyIntro,
          title: 'Découvrir GPA UNIVERSE',
          subtitle: 'Explorez notre coffre-fort, le laboratoire gemmologique et le réseau international',
          ctaLabel: 'Voir la présentation',
          modalKicker: 'GPA UNIVERSE',
          modalTitle: 'Présentation de la Maison & Réseau International',
          modalBadge: 'GPA UNIVERSE · Pierres précieuses, Joaillerie & Collections',
          modalDescription:
            'GPA UNIVERSE réunit pierres précieuses naturelles certifiées, haute joaillerie sur mesure, perles de culture et collections patrimoniales persanes pour les galeries internationales et collectionneurs privés, avec l’appui de laboratoires gemmologiques indépendants.',
          modalHighlights: [
            { title: 'Authenticité Certifiée', subtitle: 'Rapports GIA · IGI · GRS & Rapports GPA' },
            { title: 'Corridors Internationaux', subtitle: 'Genève, Anvers, Dubaï, Hong Kong & Bangkok' },
          ],
          modalButtonLabel: 'Découvrir la page À propos',
        },
        selectedProducts: {
          ...base.bentoRow1.selectedProducts,
          title: 'Sélections d’Exception',
          viewAllLabel: 'Tout voir',
          items: base.bentoRow1.selectedProducts.items.map((item, idx) => {
            const localizedByProdId: Record<string, { title: string; subtitle: string }> = {
              'prod-gpa-faceted-gemstones': {
                title: 'Démantoïde & Émeraude',
                subtitle: 'Pierres facettées certifiées GIA / GPA',
              },
              'prod-gpa-cabochon-turquoise': {
                title: 'Turquoise & Cabochons',
                subtitle: 'Nichapour, Opale de feu & Lapis',
              },
              'prod-gpa-fine-jewelry-collection': {
                title: 'Haute Joaillerie 18K',
                subtitle: 'Bagues, Pendentifs Émeraude & Parures',
              },
              'prod-gpa-natural-pearls-accessories': {
                title: 'Perles & Accessoires',
                subtitle: 'Perles de culture & Fermoirs en or',
              },
            };
            const fallbackList = Object.values(localizedByProdId);
            const mapped = localizedByProdId[item.id] || fallbackList[idx % fallbackList.length];
            return {
              ...item,
              title: mapped.title,
              subtitle: mapped.subtitle,
            };
          }),
        },
        capabilities: {
          ...base.bentoRow1.capabilities,
          title: 'Nos Standards & Savoir-Faire',
          subtitle: 'Expertise indépendante, sourçage direct à la mine & exportation assurée',
          ctaLabel: 'En savoir plus',
          pillars: [
            { id: 'cap-1', title: 'Rapports GIA / GPA', iconKey: 'shield' },
            { id: 'cap-2', title: 'Stock Direct du Coffre', iconKey: 'warehouse' },
            { id: 'cap-3', title: 'Mines Sélectionnées', iconKey: 'handshake' },
            { id: 'cap-4', title: 'Exportation Assurée', iconKey: 'globe' },
          ],
        },
      },
      bentoRow2: {
        partnershipFlow: {
          kicker: 'Notre Démarche',
          title: 'Simple, Transparente, Certifiée',
          subtitle: 'De la sélection des gemmes et du rapport d’analyse à la livraison assurée',
          ctaLabel: 'Lancer une demande privée',
          steps: [
            { num: '1', title: 'Choisir les pièces', subtitle: '& Consulter le dossier' },
            { num: '2', title: 'Déposer la demande', subtitle: '& Vérifier le certificat' },
            { num: '3', title: 'Livraison scellée', subtitle: '& Expédition mondiale' },
          ],
        },
        globalSupply: {
          kicker: 'Rayonnement International',
          title: 'Origine Minière, Standard Mondial',
          ctaLabel: 'Explorer les services',
          metrics: [
            { title: 'Exécution Rapide', subtitle: '& Conciergerie dédiée', iconKey: 'zap' },
            { title: 'Laboratoire Certifié', subtitle: 'GIA · IGI · GRS · GPA', iconKey: 'shield' },
            { title: 'Réseau Mondial', subtitle: 'Exportation assurée', iconKey: 'globe' },
          ],
        },
      },
      partnerBrandsStrip: {
        ...base.partnerBrandsStrip,
        title: 'Autorités Gemmologiques & Standards Internationaux',
      },
      bottomFeatureCards: [
        {
          id: 'bf-1',
          title: 'Partenariat Galeries & Négoce',
          subtitle: 'Lots calibrés, pierres de collection et commandes joaillières sur mesure',
          targetPage: 'inquiry',
          iconKey: 'handshake',
          bgImage: BUNDLED_STUDIO_ASSETS.realOpalPearlJewelry,
        },
        {
          id: 'bf-2',
          title: 'Services Gemmologiques',
          subtitle: 'Rapports internationaux (GIA / IGI / GRS / HRD) et rapports AGSI d’Iran',
          targetPage: 'services',
          iconKey: 'factory',
          bgImage: BUNDLED_STUDIO_ASSETS.realIgiReports,
        },
        {
          id: 'bf-3',
          title: 'Salons, Actualités & Formation',
          subtitle: 'Salons internationaux de joaillerie, guides d’expertise et analyses',
          targetPage: 'knowledge',
          iconKey: 'book',
          bgImage: BUNDLED_STUDIO_ASSETS.realDemantoidLoupe,
        },
      ],
      specimenArchiveSection: {
        kicker: 'Coffre Muséal & Dossiers Certifiés',
        title: 'Pierres Précieuses Certifiées, Haute Joaillerie, Perles & Collections',
        ctaLabel: 'Accéder à la boutique complète et aux filtres gemmologiques',
      },
    };
  }

  return {
    ...base,
    identity: {
      ...base.identity,
      persianBrandName: 'GPA UNIVERSE',
      brandName: 'GPA UNIVERSE',
      brandTagline: 'Certified Gemstones, Fine Jewelry & Persian Collections',
      persianSubtitle: 'Precious Gemstones, Haute Joaillerie & Heritage Vault',
      footerDescription:
        'GPA UNIVERSE is an international gemstone and fine jewelry house specializing in certified faceted and cabochon stones, mine-direct rough crystals, bespoke 18K jewelry, cultured pearls, independent laboratory reports (GIA · IGI · GRS · HRD · AGSI), and authentic Persian heritage collections.',
      copyrightText: '© 2026 GPA UNIVERSE · All Rights Reserved',
      footerPromises: [
        'Independent Gemological Certification (GIA · IGI · GRS · HRD · AGSI)',
        'Mine-Direct Provenance & Insured Global Dispatch',
      ],
    },
    contact: {
      ...base.contact,
      address: '',
    },
    hero: {
      ...base.hero,
      slides: [
        {
          id: '01',
          kicker: 'Precious Gemstones, Fine Jewelry & Curated Collections',
          titleWhite: 'Pure Gemstones,',
          titleGold: 'Timeless Fine Jewelry',
          description:
            'Specialized curation of faceted stones (Demantoid Garnet, Emerald, Ruby, Tourmaline, Spinel, etc.), Nishapur Turquoise, mineral rough crystals, and bespoke fine jewelry backed by accredited laboratory certificates.',
          bgImage: base.hero.slides[0]?.bgImage || BUNDLED_STUDIO_ASSETS.heroFacetedGems,
          bgAlt: 'Faceted Demantoid Garnet, Emerald, Ruby, and Spinel on dark volcanic slate',
        },
        {
          id: '02',
          kicker: 'Fine Jewelry, Exquisite Pearls & Collector Accessories',
          titleWhite: 'Heritage Artistry Meets',
          titleGold: 'Modern Design in Fine Jewelry',
          description:
            'A curated showcase of rings, pendants, earrings, bracelets, and delicate accessories—uniting the radiance of exquisite pearls with Iranian Demantoid Garnet and the unmatched beauty of other natural gemstones.',
          bgImage: base.hero.slides[1]?.bgImage || BUNDLED_STUDIO_ASSETS.heroFineJewelry,
          bgAlt: 'Handcrafted 18k gold jewelry, emerald pendant, and exquisite pearls on dark velvet',
        },
        {
          id: '03',
          kicker: 'Gemological Laboratory Reports · GIA, IGI, GRS, HRD & AGSI',
          titleWhite: 'Authenticity & Provenance Reports',
          titleGold: 'By Accredited Gemological Laboratories',
          description:
            'International and Iranian gemological reports, direct supply of gem-grade rough crystals, and sealed vault dispatch to global collectors and jewelers.',
          bgImage: base.hero.slides[2]?.bgImage || BUNDLED_STUDIO_ASSETS.heroGemologyRough,
          bgAlt: 'Raw emerald and tourmaline crystals, Nishapur turquoise, and brass 10x gemologist loupe',
        },
      ],
      searchPlaceholder: 'Search gemstones, fine jewelry, pearls, collections, or vault code...',
      searchButtonLabel: 'Search',
      popularSearchesLabel: 'Popular:',
      popularSearches: [
        { label: 'Demantoid Garnet', q: 'Demantoid' },
        { label: 'Colombian Emerald', q: 'Emerald' },
        { label: 'Nishapur Turquoise', q: 'Turquoise' },
        { label: 'Fine Jewelry & Pearls', q: 'Jewelry' },
        { label: 'GIA & GRS Reports', q: 'GIA' },
      ],
      quickCards: [
        {
          id: 'hq-1',
          title: 'Private Inquiry',
          subtitle: 'Start Partnership',
          targetPage: 'inquiry',
          iconKey: 'handshake',
        },
        {
          id: 'hq-2',
          title: 'Shop & Catalogue',
          subtitle: 'Gemstones & Jewelry',
          targetPage: 'products',
          iconKey: 'box',
        },
        {
          id: 'hq-3',
          title: 'Gemological Lab',
          subtitle: 'GIA · IGI · GRS · GPA',
          targetPage: 'services',
          iconKey: 'factory',
        },
        {
          id: 'hq-4',
          title: 'Fairs & Education',
          subtitle: 'Exhibitions & Guides',
          targetPage: 'knowledge',
          iconKey: 'book',
        },
      ],
    },
    floatingCategories: {
      ...base.floatingCategories,
      kicker: 'Signature Divisions',
      titlePreset1: 'Core Categories',
      titlePreset2: 'Gemology Lines',
      viewAllLabel: 'View All Divisions',
      preset1: base.floatingCategories.preset1.map((item, idx) => {
        const titles = [
          { title: 'Faceted Gemstones', subtitle: '31 Certified Varieties' },
          { title: 'Cabochon Gemstones', subtitle: 'Turquoise, Opal & 16 Cuts' },
          { title: 'Rough Gemstones', subtitle: 'Natural Mineral Crystals' },
          { title: 'Jewelry & Pearls', subtitle: 'Rings, Pendants & Pearls' },
          { title: 'Gemological Services', subtitle: 'GIA · IGI · GRS · HRD' },
        ];
        const fallback = titles[idx % titles.length];
        return {
          ...item,
          title: fallback.title,
          subtitle: fallback.subtitle,
        };
      }),
      preset2: base.floatingCategories.preset2.map((item, idx) => {
        const titles2 = [
          { title: 'Demantoid & Emerald', subtitle: 'Vivid Green Collector Gems' },
          { title: 'Persian Turquoise', subtitle: 'Nishapur & Lapis Cabochons' },
          { title: 'Pearls & Accessories', subtitle: 'Cultured Pearls & Sets' },
          { title: 'Mine-Direct Rough', subtitle: 'Demantoid, Emerald & Tourmaline' },
          { title: 'Lab & Education', subtitle: 'Grading Reports & Academy' },
        ];
        const fallback = titles2[idx % titles2.length];
        return {
          ...item,
          title: fallback.title,
          subtitle: fallback.subtitle,
        };
      }),
    },
    bentoRow1: {
      ...base.bentoRow1,
      companyIntro: {
        ...base.bentoRow1.companyIntro,
        title: 'About GPA UNIVERSE',
        subtitle: 'Explore our gemstone vault, gemological lab & global network',
        ctaLabel: 'Watch Overview',
        modalKicker: 'GPA UNIVERSE',
        modalTitle: 'House Overview & Global Supply Network',
        modalBadge: 'GPA UNIVERSE · Gemstones, Fine Jewelry & Collections',
        modalDescription:
          'GPA UNIVERSE connects certified natural gemstones, bespoke fine jewelry, cultured pearls, and Persian heritage collections with international galleries and private collectors through independent gemological laboratories.',
        modalHighlights: [
          { title: 'Certified Authenticity', subtitle: 'GIA · IGI · GRS & GPA Gemological Reports' },
          { title: 'Global Vault Corridors', subtitle: 'Geneva, Antwerp, Dubai, Hong Kong & Bangkok' },
        ],
        modalButtonLabel: 'Explore Full About Us Page',
      },
      selectedProducts: {
        ...base.bentoRow1.selectedProducts,
        title: 'Featured Selections',
        viewAllLabel: 'View All',
        items: base.bentoRow1.selectedProducts.items.map((item, idx) => {
          const localizedByProdId: Record<string, { title: string; subtitle: string }> = {
            'prod-gpa-faceted-gemstones': {
              title: 'Demantoid & Emerald',
              subtitle: 'GIA / GPA Certified Faceted Gems',
            },
            'prod-gpa-cabochon-turquoise': {
              title: 'Turquoise & Cabochons',
              subtitle: 'Nishapur, Fire Opal & Lapis',
            },
            'prod-gpa-fine-jewelry-collection': {
              title: 'Fine Jewelry 18K',
              subtitle: 'Rings, Emerald Pendants & Sets',
            },
            'prod-gpa-natural-pearls-accessories': {
              title: 'Pearls & Accessories',
              subtitle: 'Cultured Pearls & Gold Clasps',
            },
          };
          const fallbackList = Object.values(localizedByProdId);
          const mapped = localizedByProdId[item.id] || fallbackList[idx % fallbackList.length];
          return {
            ...item,
            title: mapped.title,
            subtitle: mapped.subtitle,
          };
        }),
      },
      capabilities: {
        ...base.bentoRow1.capabilities,
        title: 'Our Standards & Capabilities',
        subtitle: 'Independent Grading, Mine-Direct Sourcing & Insured Global Export',
        ctaLabel: 'Learn More',
        pillars: [
          { id: 'cap-1', title: 'GIA / IGI / GRS Reports', iconKey: 'shield' },
          { id: 'cap-2', title: 'Direct Vault Stock', iconKey: 'warehouse' },
          { id: 'cap-3', title: 'Mine-Direct Partners', iconKey: 'handshake' },
          { id: 'cap-4', title: 'Insured Global Reach', iconKey: 'globe' },
        ],
      },
    },
    bentoRow2: {
      partnershipFlow: {
        kicker: 'How We Work',
        title: 'Simple, Transparent, Certified',
        subtitle: 'From gemstone curation and lab grading to insured global delivery',
        ctaLabel: 'Start Private Inquiry',
        steps: [
          { num: '1', title: 'Select Specimens', subtitle: '& Inspect Dossier' },
          { num: '2', title: 'Submit Inquiry', subtitle: '& Verify Lab Report' },
          { num: '3', title: 'Sealed Delivery', subtitle: '& Global Dispatch' },
        ],
      },
      globalSupply: {
        kicker: 'Global Reach',
        title: 'Mine Provenance, Global Export',
        ctaLabel: 'Explore Services',
        metrics: [
          { title: 'Fast Fulfillment', subtitle: '& Concierge Desk', iconKey: 'zap' },
          { title: 'Gemological Lab', subtitle: 'GIA · IGI · GRS · GPA', iconKey: 'shield' },
          { title: 'Global Network', subtitle: 'Direct Insured Export', iconKey: 'globe' },
        ],
      },
    },
    partnerBrandsStrip: {
      ...base.partnerBrandsStrip,
      title: 'International Gemological Authorities & Standards',
    },
    bottomFeatureCards: [
      {
        id: 'bf-1',
        title: 'Gallery & Trade Partnership',
        subtitle: 'Calibrated parcels, collector stones & bespoke gallery commissions',
        targetPage: 'inquiry',
        iconKey: 'handshake',
        bgImage: BUNDLED_STUDIO_ASSETS.realOpalPearlJewelry,
      },
      {
        id: 'bf-2',
        title: 'Gemological Services',
        subtitle: 'International (GIA / IGI / GRS / HRD) & Iranian (AGSI) Lab Reports',
        targetPage: 'services',
        iconKey: 'factory',
        bgImage: BUNDLED_STUDIO_ASSETS.realIgiReports,
      },
      {
        id: 'bf-3',
        title: 'Fairs, News & Gemology Education',
        subtitle: 'International jewelry salons, grading guides & market insights',
        targetPage: 'knowledge',
        iconKey: 'book',
        bgImage: BUNDLED_STUDIO_ASSETS.realDemantoidLoupe,
      },
    ],
    specimenArchiveSection: {
      kicker: 'Museum Vault & Certified Dossiers',
      title: 'Certified Gemstones, Fine Jewelry, Pearls & Heritage Collections',
      ctaLabel: 'Browse Full Shop & Gemological Filters',
    },
  };
}

function baseConfigOrOverrideBrands(
  base: SiteConfig,
  override?: Partial<SiteConfig>
): SiteConfig['partnerBrandsStrip'] {
  return {
    ...base.partnerBrandsStrip,
    ...(override?.partnerBrandsStrip || {}),
  };
}

export function getInitialSiteConfig(): SiteConfig {
  const wpData = getInitialWordPressPayload();
  if (wpData?.siteConfig) {
    return mergeSiteConfig(DEFAULT_SITE_CONFIG, wpData.siteConfig);
  }
  return DEFAULT_SITE_CONFIG;
}

/**
 * پل ارتباطی جامع و فوق‌سریع Headless-to-WordPress:
 * - دارای کش Stale-While-Revalidate (SWR) برای بارگذاری ۰ میلی‌ثانیه‌ای
 * - دارای Probe هوشمند اولیه در محیط بدون وردپرس تا ۶ درخواست همزمان مانع بارگذاری تصاویر نشود
 * - واکشی کامل `/wp-json/wp/v2/` به محض اتصال به وردپرس
 */
export async function fetchWordPressV2Catalog(
  fallbackCategories: CategoryItem[]
): Promise<WordPressBootstrapPayload | null> {
  const hasExplicitWpServer =
    (typeof window !== 'undefined' &&
      Boolean(window.__WP_API_ROOT__ || window.__WP_INITIAL_DATA__)) ||
    Boolean(import.meta.env.VITE_WP_API_URL);

  // اگر قبلاً در همین نشست مشخص شده که سرور فعلی وردپرس نیست، بلافاصله بدون درخواست شبکه برگرد
  if (!hasExplicitWpServer && wpProbeNegativeInSession) {
    return null;
  }

  const wpBase = getWordPressRestBase();
  const wpV2Base = `${wpBase}/wp/v2`;
  const tsiV1Base = `${wpBase}/tsi/v1`;

  let bootstrapData: WordPressBootstrapPayload | null = null;

  // در حالت بدون تنظیمات صریح وردپرس، ابتدا با یک درخواست سبک و سریع وضعیت سرور وردپرس را بررسی کن
  if (!hasExplicitWpServer) {
    bootstrapData = await fetchWpJsonEndpoint<WordPressBootstrapPayload>(
      `${tsiV1Base}/bootstrap`,
      950
    );
    if (!bootstrapData) {
      wpProbeNegativeInSession = true;
      return null;
    }
  }

  const [
    fetchedBootstrap,
    wpCustomCategories,
    wpCoreCategories,
    wpCustomProducts,
    wpCorePosts,
    wpCustomBrands,
    wcStoreProducts,
  ] = await Promise.all([
    bootstrapData
      ? Promise.resolve(bootstrapData)
      : fetchWpJsonEndpoint<WordPressBootstrapPayload>(`${tsiV1Base}/bootstrap`),
    fetchWpJsonEndpoint<WPTermV2[]>(`${wpV2Base}/tsi_category?per_page=100`),
    fetchWpJsonEndpoint<WPTermV2[]>(`${wpV2Base}/categories?per_page=100`),
    fetchWpJsonEndpoint<WPPostV2[]>(`${wpV2Base}/tsi_product?_embed&per_page=100`),
    fetchWpJsonEndpoint<WPPostV2[]>(`${wpV2Base}/posts?_embed&per_page=100`),
    fetchWpJsonEndpoint<WPPostV2[]>(`${wpV2Base}/tsi_brand?_embed&per_page=100`),
    fetchWpJsonEndpoint<WooCommerceRestProduct[]>(`${wpBase}/wc/store/v1/products?per_page=100`),
  ]);

  const resolvedBootstrap = fetchedBootstrap || bootstrapData;

  const rawCategories =
    Array.isArray(wpCustomCategories) && wpCustomCategories.length > 0
      ? wpCustomCategories
      : Array.isArray(wpCoreCategories) && wpCoreCategories.length > 0
        ? wpCoreCategories.filter((c) => c.slug !== 'uncategorized')
        : null;

  const mappedCategories =
    rawCategories && rawCategories.length > 0
      ? rawCategories.map((term, idx) => mapWPTermToCategoryItem(term, idx))
      : resolvedBootstrap?.categories;

  const activeCategories =
    mappedCategories && mappedCategories.length > 0
      ? mappedCategories
      : fallbackCategories;

  // اولویت ۱: محصولات ووکامرس (WooCommerce Store API + ACF) در صورت فعال بودن ووکامرس
  const wcMappedBundles =
    Array.isArray(wcStoreProducts) && wcStoreProducts.length > 0
      ? wcStoreProducts.map((wcProd, idx) =>
          mapWooCommerceProductToGpaEntities(wcProd, idx, activeCategories)
        )
      : null;

  const rawProducts =
    Array.isArray(wpCustomProducts) && wpCustomProducts.length > 0
      ? wpCustomProducts
      : Array.isArray(wpCorePosts) && wpCorePosts.length > 0
        ? wpCorePosts
        : null;

  const mappedProducts =
    wcMappedBundles && wcMappedBundles.length > 0
      ? wcMappedBundles.map((b) => b.product)
      : rawProducts && rawProducts.length > 0
        ? rawProducts.map((post, idx) =>
            mapWPPostToProductItem(post, idx, activeCategories)
          )
        : resolvedBootstrap?.products;

  const mappedOffers =
    wcMappedBundles && wcMappedBundles.length > 0
      ? wcMappedBundles.map((b) => b.offer)
      : resolvedBootstrap?.supplyOffers;

  const mappedDocuments =
    wcMappedBundles && wcMappedBundles.length > 0
      ? wcMappedBundles.map((b) => b.document).filter((d): d is NonNullable<typeof d> => Boolean(d))
      : resolvedBootstrap?.documents;

  const mappedBrands =
    Array.isArray(wpCustomBrands) && wpCustomBrands.length > 0
      ? wpCustomBrands.map((post, idx) => mapWPPostToBrandItem(post, idx))
      : resolvedBootstrap?.brands;

  if (!resolvedBootstrap && !mappedCategories && !mappedProducts && !mappedBrands) {
    wpProbeNegativeInSession = true;
    return null;
  }

  const finalPayload: WordPressBootstrapPayload = {
    ...resolvedBootstrap,
    categories: mappedCategories || resolvedBootstrap?.categories,
    products: mappedProducts || resolvedBootstrap?.products,
    supplyOffers: mappedOffers || resolvedBootstrap?.supplyOffers,
    documents:
      mappedDocuments && mappedDocuments.length > 0
        ? mappedDocuments
        : resolvedBootstrap?.documents,
    brands: mappedBrands || resolvedBootstrap?.brands,
  };

  writeSwrCatalogCache(finalPayload);
  return finalPayload;
}

export async function fetchWordPressBootstrap(): Promise<WordPressBootstrapPayload | null> {
  return fetchWordPressV2Catalog([]);
}

/**
 * ارسال مستقیم فرم‌های استعلام تجاری و دفتر درخواست به اندپوینت وردپرس (/wp-json/tsi/v1/inquiries)
 */
export async function submitInquiryToWordPress(
  record: InquirySubmissionRecord
): Promise<boolean> {
  const wpBase = getWordPressRestBase();

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (typeof window !== 'undefined' && window.__WP_NONCE__) {
      headers['X-WP-Nonce'] = window.__WP_NONCE__;
    }
    const res = await fetch(`${wpBase}/tsi/v1/inquiries`, {
      method: 'POST',
      headers,
      body: JSON.stringify(record),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export interface ContactMessagePayload {
  name: string;
  email: string;
  message: string;
  acceptedTerms: boolean;
  language: SiteLanguage;
}

/**
 * ارسال مستقیم پیام فرم صفحه تماس با ما (SEND A MESSAGE) به اندپوینت وردپرس (/wp-json/tsi/v1/contact)
 * در وردپرس این اندپوینت پیام را در پایگاه‌داده ذخیره کرده و از طریق wp_mail به ایمیل info@ شرکت ارسال می‌کند.
 */
export async function submitContactMessageToWordPress(
  payload: ContactMessagePayload
): Promise<{ ok: boolean; viaWordPress: boolean; referenceId?: string }> {
  const wpBase = getWordPressRestBase();

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (typeof window !== 'undefined' && window.__WP_NONCE__) {
      headers['X-WP-Nonce'] = window.__WP_NONCE__;
    }
    const res = await fetch(`${wpBase}/tsi/v1/contact`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        ok: true,
        viaWordPress: true,
        referenceId: typeof data?.referenceId === 'string' ? data.referenceId : undefined,
      };
    }
    return { ok: false, viaWordPress: false };
  } catch {
    return { ok: false, viaWordPress: false };
  }
}


