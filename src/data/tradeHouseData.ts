/**
 * مدل داده جامع پلتفرم گوهران پارس اروند (GPA UNIVERSE)
 * اختصاصی گوهرسنگ‌های قیمتی، جواهرات فاخر، مروارید، اکسسوری، خدمات گوهرشناسی و کلکسیون‌های منو
 */
import { BUNDLED_STUDIO_ASSETS } from '../config/siteConfig';

export const STUDIO_IMAGES = BUNDLED_STUDIO_ASSETS;

/** یکسان‌سازی حروف فارسی (ی/ي، ک/ك، نیم‌فاصله) و کدهای لاتین برای جست‌وجوی سراسری */
export function normalizePersianSearch(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ');
}

export interface CategoryItem {
  id: string;
  parentId: string | null;
  name: string;
  latinLabel: string;
  slug: string;
  shortDescription: string;
  description: string;
  image: string;
  sortOrder: number;
  isFeatured: boolean;
  bentoSpan?: 'large' | 'medium' | 'standard';
  selectionCriteria: string[];
  attributeIds: string[];
}

export interface AttributeDefinition {
  id: string;
  name: string;
  unit: string;
  isFilterable: boolean;
  filterOptions?: string[];
}

export interface BrandItem {
  id: string;
  name: string;
  latinName: string;
  slug: string;
  ownershipType: 'own' | 'third_party';
  relationshipLabel: string;
  originCountry: string;
  description: string;
  website: string;
  verificationStatus: string;
  isPublic: boolean;
}

export interface SupplierItem {
  id: string;
  name: string;
  slug: string;
  supplierType: 'internal' | 'partner';
  supplierTypeLabel: string;
  specialty: string;
  description: string;
  serviceRegions: string[];
  capabilities: string[];
  certificationRecords: string[];
  publicContact: string;
  privateContactNote: string;
  verificationStatus: string;
  isPublic: boolean;
}

export type AvailabilityStatus =
  | 'available'
  | 'on_request'
  | 'limited'
  | 'discontinued'
  | 'unknown';

export const AVAILABILITY_LABELS: Record<
  AvailabilityStatus,
  { label: string; badgeClass: string }
> = {
  available: {
    label: 'اطلاعات تأییدشده · قابل عرضه',
    badgeClass: 'text-[#17191B]',
  },
  on_request: {
    label: 'نیازمند استعلام شرایط',
    badgeClass: 'text-[#3157C8]',
  },
  limited: {
    label: 'موجودی کلکسیونی محدود',
    badgeClass: 'text-[#F05235]',
  },
  discontinued: {
    label: 'توقف عرضه موقت',
    badgeClass: 'text-[#777A78]',
  },
  unknown: {
    label: 'وضعیت نامشخص · نیازمند بررسی',
    badgeClass: 'text-[#777A78]',
  },
};

export interface SupplyOfferItem {
  id: string;
  productId: string;
  supplierId: string;
  supplyChannel: 'direct' | 'partner';
  supplyChannelLabel: string;
  availabilityStatus: AvailabilityStatus;
  minimumQuantity: string;
  quantityUnit: string;
  packaging: string;
  deliveryRegions: string;
  estimatedLeadTime: string;
  publicNote: string;
  lastVerifiedAt: string;
  isPublic: boolean;
}

export interface ProductDocumentItem {
  id: string;
  productId: string;
  documentType: string;
  title: string;
  format: 'PDF';
  fileSize: string;
  version: string;
  publishedAt: string;
}

export interface ProductMediaItem {
  id: string;
  url: string;
  altText: string;
  caption: string;
  usageType: 'packshot' | 'in_use' | 'detail';
}

export interface ProductItem {
  id: string;
  name: string;
  slug: string;
  productCode: string;
  primaryCategoryId: string;
  secondaryCategoryIds: string[];
  brandId: string;
  industryIds: string[];
  shortDescription: string;
  description: string;
  keyFeatures: string[];
  applications: string[];
  originInfo: string;
  packagingSummary: string;
  status: 'published' | 'draft' | 'needs_review';
  isFeatured: boolean;
  updatedAt: string;
  media: ProductMediaItem[];
  attributes: Record<string, string>;
  synonyms: string[];
}

export interface IndustryItem {
  id: string;
  name: string;
  latinTitle: string;
  slug: string;
  shortDescription: string;
  challengesAndNeeds: string;
  image: string;
  relatedCategoryIds: string[];
  providedServices: string[];
}

export interface ServiceItem {
  id: string;
  name: string;
  latinCode: string;
  slug: string;
  shortSummary: string;
  processSteps: string[];
  channelType: 'direct' | 'partner' | 'wholesale' | 'distribution';
  scopeAndConditions: string;
  faqs: { q: string; a: string }[];
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  contentSections: { heading: string; body: string }[];
  readingTime: string;
  authorUnit: string;
  publishedAt: string;
  image: string;
  relatedProductIds: string[];
  relatedCategoryIds: string[];
}

export interface IranProvinceHub {
  id: string;
  name: string;
  roleTitle: string;
  coveredCities: string;
  activeServices: string[];
  leadTimeNote: string;
}

export type InquiryTypeCode =
  | 'product_info'
  | 'supply_quote'
  | 'technical'
  | 'partnership'
  | 'supplier_registration'
  | 'general';

export const INQUIRY_TYPE_META: Record<
  InquiryTypeCode,
  { title: string; purpose: string }
> = {
  product_info: {
    title: 'درخواست کاتالوگ و شناسنامه گوهر',
    purpose: 'دریافت مشخصات دقیق، تصاویر ماکرو یا گزارش آزمایشگاهی (GIA / IGI / GRS / HRD / AGSI)',
  },
  supply_quote: {
    title: 'استعلام موجودی و شرایط عرضه',
    purpose: 'بررسی موجودی خزانه، وزن قیراط، پارت‌های کالیبره و زمان‌بندی ارسال بیمه‌شده',
  },
  technical: {
    title: 'مشاوره گوهرشناسی و اصالت‌سنجی',
    purpose: 'هماهنگی صدور گزارش گوهرشناسی، تعیین منشأ معدن یا بررسی بهسازی سنگ',
  },
  partnership: {
    title: 'همکاری با گالری‌ها و مزون‌های جواهر',
    purpose: 'تأمین مستمر نگین، جواهرات سفارشی و کلکسیون‌ها برای گالری‌ها و خریداران عمده',
  },
  supplier_registration: {
    title: 'همکاری معادن، استادکاران و هنرمندان',
    purpose: 'معرفی پارت‌های راف معدنی، جواهرسازی هنری و آثار کلکسیونی اصیل ایرانی',
  },
  general: {
    title: 'ارتباط عمومی و هماهنگی بازدید حضوری',
    purpose: 'هماهنگی بازدید اختصاصی از خزانه، شرکت در نمایشگاه‌ها و مکاتبات اداری',
  },
};

export interface InquiryLineItem {
  productId: string;
  productName: string;
  productCode: string;
  requestedQuantity: string;
  unit: string;
  requestedSupplyChannel: 'any' | 'direct' | 'partner';
  itemNote: string;
}

export type InquiryWorkflowStatus =
  | 'new'
  | 'reviewing'
  | 'need_more_info'
  | 'in_progress'
  | 'answered'
  | 'closed';

export const INQUIRY_STATUS_LABELS: Record<InquiryWorkflowStatus, string> = {
  new: 'جدید (در انتظار بررسی)',
  reviewing: 'در حال بررسی کارشناس گوهرشناسی',
  need_more_info: 'نیازمند اطلاعات تکمیلی',
  in_progress: 'در حال آماده‌سازی از خزانه',
  answered: 'پاسخ داده شده',
  closed: 'بسته شده',
};

export interface InquirySubmissionRecord {
  id: string;
  inquiryCode: string;
  inquiryType: InquiryTypeCode;
  companyName: string;
  contactName: string;
  jobTitle: string;
  phone: string;
  email: string;
  province: string;
  city: string;
  message: string;
  items: InquiryLineItem[];
  status: InquiryWorkflowStatus;
  assignedUnit: string;
  createdAt: string;
}

/* ========================================================================== */
/* ۱. تعریف مشخصه‌های تخصصی گوهرشناسی و کلکسیون‌ها (Attributes)               */
/* ========================================================================== */
export const ATTRIBUTE_DEFINITIONS: AttributeDefinition[] = [
  {
    id: 'attr-grade',
    name: 'درجه کیفی و استاندارد',
    unit: 'استاندارد',
    isFilterable: true,
    filterOptions: [
      'GIA / GPA Certified Gem Grade',
      'Museum & Jewelry Cabochon Grade',
      '18K Gold / Platinum Fine Jewelry',
      'AAA+ Cultured Pearl & Luxury Accessories',
      'Facet & Collector Grade Rough',
      'ISO 3632 Grade I & Heritage Masterpiece',
    ],
  },
  {
    id: 'attr-form',
    name: 'فرم و نوع تراش',
    unit: 'فرم ارائه',
    isFilterable: true,
    filterOptions: [
      'گوهرسنگ تراش فست (Faceted)',
      'کابوشن صیقل‌خورده (Cabochon)',
      'کریستال خام (Rough) و نمونه کانی',
      'جواهر فاخر با طراحی سفارشی',
      'رشته مروارید و اکسسوری فاخر',
      'گزارش رسمی و خدمات آزمایشگاهی',
      'کلکسیون اصیل ایرانی و هدیه نفیس',
    ],
  },
  {
    id: 'attr-purity-spec',
    name: 'شفافیت، رنگ و اصالت',
    unit: 'مشخصه گوهرشناسی',
    isFilterable: false,
  },
  {
    id: 'attr-dimensions',
    name: 'وزن قیراط / ابعاد قابل عرضه',
    unit: 'قیراط / میلی‌متر',
    isFilterable: false,
  },
  {
    id: 'attr-unit-weight',
    name: 'واحد عرضه و بسته‌بندی',
    unit: 'واحد',
    isFilterable: true,
    filterOptions: [
      'قیراط / قطعه شناسنامه‌دار',
      'قطعه / سرویس جواهر',
      'رشته / قطعه',
      'قیراط / گرم / نمونه',
      'گزارش / پرونده',
      'پکیج / ست تشریفاتی',
    ],
  },
  {
    id: 'attr-inspection',
    name: 'گزارش گوهرشناسی و گواهی اصالت',
    unit: 'نوع شناسنامه',
    isFilterable: true,
    filterOptions: [
      'گزارش رسمی GIA / IGI / GRS / HRD / AGSI',
      'گزارش اصالت آزمایشگاه‌های معتبر',
      'گواهی اصالت طلا و گوهرسنگ',
      'گزارش شناسایی مروارید (Pearl Report)',
      'گواهی آزمایشگاهی ISO 3632 و اصالت هنری',
    ],
  },
];

/* ========================================================================== */
/* ۲. گروه‌های اصلی و زیرگروه‌های منو (Categories)                             */
/* ========================================================================== */
export const CATEGORIES_DATA: CategoryItem[] = [
  {
    id: 'cat-faceted-gemstones',
    parentId: null,
    name: 'گوهرسنگ‌های تراش فست',
    latinLabel: 'FACETED GEMSTONES',
    slug: 'faceted-gemstones',
    shortDescription:
      'کلکسیون ۳۱ گونه گوهرسنگ تراش فست طبیعی شامل دمانتوئید گارنت، الماس، زمرد، روبی (یاقوت سرخ)، سافایر، اسپینل، تورمالین، تانزانیت، ساورایت، آکوامارین و افغانایت با گزارش GIA / IGI / GRS / HRD / AGSI.',
    description:
      'عرضه تخصصی گوهرسنگ‌های فست طبیعی در تراش‌های دقیق بین‌المللی (برلیان، امرالد، بیضی، کوشن و ...) همراه با شناسنامه معتبر آزمایشگاه‌های گوهرشناسی و پلمپ امنیتی ویژه کلکسیونرها و جواهرسازان.',
    image: STUDIO_IMAGES.realDemantoidFaceted,
    sortOrder: 1,
    isFeatured: true,
    bentoSpan: 'large',
    selectionCriteria: [
      'تعیین گونه گوهر و طیف رنگی مطلوب (مانند سبز دمانتوئید یا قرمز یاقوت)',
      'انتخاب گزارش بین‌المللی (GIA / IGI / GRS / HRD) یا گزارش داخلی AGSI',
      'مشخص کردن وزن قیراط و نوع تراش (تک‌نگین کلکسیونی یا پارت کالیبره)',
    ],
    attributeIds: ['attr-grade', 'attr-form', 'attr-purity-spec', 'attr-dimensions', 'attr-inspection'],
  },
  {
    id: 'cat-cabochon-gemstones',
    parentId: null,
    name: 'سنگ‌های کابوشن (دامله)',
    latinLabel: 'CABOCHON GEMSTONES',
    slug: 'cabochon-gemstones',
    shortDescription:
      'کلکسیون ۱۶ گونه سنگ کابوشن شامل فیروزه عجمی و شجری نیشابور، اوپال، عقیق، لاجورد، لابرادوریت، چشم‌ببر و مون‌استون.',
    description:
      'نگین‌های کابوشن صیقل‌خورده با انحنای متقارن و رنگ طبیعی غیربهسازی‌شده، دست‌چین‌شده از معادن نیشابور و مبادی منتخب جهانی.',
    image: STUDIO_IMAGES.realTurquoisePendant,
    sortOrder: 2,
    isFeatured: true,
    bentoSpan: 'medium',
    selectionCriteria: [
      'انتخاب میان فیروزه عجمی (صاف) یا شجری (رگه‌دار) و سنگ‌های مات کلکسیونی',
      'بررسی طبیعی بودن رنگ بدون تثبیت شیمیایی یا رزین مصنوعی',
      'امکان سفارش به‌صورت تک‌نگین انگشتری یا جفت‌شده (Matched Pairs)',
    ],
    attributeIds: ['attr-grade', 'attr-form', 'attr-purity-spec', 'attr-dimensions', 'attr-inspection'],
  },
  {
    id: 'cat-rough-gemstones',
    parentId: null,
    name: 'سنگ‌های خام (راف) و کانی‌ها',
    latinLabel: 'ROUGH GEMSTONES & MINERALS',
    slug: 'rough-gemstones',
    shortDescription:
      'کریستال‌های طبیعی تراش‌نخورده (دمانتوئید، زمرد، تورمالین و گارنت) و نمونه‌های کانی کلکسیونی موزه‌ای با منشأ معدن مشخص.',
    description:
      'تأمین دست‌اول راف‌های تراش‌پذیر (Facet Grade و Cabochon Grade) برای کارگاه‌های گوهر‌تراشی و نمونه‌های بلوری روی سنگ‌مادر ویژه کلکسیونرها.',
    image: STUDIO_IMAGES.realRoughBlueTourmaline,
    sortOrder: 3,
    isFeatured: true,
    bentoSpan: 'standard',
    selectionCriteria: [
      'انتخاب گرید تراش (Facet Grade یا Cabochon Grade) یا نمونه موزه‌ای',
      'بررسی شفافیت داخلی و وزن پارت بر حسب گرم یا قیراط',
      'اطمینان از منشأ معدن (کرمان، نیشابور یا مبادی منتخب بین‌المللی)',
    ],
    attributeIds: ['attr-grade', 'attr-form', 'attr-purity-spec', 'attr-dimensions', 'attr-unit-weight'],
  },
  {
    id: 'cat-fine-jewelry',
    parentId: null,
    name: 'جواهرات فاخر، طراحی سفارشی',
    latinLabel: 'FINE JEWELRY',
    slug: 'fine-jewelry',
    shortDescription:
      '۸ زیرشاخه جواهرات طلای ۱۸ عیار و پلاتین: انگشتر، حلقه نامزدی و ازدواج، گوشواره، گردنبند و آویز، دستبند، پابند، سنجاق سینه و سرویس و نیم‌ست جواهر.',
    description:
      'آثار سفارشی آتلیه گوهران پارس اروند با طراحی کلاسیک و مدرن، مرصع به گوهرسنگ‌های شناسنامه‌دار و عرضه در جعبه‌های تشریفاتی.',
    image: STUDIO_IMAGES.realOpalPearlJewelry,
    sortOrder: 4,
    isFeatured: true,
    bentoSpan: 'medium',
    selectionCriteria: [
      'انتخاب نوع اثر از میان ۸ زیرشاخه جواهر (انگشتر، حلقه نامزدی و ازدواج، گوشواره، گردنبند، دستبند، پابند، سنجاق سینه، ست)',
      'تعیین فلز پایه (طلای زرد/سفید/رزگلد ۱۸ عیار یا پلاتین) و سنگ اصلی',
      'امکان سفارش اختصاصی (Bespoke) مطابق سایز و سلیقه کلکسیونر',
    ],
    attributeIds: ['attr-grade', 'attr-form', 'attr-purity-spec', 'attr-inspection'],
  },
  {
    id: 'cat-pearls-accessories',
    parentId: null,
    name: 'مرواریدهای پرورشی و اکسسوری‌های لوکس',
    latinLabel: 'CULTURED PEARLS & ACCESSORIES',
    slug: 'pearls-and-accessories',
    shortDescription:
      'مرواریدهای پرورشی خلیج فارس و دریای جنوب با جلای صدفی بالا به همراه اکسسوری‌های فاخر جواهراتی (دکمه سردست، بروش و زیورآلات خاص).',
    description:
      'گزیده‌ای از مرواریدهای پرورشی درجه‌بندی‌شده (AAA+) با قفل‌های طلای ۱۸ عیار و اکسسوری‌های لوکس همراه با گزارش شناسایی اصالت.',
    image: STUDIO_IMAGES.realPearlsSilk,
    sortOrder: 5,
    isFeatured: true,
    bentoSpan: 'standard',
    selectionCriteria: [
      'تعیین قطر مروارید (۷ تا ۱۴ میلی‌متر)، رنگ صدفی یا طلایی و طول رشته',
      'درخواست گزارش شناسایی مروارید (Cultured Pearl Report)',
      'انتخاب اکسسوری‌های رسمی هماهنگ برای هدیه یا استفاده تشریفاتی',
    ],
    attributeIds: ['attr-grade', 'attr-form', 'attr-purity-spec', 'attr-dimensions', 'attr-inspection'],
  },
  {
    id: 'cat-gemological-services',
    parentId: null,
    name: 'خدمات گوهرشناسی و آموزش',
    latinLabel: 'GEMOLOGICAL SERVICES & EDUCATION',
    slug: 'gemological-services',
    shortDescription:
      'هماهنگی گزارش‌های بین‌المللی (GIA / IGI / GRS / HRD)، شناسنامه‌های آزمایشگاهی داخلی (AGSI) و دوره‌های آموزش تخصصی گوهرشناسی.',
    description:
      'هماهنگی ارزیابی علمی، تعیین منشأ جغرافیایی، تشخیص بهسازی و گزارش‌های معتبر آزمایشگاه‌های جهانی و داخلی همراه با آموزش تخصصی شناخت سنگ‌های قیمتی.',
    image: STUDIO_IMAGES.realIgiReports,
    sortOrder: 6,
    isFeatured: true,
    bentoSpan: 'standard',
    selectionCriteria: [
      'انتخاب سطح گزارش مورد نیاز: بین‌المللی (GIA / IGI / GRS / HRD) یا داخلی (AGSI)',
      'تعیین نوع آزمون (تعیین گونه، منشأ معدن، تشخیص بهسازی حرارتی یا پرشدگی)',
      'هماهنگی ثبت‌نام در دوره‌ها و کارگاه‌های آموزش گوهرشناسی',
    ],
    attributeIds: ['attr-grade', 'attr-form', 'attr-inspection'],
  },
  {
    id: 'cat-persian-collections',
    parentId: null,
    name: 'کلکسیون‌های اصیل ایرانی',
    latinLabel: 'PERSIAN COLLECTIONS',
    slug: 'persian-collections',
    shortDescription:
      'زعفران سوپرنگین، خشکبار ممتاز، گلیم و فرش دستباف، هنر مینیاتور ایرانی، نمونه‌های کانی و هدایای سازمانی نفیس (Corporate Gifts).',
    description:
      'مجموعه منتخب Collections در منوی اصلی گوهران پارس اروند؛ گردآوری برترین میراث هنری و خوراکی فاخر ایران با بسته‌بندی تشریفاتی و گواهی اصالت.',
    image: STUDIO_IMAGES.colPersianHeritage,
    sortOrder: 7,
    isFeatured: true,
    bentoSpan: 'standard',
    selectionCriteria: [
      'انتخاب زیرمجموعه کلکسیون (زعفران، خشکبار، فرش و گلیم، مینیاتور یا هدایای سازمانی)',
      'بررسی استانداردهای آزمایشگاهی (مانند ISO 3632 برای زعفران) و شناسنامه استادکار',
      'امکان سفارشی‌سازی جعبه و پلاک اختصاصی ویژه هدایای سازمانی و دیپلماتیک',
    ],
    attributeIds: ['attr-grade', 'attr-form', 'attr-unit-weight', 'attr-inspection'],
  },
];

/* ========================================================================== */
/* ۳. برندها و آزمایشگاه‌های مرجع (Brands & Laboratories)                     */
/* ========================================================================== */
export const BRANDS_DATA: BrandItem[] = [
  {
    id: 'brand-gpa-universe',
    name: 'گوهران پارس اروند (GPA UNIVERSE)',
    latinName: 'GPA UNIVERSE',
    slug: 'gpa-universe',
    ownershipType: 'own',
    relationshipLabel: 'برند اختصاصی مجموعه',
    originCountry: 'ایران · شبکه بین‌المللی',
    description:
      'برند اختصاصی و خانه لوکس گوهرسنگ و جواهرات گوهران پارس اروند؛ عرضه‌کننده گوهرسنگ‌های تراش فست و کابوشن، راف‌های طبیعی، جواهرات سفارشی، مروارید و کلکسیون‌های اصیل ایرانی.',
    website: 'https://gpauniverse.com',
    verificationStatus: 'تأییدشده با مستندات',
    isPublic: true,
  },
  {
    id: 'brand-gpa-lab',
    name: 'گزارش‌های آزمایشگاه‌های معتبر (GIA / IGI / GRS / HRD / AGSI)',
    latinName: 'ACCREDITED LAB REPORTS',
    slug: 'gpa-gemological-lab',
    ownershipType: 'third_party',
    relationshipLabel: 'گزارش‌های معتبر گوهرشناسی',
    originCountry: 'سوئیس · آمریکا · بلژیک · ایران',
    description:
      'ارائه گوهرسنگ‌ها و جواهرات همراه با گزارش‌های معتبر آزمایشگاه‌های مستقل بین‌المللی (GIA، IGI، GRS، HRD) و داخلی (AGSI) با قابلیت استعلام دیجیتال.',
    website: 'https://gpauniverse.com/lab',
    verificationStatus: 'تأییدشده با مستندات',
    isPublic: true,
  },
  {
    id: 'brand-gia-grs-selection',
    name: 'گزیده شناسنامه‌دار GIA / IGI / GRS',
    latinName: 'GIA · IGI · GRS CERTIFIED',
    slug: 'gia-igi-grs-certified',
    ownershipType: 'third_party',
    relationshipLabel: 'برند همکار',
    originCountry: 'سوئیس · آمریکا · بلژیک',
    description:
      'گوهرسنگ‌های سرمایه‌ای و کلکسیونی ارائه‌شده همراه با گزارش‌های معتبر لابراتوارهای تراز اول جهان شامل GIA، IGI و GRS سوئیس.',
    website: 'https://www.gia.edu',
    verificationStatus: 'تأییدشده با مستندات',
    isPublic: true,
  },
  {
    id: 'brand-persian-heritage',
    name: 'آتلیه میراث و کلکسیون‌های پارس',
    latinName: 'PERSIAN HERITAGE ATELIER',
    slug: 'persian-heritage-atelier',
    ownershipType: 'own',
    relationshipLabel: 'برند اختصاصی مجموعه',
    originCountry: 'ایران (اصفهان · تبریز · خراسان)',
    description:
      'مجموعه منتخب هنرهای اصیل، فرش دستباف ابریشم، مینیاتور ایرانی، زعفران سوپرنگین قائنات و هدایای تشریفاتی سازمانی با مهر اصالت GPA.',
    website: 'https://gpauniverse.com/collections',
    verificationStatus: 'تأییدشده با مستندات',
    isPublic: true,
  },
];

/* ========================================================================== */
/* ۴. شبکه تأمین، معادن و آتلیه‌ها (Suppliers & Vaults)                        */
/* ========================================================================== */
export const SUPPLIERS_DATA: SupplierItem[] = [
  {
    id: 'sup-gpa-vault',
    name: 'خزانه مرکزی تجارتخانه گوهران پارس اروند',
    slug: 'gpa-central-vault-lab',
    supplierType: 'internal',
    supplierTypeLabel: 'واحد تأمین مستقیم مجموعه',
    specialty: 'عرضه مستقیم گوهرسنگ‌های تراش فست، کابوشن، جواهرات سفارشی، مروارید و هماهنگی گزارش‌های GIA / IGI / GRS / HRD / AGSI',
    description:
      'واحد مستقیم خزانه GPA UNIVERSE که تمامی گوهرسنگ‌های شناسنامه‌دار، مرواریدهای پرورشی و کلکسیون‌ها را پس از تطبیق شناسنامه آزمایشگاه‌های معتبر و پلمپ امنیتی عرضه می‌نماید.',
    serviceRegions: ['سراسر ایران', 'ژنو و پاریس (اروپا)', 'دبی و خلیج فارس', 'هنگ‌کنگ و بانکوک'],
    capabilities: [
      'ارائه شناسنامه‌های GIA / IGI / GRS / HRD و AGSI',
      'آماده‌سازی پارت‌های کالیبره و جفت‌شده (Matched Pairs) ویژه جواهرسازی',
      'ارسال هوایی بیمه‌شده امن به گالری‌ها و کلکسیونرهای سراسر جهان',
    ],
    certificationRecords: ['گزارش‌های معتبر آزمایشگاه‌های بین‌المللی و داخلی', 'استاندارد بین‌المللی شناسنامه‌گذاری جواهر'],
    publicContact: 'میز تخصصی خزانه تجارتخانه گوهران پارس اروند (اطلاعات تماس متعاقباً اعلام خواهد شد)',
    privateContactNote: 'واحد داخلی خزانه مرکزی — دسترسی مستقیم به آرشیو سنگ‌های کلکسیونی.',
    verificationStatus: 'تأییدشده در شبکه تأمین',
    isPublic: true,
  },
  {
    id: 'sup-mine-sourcing',
    name: 'شبکه تأمین مستقیم معادن کرمان و نیشابور',
    slug: 'kerman-nishapur-mine-network',
    supplierType: 'partner',
    supplierTypeLabel: 'تأمین‌کننده همکار شبکه',
    specialty: 'استخراج دست‌چین دمانتوئید گارنت کرمان، فیروزه نیشابور و کریستال‌های راف طبیعی',
    description:
      'شبکه ارزیابی‌شده معادن و سورتینگ اولیه در استان‌های کرمان و خراسان که سنگ‌های خام تراش‌پذیر، فیروزه طبیعی غیربهسازی‌شده و نمونه‌های کانی موزه‌ای را مستقیماً به خزانه GPA منتقل می‌کند.',
    serviceRegions: ['معادن دمانتوئید کرمان', 'معادن فیروزه نیشابور', 'خزانه مرکزی تهران'],
    capabilities: [
      'سورتینگ اولیه بر اساس بازده تراش (Facet Grade و Cabochon Grade)',
      'تضمین منشأ دقیق معدن (Mine Provenance) برای هر پارت',
      'تأمین پیوسته برای کارگاه‌های گوهر‌تراشی و کلکسیونرها',
    ],
    certificationRecords: ['تأییدیه منشأ معدن GPA', 'کنترل عدم بهسازی شیمیایی و رزینی'],
    publicContact: 'هماهنگی بازدید پارت‌های راف از طریق میز گوهرشناسی GPA',
    privateContactNote: 'قرارداد تأمین مستقیم فصلی از معادن منتخب کرمان و نیشابور.',
    verificationStatus: 'تأییدشده در شبکه تأمین',
    isPublic: true,
  },
  {
    id: 'sup-jewelry-atelier',
    name: 'آتلیه جواهرسازی فاخر و هنرهای اصیل ایرانی',
    slug: 'fine-jewelry-heritage-atelier',
    supplierType: 'partner',
    supplierTypeLabel: 'تأمین‌کننده همکار شبکه',
    specialty: 'ساخت سفارشی جواهرات ۱۸ عیار، مینیاتور، فرش دستباف و پکیج‌های هدایای سازمانی',
    description:
      'همکاری با استادکاران برجسته جواهرسازی، نگارگری و فرش دستباف در تهران، اصفهان و تبریز جهت خلق آثار یکتا و ست‌های هدایای تشریفاتی تحت نظارت کیفی GPA UNIVERSE.',
    serviceRegions: ['تهران', 'اصفهان', 'تبریز', 'صادرات به گالری‌های بین‌المللی'],
    capabilities: [
      'طراحی سه‌بعدی و ساخت اختصاصی (Bespoke) انگشتر، گردنبند و سرویس جواهر',
      'مخراج‌کاری دقیق گوهرسنگ‌های نادر و مرواریدهای نفیس روی طلای ۱۸ عیار و پلاتین',
      'طراحی و تولید ست‌های هدایای سازمانی و دیپلماتیک با پلاک اختصاصی',
    ],
    certificationRecords: ['استاندارد عیار ۷۵۰ (طلای ۱۸ عیار)', 'شناسنامه اصالت استادکار و GPA'],
    publicContact: 'مشاوره طراحی اختصاصی از طریق میز آتلیه GPA UNIVERSE',
    privateContactNote: 'آتلیه همکار اختصاصی — تحویل سفارش‌های Bespoke طی ۷ تا ۱۴ روز کاری.',
    verificationStatus: 'تأییدشده در شبکه تأمین',
    isPublic: true,
  },
];

/* ========================================================================== */
/* ۵. محصولات و کلکسیون‌ها (Products — 100% منطبق با منو و سنگ‌های قیمتی)     */
/* ========================================================================== */
export const PRODUCTS_DATA: ProductItem[] = [
  {
    id: 'prod-gpa-faceted-gemstones',
    name: 'گوهرسنگ‌های تراش فست شناسنامه‌دار (گارنت دمانتوئید، الماس، زمرد، روبی و کلکسیون ۳۱ گوهری)',
    slug: 'certified-faceted-gemstones-collection',
    productCode: 'GPA-GEM-001',
    primaryCategoryId: 'cat-faceted-gemstones',
    secondaryCategoryIds: [],
    brandId: 'brand-gpa-universe',
    industryIds: ['ind-jewelry-houses', 'ind-collectors-investors'],
    shortDescription:
      'مجموعه برگزیده گوهرسنگ‌های تراش فست طبیعی (Faceted Gemstones) شامل گارنت دمانتوئید، الماس، زمرد، روبی (یاقوت سرخ)، سافایر، اسپینل، تورمالین، تانزانیت، ساورایت، آکوامارین و افغانایت همراه با گزارش‌های GIA، IGI، GRS، HRD و AGSI.',
    description:
      'کلکسیون Faceted Gemstones تجارتخانه گوهران پارس اروند (GPA UNIVERSE) شامل ۳۱ گونه گوهرسنگ طبیعی با تراش‌های دقیق استاندارد بین‌المللی (برلیان، امرالد، بیضی، کوشن و ...) و شفافیت درجه‌یک است. هر نگین همراه با گزارش رسمی آزمایشگاه‌های معتبر گوهرشناسی (GIA / IGI / GRS / HRD / AGSI) و پلمپ امنیتی عرضه می‌شود.',
    keyFeatures: [
      'ارائه با شناسنامه رسمی بین‌المللی (GIA / IGI / GRS / HRD) و داخلی (AGSI)',
      'تراش دقیق فست (Faceted) با درخشش، آتش نوری و تقارن استاندارد صادراتی',
      'پوشش کامل ۳۱ گوهرسنگ شاخص از معادن برگزیده ایران (کرمان و نیشابور) و جهان',
      'بسته‌بندی پلمپ امنیتی با کد رهگیری آزمایشگاهی ویژه کلکسیونرها و جواهرسازان',
    ],
    applications: [
      'ساخت جواهرات فاخر با طراحی سفارشی (Haute Joaillerie) و انگشترهای کلکسیونی',
      'سرمایه‌گذاری در گوهرسنگ‌های طبیعی شناسنامه‌دار و کمیاب',
      'تأمین نگین‌های کالیبره برای گالری‌ها و کارگاه‌های جواهرسازی بین‌المللی',
    ],
    originInfo: 'ایران (کرمان، نیشابور، همدان) و معادن منتخب کلمبیا، برمه و سریلانکا',
    packagingSummary: 'پلمپ امنیتی وکیوم با هولوگرام اصالت و شناسنامه رسمی آزمایشگاه گوهرشناسی',
    status: 'published',
    isFeatured: true,
    updatedAt: '۱۴۰۴/۰۸/۲۰',
    media: [
      {
        id: 'm-gem-001-1',
        url: STUDIO_IMAGES.realDemantoidFaceted,
        altText: 'گارنت‌های دمانتوئید سبز تراش فست GPA UNIVERSE',
        caption: 'تراش فست دقیق گارنت دمانتوئید با درخشش و آتش نوری خیره‌کننده',
        usageType: 'packshot',
      },
      {
        id: 'm-gem-001-2',
        url: STUDIO_IMAGES.realDemantoidLoupe,
        altText: 'بلورهای راف گارنت دمانتوئید زیر لوپ نورانی ۴۰ برابر',
        caption: 'بررسی شفافیت داخلی و خلوص بلورهای دمانتوئید پیش از تراش فست',
        usageType: 'in_use',
      },
      {
        id: 'm-gem-001-3',
        url: STUDIO_IMAGES.heroFacetedGems,
        altText: 'کلکسیون گوهرسنگ‌های تراش فست GPA UNIVERSE',
        caption: 'نمونه منتخب نگین‌های دمانتوئید، یاقوت، زمرد و تورمالین',
        usageType: 'in_use',
      },
      {
        id: 'm-gem-001-4',
        url: STUDIO_IMAGES.realDemantoidRow,
        altText: 'ردیف هشت نگین گارنت دمانتوئید سبز و زیتونی تراش‌خورده ایران',
        caption: 'طیف رنگ سبز زنده تا سبز مایل به زرد در دمانتوئید طبیعی کرمان',
        usageType: 'packshot',
      },
      {
        id: 'm-gem-001-5',
        url: STUDIO_IMAGES.realDemantoidIgiPair,
        altText: 'جفت دمانتوئید تراش گرد با گزارش رسمی IGI شماره 587394172 و 587394157',
        caption: 'une paire impeccable · IGI 587394172 (0.66 ct - 5.1 mm) و IGI 587394157 (0.65 ct - 5.1 mm)',
        usageType: 'packshot',
      },
      {
        id: 'm-gem-001-6',
        url: STUDIO_IMAGES.realDemantoidHorsetailPlate,
        altText: 'برگه گوهرشناسی اینکلوژن‌های دُم‌اسبی (Horsetail) در گارنت دمانتوئید ایران',
        caption: 'اینکلوژن‌های منحصربه‌فرد Horsetail، نشانگر میلیون‌ها سال شکل‌گیری طبیعی دمانتوئید ایران',
        usageType: 'detail',
      },
      {
        id: 'm-gem-001-7',
        url: STUDIO_IMAGES.realDemantoidCardPlate,
        altText: 'کارت معرفی گارنت دمانتوئید و آتش نوری استثنایی آن',
        caption: 'معرفی درخشش، آتش نوری و جایگاه کلکسیونی گارنت دمانتوئید طبیعی',
        usageType: 'detail',
      },
    ],
    attributes: {
      'attr-grade': 'GIA / IGI / GRS Certified Gem Grade',
      'attr-form': 'گوهرسنگ تراش فست (Faceted)',
      'attr-purity-spec': 'شفافیت VVS / VS · طبیعی و بدون بهسازی حرارتی',
      'attr-dimensions': '۰.۵ تا ۲۵ قیراط (تک‌نگین و پارت کالیبره)',
      'attr-unit-weight': 'قیراط / قطعه شناسنامه‌دار',
      'attr-inspection': 'گزارش رسمی GIA / IGI / GRS / HRD / AGSI',
    },
    synonyms: [
      'گوهرسنگ',
      'سنگ قیمتی',
      'دمانتوئید',
      'زمرد',
      'یاقوت',
      'اسپینل',
      'تانزانیت',
      'تورمالین',
      'آکوامارین',
      'الکساندریت',
      'الماس',
      'زبرجد',
      'توپاز',
      'آمیتیست',
      'زیرکن',
      'سیترین',
      'سافایر',
      'روبی',
      'ساورایت',
      'تساوریت',
      'افغانایت',
      'diamond',
      'tsavorite',
      'afghanite',
      'faceted gemstones',
      'demantoid garnet',
      'emerald',
      'ruby',
      'sapphire',
      'spinel',
    ],
  },
  {
    id: 'prod-gpa-cabochon-turquoise',
    name: 'سنگ‌های کابوشن ممتاز (فیروزه عجمی نیشابور، اوپال، عقیق، لاجورد و کلکسیون ۱۶ گوهری)',
    slug: 'premium-cabochon-gemstones-turquoise-opal',
    productCode: 'GPA-CAB-002',
    primaryCategoryId: 'cat-cabochon-gemstones',
    secondaryCategoryIds: [],
    brandId: 'brand-gpa-universe',
    industryIds: ['ind-jewelry-houses', 'ind-collectors-investors', 'ind-lapidary-ateliers'],
    shortDescription:
      'کلکسیون ۱۶ گونه گوهرسنگ تراش کابوشن (دامله) شامل فیروزه عجمی نیشابور، کرندوم، اوپال، عقیق، لاجورد، لابرادوریت، چشم‌ببر، کریزوبریل و مون‌استون.',
    description:
      'نگین‌های کابوشن گوهران پارس اروند با انحنای صیقل‌خورده بی‌نقص، طیف رنگی عمیق و درخشش طبیعی (Chatoyancy و Adularescence) توسط استادکاران زبده تراش داده شده و برای جواهرسازی اصیل، کلکسیون‌های خصوصی و صادرات عرضه می‌گردند.',
    keyFeatures: [
      'تراش دامله (Cabochon) متقارن با پولیش آینه‌ای و حفظ حداکثری طیف رنگی طبیعی',
      'شامل فیروزه عجمی و شجری نیشابور، اوپال آتشین، لاجورد بدخشان، لابرادوریت و چشم‌ببر',
      'تضمین اصالت طبیعی بودن سنگ بدون رنگ‌دهی یا تثبیت شیمیایی مصنوعی',
      'امکان تأمین جفت‌شده (Matched Pairs) برای گوشواره و ست‌های جواهر',
    ],
    applications: [
      'ساخت انگشترهای فاخر مردانه و زنانه و مدال‌های کلاسیک',
      'جواهرسازی هنری با سنگ‌های مات و نیمه‌شفاف طبیعی',
      'عرضه مستقیم به کلکسیونرها و گالری‌های بین‌المللی',
    ],
    originInfo: 'معادن نیشابور، خراسان، کرمان و مبادی منتخب جهانی',
    packagingSummary: 'جعبه نمایش مخملی سرمه‌ای با پلمپ اصالت و کارت مشخصات گوهرشناسی',
    status: 'published',
    isFeatured: true,
    updatedAt: '۱۴۰۴/۰۸/۲۰',
    media: [
      {
        id: 'm-cab-002-1',
        url: STUDIO_IMAGES.realTurquoisePendant,
        altText: 'آویز طلا با فیروزه شجری نیشابور و برلیان در جعبه مخملی',
        caption: 'فیروزه طبیعی شجری نیشابور با رگه‌های طلایی اصیل و مخراج‌کاری دقیق',
        usageType: 'packshot',
      },
      {
        id: 'm-cab-002-2',
        url: STUDIO_IMAGES.catCabochon,
        altText: 'کلکسیون سنگ‌های کابوشن فیروزه نیشابور و اوپال',
        caption: 'تراش دامله دقیق فیروزه عجمی، اوپال و لاجورد طبیعی',
        usageType: 'in_use',
      },
      {
        id: 'm-cab-002-3',
        url: STUDIO_IMAGES.realTurquoiseShowcase,
        altText: 'نمایش سه‌گانه کابوشن فیروزه شجری اصیل نیشابور',
        caption: 'فیروزه اصیل معادن کهن نیشابور با رگه‌های طبیعی منحصربه‌فرد',
        usageType: 'packshot',
      },
    ],
    attributes: {
      'attr-grade': 'Museum & Jewelry Cabochon Grade',
      'attr-form': 'کابوشن صیقل‌خورده (Cabochon)',
      'attr-purity-spec': 'رنگ طبیعی ۱۰۰٪ غیربهسازی‌شده · پولیش آینه‌ای',
      'attr-dimensions': '۴ تا ۴۰ قیراط (تکی و جفت‌شده)',
      'attr-unit-weight': 'قیراط / قطعه شناسنامه‌دار',
      'attr-inspection': 'گزارش اصالت GIA / IGI / GRS / AGSI',
    },
    synonyms: [
      'کابوشن',
      'فیروزه نیشابور',
      'فیروزه',
      'اوپال',
      'عقیق',
      'لاجورد',
      'لابرادوریت',
      'چشم ببر',
      'مون استون',
      'مالاکیت',
      'یشم',
      'cabochon gemstones',
      'turquoise',
      'opal',
      'agate',
      'lapis lazuli',
    ],
  },
  {
    id: 'prod-gpa-fine-jewelry-collection',
    name: 'کلکسیون جواهرات با طراحی سفارشی (انگشتر، گوشواره، گردنبند، دستبند، پابند و سرویس کامل)',
    slug: 'handcrafted-fine-jewelry-collection',
    productCode: 'GPA-JWL-003',
    primaryCategoryId: 'cat-fine-jewelry',
    secondaryCategoryIds: [],
    brandId: 'brand-gpa-universe',
    industryIds: ['ind-jewelry-houses', 'ind-collectors-investors'],
    shortDescription:
      'جواهرات فاخر با طراحی سفارشی از طلای ۱۸ عیار و پلاتین مرصع به گوهرسنگ‌های طبیعی شناسنامه‌دار در ۸ زیرشاخه: انگشتر، حلقه نامزدی و ازدواج، گوشواره، گردنبند و آویز، دستبند، پابند، سنجاق سینه و سرویس و نیم‌ست جواهر.',
    description:
      'کلکسیون Fine Jewelry گوهران پارس اروند تلفیقی از هنر اصیل زرگری و طراحی مدرن جهانی است. تمامی آثار با طلای استاندارد ۱۸ عیار (750) و پلاتین ساخته شده و با نگین‌های شناسنامه‌دار دمانتوئید، زمرد، یاقوت و فیروزه نیشابور عرضه می‌شوند.',
    keyFeatures: [
      'شامل ۸ زیرشاخه کامل: انگشتر، حلقه نامزدی و ازدواج، گوشواره، گردنبند و آویز، دستبند، پابند، سنجاق سینه و سرویس جواهر',
      'مرصع به سنگ‌های قیمتی طبیعی دارای کد رهگیری آزمایشگاهی',
      'امکان طراحی اختصاصی (Bespoke) و تأمین عمده برای گالری‌های بین‌المللی',
      'بسته‌بندی تشریفاتی چوب و مخمل با پلاک طلایی و شناسنامه رسمی',
    ],
    applications: [
      'گالری‌های جواهرات لوکس و بوتیک‌های بین‌المللی',
      'هدایای تشریفاتی، خانوادگی و کلکسیون‌های خصوصی',
      'صادرات رسمی جواهرات فاخر با طراحی سفارشی',
    ],
    originInfo: 'طراحی و ساخت سفارشی با نظارت آتلیه گوهران پارس اروند (GPA UNIVERSE)',
    packagingSummary: 'جعبه جواهر لوکس مخمل سرمه‌ای و چرم با شناسنامه طلا و سنگ قیمتی',
    status: 'published',
    isFeatured: true,
    updatedAt: '۱۴۰۴/۰۸/۲۰',
    media: [
      {
        id: 'm-jwl-003-1',
        url: STUDIO_IMAGES.realOpalPearlJewelry,
        altText: 'آویز طلای فیلیگری با اوپال سیاه و گارنت دمانتوئید به همراه گوشواره و گردنبند مروارید',
        caption: 'آتلیه جواهرات فاخر گوهران پارس اروند — اوپال سیاه، دمانتوئید، طلای ۱۸ عیار و مروارید',
        usageType: 'packshot',
      },
      {
        id: 'm-jwl-003-2',
        url: STUDIO_IMAGES.heroFineJewelry,
        altText: 'جواهرات فاخر ۱۸ عیار با طراحی سفارشی و زمرد و یاقوت',
        caption: 'طراحی اختصاصی و ساخت سفارشی در آتلیه GPA UNIVERSE',
        usageType: 'in_use',
      },
    ],
    attributes: {
      'attr-grade': '18K Gold / Platinum Fine Jewelry',
      'attr-form': 'جواهر فاخر با طراحی سفارشی',
      'attr-purity-spec': 'طلای ۷۵۰ (۱۸ عیار) + گوهرسنگ طبیعی شناسنامه‌دار',
      'attr-dimensions': 'تک‌نسخه (One-of-a-Kind) و سری گالری',
      'attr-unit-weight': 'قطعه / سرویس جواهر',
      'attr-inspection': 'گواهی اصالت طلا و گوهرسنگ',
    },
    synonyms: [
      'جواهرات',
      'انگشتر',
      'گوشواره',
      'گردنبند',
      'آویز',
      'دستبند',
      'پابند',
      'ست جواهر',
      'حلقه نامزدی',
      'حلقه ازدواج',
      'سنجاق سینه',
      'engagement wedding rings',
      'brooch',
      'jewelry',
      'rings',
      'earrings',
      'necklaces',
      'bracelets',
      'anklets',
      'jewelry sets',
    ],
  },
  {
    id: 'prod-gpa-natural-pearls-accessories',
    name: 'مرواریدهای پرورشی نفیس آکویا، دریای جنوب و تاهیتی (Cultured Pearls & Luxury Accessories)',
    slug: 'natural-persian-gulf-south-sea-pearls-accessories',
    productCode: 'GPA-PRL-004',
    primaryCategoryId: 'cat-pearls-accessories',
    secondaryCategoryIds: ['cat-fine-jewelry'],
    brandId: 'brand-gpa-universe',
    industryIds: ['ind-jewelry-houses', 'ind-collectors-investors', 'ind-corporate-gifts'],
    shortDescription:
      'رشته مرواریدهای پرورشی نفیس آکویا، دریای جنوب و تاهیتی، با جلایی خیره‌کننده و قفل‌های طلای ۱۸ عیار، همراه با اکسسوری‌های لوکس.',
    description:
      'این مجموعه برگزیده شامل مرواریدهای آب شیرین چین، آکویا، دریای جنوب (استرالیا، فیلیپین، اندونزی) و تاهیتی در طیف سفید صدفی، طلایی شامپاینی و طاووسی با درجه‌بندی دقیق سطح، جلا و گردی (AAA+) همراه با اکسسوری‌های فاخر جواهراتی است.',
    keyFeatures: [
      'مرواریدهای آب شیرین چین، آکویا، دریای جنوب (استرالیا، فیلیپین، اندونزی)، تاهیتی.',
      'درجه‌بندی شده از نظر صافی سطح، همگنی رنگ و تقارن کروی (High Luster)',
      'قفل‌ها و یراق‌آلات از طلای ۱۸ عیار و اکسسوری‌های کلکسیونی لوکس',
      'همراه با شناسنامه اصالت مروارید (Cultured Pearl Identification Report)',
    ],
    applications: [
      'گردنبندها و گوشواره‌های مروارید تشریفاتی و کلاسیک',
      'اکسسوری‌های فاخر رسمی (دکمه سردست، بروش و زیورآلات خاص)',
      'کلکسیون‌های خصوصی و هدایای دیپلماتیک',
    ],
    originInfo: 'مرواریدهای آب شیرین چین، آکویا، دریای جنوب (استرالیا، فیلیپین، اندونزی)، تاهیتی.',
    packagingSummary: 'جعبه ابریشمی محافظ مروارید همراه با شناسنامه آزمایشگاهی اصالت',
    status: 'published',
    isFeatured: true,
    updatedAt: '۱۴۰۴/۰۸/۲۰',
    media: [
      {
        id: 'm-prl-004-1',
        url: STUDIO_IMAGES.realPearlsSilk,
        altText: 'رشته‌های مروارید پرورشی سفید و طاووسی تاهیتی روی حریر شامپاینی GPA',
        caption: 'درخشش صدفی آینه‌ای مرواریدهای پرورشی نفیس سفید و تاهیتی',
        usageType: 'packshot',
      },
      {
        id: 'm-prl-004-2',
        url: STUDIO_IMAGES.realOpalPearlJewelry,
        altText: 'گردنبند و گوشواره مروارید پرورشی در کنار آویز اوپال سیاه و دمانتوئید',
        caption: 'ترکیب مرواریدهای پرورشی با گوهرهای کمیاب و طلای ۱۸ عیار',
        usageType: 'in_use',
      },
      {
        id: 'm-prl-004-3',
        url: STUDIO_IMAGES.realPearlsQuartet,
        altText: 'مقایسه چهار گونه مروارید پرورشی: آب شیرین، آکویا، دریای جنوب و تاهیتی',
        caption: 'آشنایی بصری با جلاء و طیف رنگ چهار گونه شاخص مروارید پرورشی',
        usageType: 'in_use',
      },
    ],
    attributes: {
      'attr-grade': 'AAA+ Cultured Pearl & Luxury Accessories',
      'attr-form': 'رشته مروارید و اکسسوری فاخر',
      'attr-purity-spec': 'جلای صدفی آینه‌ای · قفل طلای ۱۸ عیار',
      'attr-dimensions': 'قطر ۷ تا ۱۴ میلی‌متر · رشته‌های ۴۰ تا ۴۵ سانتی‌متر',
      'attr-unit-weight': 'رشته / قطعه',
      'attr-inspection': 'گزارش شناسایی مروارید (Pearl Report)',
    },
    synonyms: [
      'مروارید',
      'مروارید پرورشی',
      'مروارید خلیج فارس',
      'اکسسوری',
      'اکسسوری لوکس',
      'دکمه سردست',
      'انگشتر مروارید',
      'گوشواره مروارید',
      'گردنبند مروارید',
      'دستبند مروارید',
      'پابند مروارید',
      'سنجاق سینه مروارید',
      'سرویس مروارید',
      'pearl rings',
      'pearl earrings',
      'pearl necklaces',
      'pearl bracelets',
      'pearl anklets',
      'pearl brooch',
      'pearl sets',
      'pearl',
      'pearls',
      'cultured pearls',
      'accessories',
      'south sea pearl',
    ],
  },
  {
    id: 'prod-gpa-gem-rough-specimens',
    name: 'راف کریستال طبیعی و نمونه‌های کانی کلکسیونی (Rough Gemstones & Mineral Specimens)',
    slug: 'natural-rough-gemstones-and-mineral-specimens',
    productCode: 'GPA-RGH-005',
    primaryCategoryId: 'cat-rough-gemstones',
    secondaryCategoryIds: ['cat-persian-collections'],
    brandId: 'brand-gpa-universe',
    industryIds: ['ind-lapidary-ateliers', 'ind-collectors-investors'],
    shortDescription:
      'کریستال‌های طبیعی تراش‌نخورده (Rough Gemstones) شامل دمانتوئید، زمرد، یاقوت، تورمالین، اسپینل و... به همراه نمونه‌های کانی موزه‌ای با مبدأ معدن مشخص.',
    description:
      'مجموعه راف و کانی‌های کلکسیونی تجارتخانه گوهران پارس اروند مستقیماً از معادن برگزیده دست‌چین و براساس بازده تراش (Facet Grade و Cabochon Grade) تفکیک شده‌اند تا نیاز کارگاه‌های گوهر‌تراشی، موزه‌ها و کلکسیونرهای کانی‌شناسی را پوشش دهد.',
    keyFeatures: [
      'دسته‌بندی‌شده براساس بازده تراش (Facet Grade / Cabochon Grade)',
      'شامل دمانتوئید، زمرد، یاقوت، تورمالین، اسپینل و... در گریدهای جواهری و کلکسیونی',
      'نمونه‌های کریستالی روی سنگ‌مادر (Matrix) ویژه کلکسیونرها و موزه‌ها',
      'تأمین دست‌اول از معدن همراه با شناسنامه مبدأ (Provenance)',
    ],
    applications: [
      'تأمین متریال خام برای کارگاه‌های گوهر‌تراشی (Lapidary Studios)',
      'کلکسیون‌های کانی‌شناسی، موزه‌ها و فضاهای نمایشگاهی',
      'نمونه‌های مرجع در دوره‌های آموزش گوهرشناسی (Education)',
    ],
    originInfo: 'معادن ایران، افغانستان، پاکستان، کشورهای گوهرخیز قاره سیاه و...',
    packagingSummary: 'جعبه نمایش ضربه‌گیر کلکسیونی و پارت‌های توزین‌شده کارگاهی',
    status: 'published',
    isFeatured: true,
    updatedAt: '۱۴۰۴/۰۸/۲۰',
    media: [
      {
        id: 'm-rgh-005-1',
        url: STUDIO_IMAGES.realRoughBlueTourmaline,
        altText: 'بلورهای راف تورمالین آبی-سبز طبیعی روی سنگ مرمر GPA UNIVERSE',
        caption: 'بلورهای خام کلکسیونی و راف تراش‌پذیر تورمالین با شفافیت ممتاز',
        usageType: 'packshot',
      },
      {
        id: 'm-rgh-005-2',
        url: STUDIO_IMAGES.realDemantoidLoupe,
        altText: 'بلورهای راف گارنت دمانتوئید روی لوپ نورانی ۴۰ برابر',
        caption: 'بررسی شفافیت داخلی و ساختار بلوری راف دمانتوئید پیش از تراش',
        usageType: 'in_use',
      },
      {
        id: 'm-rgh-005-3',
        url: STUDIO_IMAGES.catRoughCrystals,
        altText: 'کریستال‌های راف طبیعی دمانتوئید، زمرد، یاقوت، تورمالین و اسپینل',
        caption: 'دسته‌بندی بلورهای خام معدنی بر اساس بازده تراش',
        usageType: 'in_use',
      },
      {
        id: 'm-rgh-005-4',
        url: STUDIO_IMAGES.realAfghanistanParadise,
        altText: 'بلورهای راف زمرد پنجشیر، تورمالین، روبی، اسپینل و لاجورد افغانستان',
        caption: 'گنجینه گوهرسنگ‌های با منشأ افغانستان و رشته‌کوه‌های هندوکش',
        usageType: 'packshot',
      },
      {
        id: 'm-rgh-005-5',
        url: STUDIO_IMAGES.realPanjshirEmeraldPlate,
        altText: 'جفت زمرد طبیعی و اصیل پنجشیر با برش امرالد',
        caption: 'زمرد طبیعی و اصیل دره پنجشیر — آتش سبز خالص، طبیعی و ماندگار',
        usageType: 'packshot',
      },
    ],
    attributes: {
      'attr-grade': 'Facet & Collector Grade Rough',
      'attr-form': 'کریستال خام (Rough) و نمونه کانی',
      'attr-purity-spec': 'بلورهای طبیعی دست‌چین با شفافیت و رنگ بالا',
      'attr-dimensions': 'برحسب گرم، قیراط یا نمونه تک کلکسیونی',
      'attr-unit-weight': 'قیراط / گرم / نمونه',
      'attr-inspection': 'گزارش اصالت آزمایشگاه‌های معتبر',
    },
    synonyms: [
      'راف',
      'سنگ خام',
      'کریستال خام',
      'کانی کلکسیونی',
      'دمانتوئید خام',
      'زمرد خام',
      'تورمالین خام',
      'rough gemstones',
      'mineral specimens',
      'gem rough',
    ],
  },
  {
    id: 'prod-gpa-gemological-reports',
    name: 'خدمات گوهرشناسی و گزارش‌های آزمایشگاه‌های معتبر (GIA / IGI / GRS / HRD / AGSI)',
    slug: 'gemological-services-international-and-gpa-reports',
    productCode: 'GPA-LAB-006',
    primaryCategoryId: 'cat-gemological-services',
    secondaryCategoryIds: [],
    brandId: 'brand-gpa-lab',
    industryIds: ['ind-jewelry-houses', 'ind-collectors-investors', 'ind-lapidary-ateliers'],
    shortDescription:
      'هماهنگی تعیین اصالت، منشأ جغرافیایی، بررسی بهسازی و دریافت گزارش‌های رسمی بین‌المللی (GIA، IGI، GRS، HRD) و داخلی (AGSI) همراه با آموزش تخصصی گوهرشناسی.',
    description:
      'تجارتخانه گوهران پارس اروند با همکاری معتبرترین آزمایشگاه‌های گوهرشناسی بین‌المللی (GIA / IGI / GRS / HRD) و داخلی (AGSI)، خدمات هماهنگی دریافت گزارش‌های اصالت، مشاوره فنی و دوره‌های آموزش تخصصی (Gemology Education) را ارائه می‌دهد.',
    keyFeatures: [
      'هماهنگی و ارائه گزارش‌های معتبر جهانی: GIA، IGI، GRS و HRD',
      'هماهنگی دریافت گزارش دقیق آزمایشگاهی داخلی (AGSI) با کد استعلام دیجیتال',
      'تشخیص دقیق بهسازی‌های حرارتی، پرشدگی، منشأ جغرافیایی و خلوص سنگ',
      'برگزاری کارگاه‌ها و مشاوره‌های تخصصی آموزش گوهرشناسی (Education)',
    ],
    applications: [
      'تضمین اصالت گوهرسنگ‌ها و جواهرات پیش از معامله یا صادرات',
      'تعیین منشأ جغرافیایی سنگ‌های نادر (مانند دمانتوئید کرمان و زمرد کلمبیا)',
      'ارتقای دانش تخصصی جواهرسازان، فروشندگان و کلکسیونرها',
    ],
    originInfo: 'شبکه آزمایشگاه‌های همکار بین‌المللی و داخلی (GIA · IGI · GRS · HRD · AGSI)',
    packagingSummary: 'پرونده رسمی امنیتی هولوگرام‌دار با نسخه دیجیتال قابل استعلام',
    status: 'published',
    isFeatured: true,
    updatedAt: '۱۴۰۴/۰۸/۲۰',
    media: [
      {
        id: 'm-lab-006-1',
        url: STUDIO_IMAGES.realIgiReports,
        altText: 'گزارش‌های رسمی و شناسنامه‌های بین‌المللی سنگ‌های رنگی IGI',
        caption: 'نمونه شناسنامه‌های رسمی آزمایشگاه بین‌المللی IGI برای سنگ‌های رنگی',
        usageType: 'packshot',
      },
      {
        id: 'm-lab-006-2',
        url: STUDIO_IMAGES.realDemantoidLoupe,
        altText: 'ارزیابی نوری بلورهای دمانتوئید با لوپ ۴۰ برابر نورانی',
        caption: 'بررسی اولیه و کنترل کیفیت دقیق پیش از ارسال به آزمایشگاه',
        usageType: 'in_use',
      },
      {
        id: 'm-lab-006-3',
        url: STUDIO_IMAGES.gemLabCertification,
        altText: 'میز بررسی گوهرشناسی و گزارش‌های GIA، IGI، GRS، HRD و AGSI',
        caption: 'هماهنگی کامل دریافت شناسنامه از آزمایشگاه‌های معتبر بین‌المللی و داخلی',
        usageType: 'in_use',
      },
    ],
    attributes: {
      'attr-grade': 'GIA / IGI / GRS / HRD / AGSI Certified',
      'attr-form': 'گزارش رسمی آزمایشگاه و مشاوره تخصصی',
      'attr-purity-spec': 'شناسایی گونه، منشأ، وزن قیراط و وضعیت بهسازی',
      'attr-dimensions': 'شناسنامه امنیتی چاپی + کد استعلام آنلاین',
      'attr-unit-weight': 'گزارش / پرونده',
      'attr-inspection': 'گزارش رسمی GIA / IGI / GRS / HRD / AGSI',
    },
    synonyms: [
      'خدمات گوهرشناسی',
      'شناسنامه سنگ',
      'گواهی اصالت',
      'آموزش گوهرشناسی',
      'gia',
      'igi',
      'grs',
      'hrd',
      'agsi',
      'gemological services',
      'education',
    ],
  },
  {
    id: 'prod-gpa-persian-saffron-nuts',
    name: 'کلکسیونی از زعفران‌های باکیفیت و اصیل ایرانی',
    slug: 'persian-heritage-saffron-nuts-collection',
    productCode: 'GPA-COL-007',
    primaryCategoryId: 'cat-persian-collections',
    secondaryCategoryIds: [],
    brandId: 'brand-persian-heritage',
    industryIds: ['ind-corporate-gifts', 'ind-collectors-investors'],
    shortDescription:
      'زعفران سوپرنگین و سرگل صادراتی قائنات با استاندارد آزمایشگاهی ISO 3632 (کروسین بالای ۲۷۰) همراه با پسته اکبری و خشکبار دست‌چین ممتاز ایران.',
    description:
      'بخش زعفران و خشکبار کلکسیون‌های گوهران پارس اروند (Collections) برترین محصولات اصیل خراسان و رفسنجان را با بسته‌بندی لوکس خاتم و کریستال و گواهی آنالیز آزمایشگاهی ISO 3632 عرضه می‌نماید.',
    keyFeatures: [
      'زعفران سوپرنگین قائنات با استاندارد آزمایشگاهی ISO 3632 Grade I (کروسین بالای ۲۷۰)',
      'پسته اکبری، احمدآقایی و خشکبار صادراتی دست‌چین در بسته‌بندی خاتم و کریستال',
      'امکان ارائه در ست‌های هدیه دیپلماتیک و تشریفاتی با پلاک GPA',
      'ارسال سریع و ایمن به سراسر ایران و گالری‌های بین‌المللی',
    ],
    applications: [
      'هدایای لوکس مدیریتی، همایش‌های بین‌المللی و هیئت‌های دیپلماتیک',
      'صادرات رسمی زعفران و خشکبار ممتاز به بوتیک‌های بین‌المللی',
      'مکمل کلکسیون‌های اصیل ایرانی گوهران پارس اروند',
    ],
    originInfo: 'ایران (قائنات، خراسان و رفسنجان)',
    packagingSummary: 'جعبه‌های خاتم، کریستال و صندوقچه‌های چرم و چوب تشریفاتی با پلاک GPA',
    status: 'published',
    isFeatured: true,
    updatedAt: '۱۴۰۴/۰۸/۲۰',
    media: [
      {
        id: 'm-col-007-1',
        url: STUDIO_IMAGES.colPersianHeritage,
        altText: 'زعفران سوپرنگین ایرانی و جعبه خاتم تشریفاتی',
        caption: 'کلکسیون زعفران سوپرنگین، خشکبار ممتاز و هدایای تشریفاتی GPA UNIVERSE',
        usageType: 'packshot',
      },
    ],
    attributes: {
      'attr-grade': 'ISO 3632 Grade I & Heritage Masterpiece',
      'attr-form': 'کلکسیون اصیل ایرانی و هدیه نفیس',
      'attr-purity-spec': 'زعفران کروسین بالای ۲۷۰ · خلوص ۱۰۰٪ طبیعی',
      'attr-dimensions': 'پکیج‌های ۱ تا ۱۰۰ گرم زعفران و ست‌های سفارشی',
      'attr-unit-weight': 'پکیج / ست تشریفاتی',
      'attr-inspection': 'گواهی آزمایشگاهی ISO 3632 و اصالت هنری',
    },
    synonyms: [
      'زعفران',
      'زعفران سوپرنگین',
      'خشکبار',
      'پسته',
      'saffron',
      'persian saffron',
      'nuts',
      'dried fruits',
      'collections',
    ],
  },
  {
    id: 'prod-gpa-persian-carpets-art-gifts',
    name: 'کلکسیون گلیم و فرش دستباف، هنر مینیاتور و هدایای سازمانی نفیس ایرانی',
    slug: 'persian-kilims-carpets-miniature-art-corporate-gifts',
    productCode: 'GPA-COL-008',
    primaryCategoryId: 'cat-persian-collections',
    secondaryCategoryIds: [],
    brandId: 'brand-persian-heritage',
    industryIds: ['ind-corporate-gifts', 'ind-collectors-investors'],
    shortDescription:
      'مجموعه منتخب گلیم و فرش‌های دستباف ابریشم و پشم طبیعی، آثار فاخر مینیاتور و نگارگری ایرانی، و ست‌های هدایای سازمانی و دیپلماتیک با نشان اصالت GPA.',
    description:
      'این کلکسیون میراث هنری و صنایع فاخر ایران را در شاخه‌های «گلیم و فرش دستباف ایرانی»، «هنر مینیاتور و نگارگری» و «هدایای سازمانی و نفیس (Corporate Gifts)» گردآوری کرده و با شناسنامه اصالت هنری و بسته‌بندی تشریفاتی عرضه می‌نماید.',
    keyFeatures: [
      'فرش‌ها و گلیم‌های دستباف با الیاف ابریشم و پشم طبیعی و رنگرزی گیاهی',
      'آثار مینیاتور، تذهیب و نگارگری استادکاران برجسته اصفهان و تهران',
      'ست‌های هدایای سازمانی و مدیریتی تلفیقی (گوهرسنگ، زعفران و صنایع دستی فاخر)',
      'ارائه شناسنامه اصالت اثر و بسته‌بندی ویژه حمل بین‌المللی',
    ],
    applications: [
      'هدایای رسمی سازمانی، کنفرانس‌ها و هیئت‌های تجاری بین‌المللی',
      'طراحی داخلی فضاهای لوکس، هتل‌ها و مجموعه‌های کلکسیونی',
      'صادرات هنرهای سنتی و دستبافته‌های اصیل ایرانی',
    ],
    originInfo: 'ایران (اصفهان، تبریز، کاشان، شیراز و کرمان)',
    packagingSummary: 'جعبه تشریفاتی چرم و چوب با پلاک برنجی و گواهی اصالت گوهران پارس اروند',
    status: 'published',
    isFeatured: true,
    updatedAt: '۱۴۰۴/۰۸/۲۰',
    media: [
      {
        id: 'm-col-008-1',
        url: STUDIO_IMAGES.colPersianHeritage,
        altText: 'کلکسیون فرش دستباف، مینیاتور و هدایای سازمانی گوهران پارس اروند',
        caption: 'آثار منتخب فرش دستباف، نگارگری ایرانی و پکیج‌های هدایای مدیریتی GPA',
        usageType: 'packshot',
      },
    ],
    attributes: {
      'attr-grade': 'ISO 3632 Grade I & Heritage Masterpiece',
      'attr-form': 'کلکسیون اصیل ایرانی و هدیه نفیس',
      'attr-purity-spec': 'دستباف و دست‌ساز ۱۰۰٪ اصیل با شناسنامه استادکار',
      'attr-dimensions': 'ابعاد متنوع گالری و پکیج‌های سفارشی سازمانی',
      'attr-unit-weight': 'پکیج / ست تشریفاتی',
      'attr-inspection': 'گواهی آزمایشگاهی ISO 3632 و اصالت هنری',
    },
    synonyms: [
      'گلیم و فرش دستباف ایرانی',
      'فرش دستباف',
      'گلیم',
      'persian kilims & carpets',
      'هنر مینیاتور و نگارگری ایرانی',
      'persian miniature art',
      'هدایای سازمانی و نفیس',
      'corporate gifts',
      'سایر محصولات',
      'other products',
      'کلکسیون‌ها',
      'collections',
    ],
  },
];

/* ========================================================================== */
/* ۶. مسیرها و شرایط عرضه (Supply Offers)                                     */
/* ========================================================================== */
export const SUPPLY_OFFERS_DATA: SupplyOfferItem[] = [
  {
    id: 'offer-gem-001-direct',
    productId: 'prod-gpa-faceted-gemstones',
    supplierId: 'sup-gpa-vault',
    supplyChannel: 'direct',
    supplyChannelLabel: 'تأمین مستقیم مجموعه',
    availabilityStatus: 'available',
    minimumQuantity: '۱',
    quantityUnit: 'نگین شناسنامه‌دار / پارت کالیبره',
    packaging: 'پکیج امنیتی پلمب‌شده با گزارش GIA / IGI / GRS / HRD / AGSI',
    deliveryRegions: 'تحویل حضوری در خزانه مرکزی تهران و ارسال بیمه‌شده جهانی',
    estimatedLeadTime: 'آماده تحویل فوری از خزانه (۲۴ تا ۴۸ ساعت)',
    publicNote: 'تمامی ۳۱ گونه گوهرسنگ تراش فست همراه با شناسنامه رسمی عرضه می‌شوند.',
    lastVerifiedAt: '۱۴۰۴/۰۸/۲۰',
    isPublic: true,
  },
  {
    id: 'offer-cab-002-direct',
    productId: 'prod-gpa-cabochon-turquoise',
    supplierId: 'sup-gpa-vault',
    supplyChannel: 'direct',
    supplyChannelLabel: 'تأمین مستقیم مجموعه',
    availabilityStatus: 'available',
    minimumQuantity: '۱',
    quantityUnit: 'نگین کابوشن یا جفت کالیبره',
    packaging: 'جعبه مخمل محافظ + هولوگرام و شناسنامه آزمایشگاه معتبر',
    deliveryRegions: 'سراسر ایران، اروپا (ژنو/پاریس)، دبی و آسیا',
    estimatedLeadTime: 'تحویل فوری از خزانه مرکزی / ۲ تا ۵ روز کاری',
    publicNote: 'تمامی فیروزه‌های نیشابور ۱۰۰٪ طبیعی و بدون رزین مصنوعی هستند.',
    lastVerifiedAt: '۱۴۰۴/۰۸/۲۰',
    isPublic: true,
  },
  {
    id: 'offer-jwl-003-direct',
    productId: 'prod-gpa-fine-jewelry-collection',
    supplierId: 'sup-jewelry-atelier',
    supplyChannel: 'partner',
    supplyChannelLabel: 'تأمین از شبکه همکاران',
    availabilityStatus: 'available',
    minimumQuantity: '۱',
    quantityUnit: 'قطعه / سرویس جواهر',
    packaging: 'جعبه چوبی و مخمل تشریفاتی GPA با گواهی طلای ۱۸ عیار و گوهرسنگ',
    deliveryRegions: 'سراسر کشور و ارسال بیمه‌شده بین‌المللی',
    estimatedLeadTime: 'موجودی آماده تحویل یا ساخت اختصاصی (۷ تا ۱۴ روز کاری)',
    publicNote: 'شامل انگشتر، گوشواره، گردنبند، دستبند، پابند و سرویس کامل جواهر.',
    lastVerifiedAt: '۱۴۰۴/۰۸/۲۰',
    isPublic: true,
  },
  {
    id: 'offer-prl-004-direct',
    productId: 'prod-gpa-natural-pearls-accessories',
    supplierId: 'sup-gpa-vault',
    supplyChannel: 'direct',
    supplyChannelLabel: 'تأمین مستقیم مجموعه',
    availabilityStatus: 'available',
    minimumQuantity: '۱',
    quantityUnit: 'رشته / قطعه اکسسوری',
    packaging: 'جعبه ابریشمی محافظ مروارید + گزارش اصالت مروارید (Pearl Report)',
    deliveryRegions: 'سراسر کشور و ارسال بیمه‌شده جهانی',
    estimatedLeadTime: 'تحویل فوری / ۳ روز کاری',
    publicNote: 'امکان جفت‌سازی رنگ و اندازه مروارید برای سفارش‌های گالری.',
    lastVerifiedAt: '۱۴۰۴/۰۸/۲۰',
    isPublic: true,
  },
  {
    id: 'offer-rgh-005-mine',
    productId: 'prod-gpa-gem-rough-specimens',
    supplierId: 'sup-mine-sourcing',
    supplyChannel: 'partner',
    supplyChannelLabel: 'تأمین از شبکه همکاران',
    availabilityStatus: 'available',
    minimumQuantity: '۵۰',
    quantityUnit: 'قیراط (راف) / ۱ نمونه کانی کلکسیونی',
    packaging: 'باکس محافظ کلکسیونی و پارت‌های تفکیک‌شده معدنی',
    deliveryRegions: 'خزانه مرکزی تهران، سراسر ایران و ارسال بین‌المللی',
    estimatedLeadTime: '۲ تا ۴ روز کاری',
    publicNote: 'امکان بازدید تخصصی پارت‌های راف و نمونه‌های کانی با هماهنگی قبلی.',
    lastVerifiedAt: '۱۴۰۴/۰۸/۲۰',
    isPublic: true,
  },
  {
    id: 'offer-lab-006-direct',
    productId: 'prod-gpa-gemological-reports',
    supplierId: 'sup-gpa-vault',
    supplyChannel: 'direct',
    supplyChannelLabel: 'تأمین مستقیم مجموعه',
    availabilityStatus: 'available',
    minimumQuantity: '۱',
    quantityUnit: 'گزارش گوهرشناسی',
    packaging: 'شناسنامه لمینت امنیتی ضدجعل با کد استعلام دیجیتال QR',
    deliveryRegions: 'تهران، اصفهان، مشهد و هماهنگی ارسال به لابراتوارهای GIA / IGI / GRS',
    estimatedLeadTime: 'AGSI: ۲ تا ۴ روز کاری | GIA/IGI/GRS/HRD: ۱۰ تا ۲۱ روز کاری',
    publicNote: 'ثبت دقیق گونه گوهر، وزن قیراط، منشأ جغرافیایی و وضعیت بهسازی.',
    lastVerifiedAt: '۱۴۰۴/۰۸/۲۰',
    isPublic: true,
  },
  {
    id: 'offer-col-007-direct',
    productId: 'prod-gpa-persian-saffron-nuts',
    supplierId: 'sup-gpa-vault',
    supplyChannel: 'direct',
    supplyChannelLabel: 'تأمین مستقیم مجموعه',
    availabilityStatus: 'available',
    minimumQuantity: '۱',
    quantityUnit: 'پکیج تشریفاتی / کارتن صادراتی',
    packaging: 'بسته‌بندی خاتم و کریستال لوکس با گواهی آزمایشگاهی ISO 3632',
    deliveryRegions: 'سراسر ایران و ارسال صادراتی بین‌المللی',
    estimatedLeadTime: '۲ تا ۴ روز کاری',
    publicNote: 'همراه با برگه آنالیز کروسین، پیکروکروسین و سافرانال.',
    lastVerifiedAt: '۱۴۰۴/۰۸/۲۰',
    isPublic: true,
  },
  {
    id: 'offer-col-008-atelier',
    productId: 'prod-gpa-persian-carpets-art-gifts',
    supplierId: 'sup-jewelry-atelier',
    supplyChannel: 'partner',
    supplyChannelLabel: 'تأمین از شبکه همکاران',
    availabilityStatus: 'available',
    minimumQuantity: '۱',
    quantityUnit: 'تخته / اثر هنری / ست هدیه سازمانی',
    packaging: 'بسته‌بندی تشریفاتی با پلاک اصالت و امکان درج نشان سازمان سفارش‌دهنده',
    deliveryRegions: 'سراسر ایران و ارسال هوایی بین‌المللی',
    estimatedLeadTime: '۳ تا ۷ روز کاری',
    publicNote: 'امکان سفارشی‌سازی ست‌های هدایای سازمانی (Corporate Gifts) در تیراژ دلخواه.',
    lastVerifiedAt: '۱۴۰۴/۰۸/۲۰',
    isPublic: true,
  },
];

/* ========================================================================== */
/* ۷. مرکز دانلود کاتالوگ‌ها و نمونه گزارش‌های گوهرشناسی (Catalogue)          */
/* ========================================================================== */
export const PRODUCT_DOCUMENTS_DATA: ProductDocumentItem[] = [
  {
    id: 'doc-gpa-faceted-cat',
    productId: 'prod-gpa-faceted-gemstones',
    documentType: 'کاتالوگ PDF',
    title: 'کاتالوگ جامع ۲۰۲۶ گوهرسنگ‌های تراش فست (۳۱ گونه دمانتوئید، الماس، زمرد، روبی، سافایر و افغانایت)',
    format: 'PDF',
    fileSize: '4.2 MB',
    version: '2026-Ed',
    publishedAt: '۱۴۰۴/۰۸/۲۰',
  },
  {
    id: 'doc-gpa-cabochon-guide',
    productId: 'prod-gpa-cabochon-turquoise',
    documentType: 'راهنمای درجه‌بندی و اصالت',
    title: 'راهنمای درجه‌بندی فیروزه عجمی و شجری نیشابور و کلکسیون ۱۶ گوهری کابوشن',
    format: 'PDF',
    fileSize: '2.6 MB',
    version: 'Rev 2.1',
    publishedAt: '۱۴۰۴/۰۸/۱۸',
  },
  {
    id: 'doc-gpa-jewelry-lookbook',
    productId: 'prod-gpa-fine-jewelry-collection',
    documentType: 'دفترچه کلکسیون (Lookbook)',
    title: 'لوک‌بوک رسمی جواهرات فاخر با طراحی سفارشی و مرواریدهای نفیس GPA UNIVERSE',
    format: 'PDF',
    fileSize: '5.8 MB',
    version: '2026-Collection',
    publishedAt: '۱۴۰۴/۰۸/۱۹',
  },
  {
    id: 'doc-gpa-lab-sample',
    productId: 'prod-gpa-gemological-reports',
    documentType: 'گزارش گوهرشناسی (GIA/IGI/GRS/HRD/AGSI)',
    title: 'نمونه شناسنامه‌های بین‌المللی GIA / IGI / GRS / HRD و داخلی AGSI',
    format: 'PDF',
    fileSize: '1.9 MB',
    version: 'Lab-2026',
    publishedAt: '۱۴۰۴/۰۸/۱۵',
  },
  {
    id: 'doc-gpa-rough-cat',
    productId: 'prod-gpa-gem-rough-specimens',
    documentType: 'کاتالوگ PDF',
    title: 'کاتالوگ سنگ‌های خام (راف) تراش‌پذیر و نمونه‌های کانی کلکسیونی معادن ایران',
    format: 'PDF',
    fileSize: '3.1 MB',
    version: 'Rev 1.8',
    publishedAt: '۱۴۰۴/۰۸/۱۲',
  },
  {
    id: 'doc-gpa-heritage-lookbook',
    productId: 'prod-gpa-persian-carpets-art-gifts',
    documentType: 'دفترچه کلکسیون (Lookbook)',
    title: 'کاتالوگ کلکسیون‌های اصیل ایرانی (زعفران، خشکبار، فرش، مینیاتور و هدایای سازمانی)',
    format: 'PDF',
    fileSize: '4.5 MB',
    version: 'Heritage-2026',
    publishedAt: '۱۴۰۴/۰۸/۱۰',
  },
];

/* ========================================================================== */
/* ۸. مخاطبان و حوزه‌های تخصصی (Client Sectors — ویژه انتخابگر هوشمند)        */
/* ========================================================================== */
export const INDUSTRIES_DATA: IndustryItem[] = [
  {
    id: 'ind-jewelry-houses',
    name: 'گالری‌ها و مزون‌های جواهرسازی',
    latinTitle: 'FINE JEWELRY HOUSES & BOUTIQUES',
    slug: 'fine-jewelry-houses',
    shortDescription:
      'تأمین نگین‌های تراش فست کالیبره، کابوشن‌های نیشابور، مرواریدهای جفت‌شده و جواهرات سفارشی شناسنامه‌دار.',
    challengesAndNeeds:
      'گالری‌ها و مزون‌های جواهر نیازمند اصالت تضمین‌شده، یکنواختی رنگ و سایز در پارت‌های کالیبره و ارائه شناسنامه معتبر برای اعتماد مشتریان نهایی هستند.',
    image: STUDIO_IMAGES.realOpalPearlJewelry,
    relatedCategoryIds: ['cat-faceted-gemstones', 'cat-cabochon-gemstones', 'cat-fine-jewelry', 'cat-pearls-accessories'],
    providedServices: [
      'ارائه نگین‌های کالیبره و جفت‌شده (Matched Pairs) ویژه گوشواره و سرویس جواهر',
      'هماهنگی گزارش‌های معتبر بین‌المللی (GIA / IGI / GRS / HRD) و داخلی (AGSI)',
      'پشتیبانی طراحی اختصاصی و ارسال بیمه‌شده به گالری‌های داخلی و خارجی',
    ],
  },
  {
    id: 'ind-collectors-investors',
    name: 'کلکسیونرها و سرمایه‌گذاران گوهرسنگ',
    latinTitle: 'COLLECTORS & INVESTMENT GEMSTONES',
    slug: 'collectors-and-investors',
    shortDescription:
      'گوهرسنگ‌های نادر بدون بهسازی (دمانتوئید کرمان، زمرد کلمبیا، یاقوت سرخ)، مرواریدهای پرورشی و نمونه‌های کانی موزه‌ای.',
    challengesAndNeeds:
      'برای خریداران کلکسیونی و سرمایه‌ای، شفافیت منشأ معدن (Origin)، نبود بهسازی حرارتی یا پرشدگی و اعتبار جهانی گزارش آزمایشگاهی مهم‌ترین معیار ارزش‌گذاری است.',
    image: STUDIO_IMAGES.realDemantoidFaceted,
    relatedCategoryIds: ['cat-faceted-gemstones', 'cat-rough-gemstones', 'cat-pearls-accessories', 'cat-gemological-services'],
    providedServices: [
      'ارائه گوهرسنگ‌های کمیاب با گزارش منشأ جغرافیایی از GIA و GRS سوئیس',
      'مشاوره تخصصی انتخاب سنگ‌های سرمایه‌ای و برگزاری بازدید خصوصی در خزانه',
      'بسته‌بندی پلمپ امنیتی با کد رهگیری آنلاین',
    ],
  },
  {
    id: 'ind-lapidary-ateliers',
    name: 'کارگاه‌های گوهر‌تراشی و طراحی جواهر',
    latinTitle: 'LAPIDARY & BESPOKE DESIGN ATELIERS',
    slug: 'lapidary-and-design-ateliers',
    shortDescription:
      'تأمین دست‌اول سنگ‌های خام (راف) تراش‌پذیر از معادن کرمان و نیشابور، خدمات آزمایشگاهی و آموزش تخصصی گوهرشناسی.',
    challengesAndNeeds:
      'استادکاران گوهر‌تراشی به راف‌های دست‌چین با بازده تراش بالا، سلامت ساختاری بلور و دسترسی سریع به آزمون‌های غیرمخرب گوهرشناسی نیاز دارند.',
    image: STUDIO_IMAGES.realRoughBlueTourmaline,
    relatedCategoryIds: ['cat-rough-gemstones', 'cat-cabochon-gemstones', 'cat-gemological-services'],
    providedServices: [
      'تفکیک دقیق پارت‌های راف بر اساس گرید تراش فست و کابوشن',
      'هماهنگی بررسی اصالت و سلامت بلور پیش از تراش توسط آزمایشگاه‌های معتبر',
      'برگزاری کارگاه‌های تخصصی شناخت سنگ‌های قیمتی (Education)',
    ],
  },
  {
    id: 'ind-corporate-gifts',
    name: 'هدایای فاخر سازمانی و کلکسیون‌های ایرانی',
    latinTitle: 'LUXURY CORPORATE GIFTS & HERITAGE',
    slug: 'corporate-gifts-and-heritage',
    shortDescription:
      'پکیج‌های تشریفاتی زعفران سوپرنگین، خشکبار ممتاز، فرش دستباف، هنر مینیاتور و اکسسوری‌های کلکسیونی برای مدیران و هیئت‌ها.',
    challengesAndNeeds:
      'سازمان‌ها و میزبانان رویدادهای بین‌المللی به دنبال هدایایی اصیل، ماندگار و دارای بسته‌بندی در تراز جهانی با امکان درج نشان اختصاصی هستند.',
    image: STUDIO_IMAGES.colPersianHeritage,
    relatedCategoryIds: ['cat-persian-collections', 'cat-pearls-accessories'],
    providedServices: [
      'طراحی اختصاصی ست‌های هدیه دیپلماتیک و سازمانی (Corporate Gifts)',
      'ارائه گواهی ISO 3632 برای زعفران و شناسنامه اصالت استادکار برای آثار هنری',
      'تحویل سریع در جعبه‌های خاتم، چوب و مخمل با پلاک برنجی اختصاصی',
    ],
  },
];

/* ========================================================================== */
/* ۹. خدمات تخصصی گوهرشناسی و عرضه (Services)                                */
/* ========================================================================== */
export const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'srv-international-reports',
    name: 'گزارش‌های بین‌المللی گوهرشناسی (GIA / IGI / GRS)',
    latinCode: 'SERVICE 01 · INTERNATIONAL LAB REPORTS',
    slug: 'international-gemological-reports',
    channelType: 'direct',
    shortSummary:
      'هماهنگی کامل ارزیابی، ارسال بیمه‌شده و صدور شناسنامه‌های معتبر بین‌المللی از لابراتوارهای تراز اول جهان شامل GIA، IGI و GRS سوئیس.',
    processSteps: [
      'بررسی اولیه و ثبت مشخصات ظاهری و وزن دقیق گوهر در خزانه مرکزی GPA',
      'مشاوره انتخاب بهترین آزمایشگاه (GIA، IGI یا GRS) متناسب با نوع سنگ و بازار هدف',
      'ارسال امن و بیمه‌شده گوهرسنگ به آزمایشگاه بین‌المللی و پیگیری مراحل کارشناسی',
      'تحویل گوهر همراه با اصل شناسنامه بین‌المللی و کد استعلام آنلاین',
    ],
    scopeAndConditions:
      'ویژه گوهرسنگ‌های قیمتی تراش فست (زمرد، یاقوت، دمانتوئید، اسپینل)، الماس و مرواریدهای پرورشی کلکسیونی.',
    faqs: [
      {
        q: 'صدور شناسنامه بین‌المللی GIA یا GRS چقدر زمان می‌برد؟',
        a: 'بسته به نوع آزمایشگاه و درخواست تعیین منشأ جغرافیایی (Origin)، فرآیند ارزیابی و بازگشت امن بین ۱۰ تا ۲۱ روز کاری زمان می‌برد.',
      },
      {
        q: 'آیا کد گزارش‌ها در وب‌سایت رسمی GIA و GRS قابل استعلام است؟',
        a: 'بله؛ تمامی گزارش‌ها مستقیم از لابراتوار اصلی صادر شده و با شماره سریال منحصربه‌فرد در سامانه جهانی قابل تأیید هستند.',
      },
    ],
  },
  {
    id: 'srv-gpa-reports',
    name: 'شناسنامه‌های آزمایشگاه‌های معتبر داخلی (AGSI)',
    latinCode: 'SERVICE 02 · AGSI CERTIFICATION',
    slug: 'gpa-gemological-reports',
    channelType: 'direct',
    shortSummary:
      'هماهنگی شناسایی دقیق گونه، وزن قیراط، طبیعی بودن، تشخیص بهسازی و دریافت گزارش رسمی آزمایشگاه‌های داخلی معتبر (AGSI) با هولوگرام امنیتی و کد QR استعلام آنلاین.',
    processSteps: [
      'پذیرش و بررسی اولیه گوهرسنگ یا جواهر جهت ارسال به آزمایشگاه معتبر همکار',
      'انجام آزمون‌های غیرمخرب اپتیکی، میکروسکوپی و طیف‌سنجی در آزمایشگاه مرجع',
      'تطبیق نهایی مشخصات فنی و درج در پرونده اثر',
      'تحویل شناسنامه چاپی امنیتی به همراه نسخه دیجیتال قابل استعلام با کد QR',
    ],
    scopeAndConditions:
      'مناسب انواع سنگ‌های فست، کابوشن (به‌ویژه فیروزه نیشابور)، مروارید و جواهرات ساخته‌شده.',
    faqs: [
      {
        q: 'آیا برای سنگ‌های سوارشده روی انگشتر یا گردنبند هم گزارش صادر می‌شود؟',
        a: 'بله؛ کارشناسان ما امکان ارزیابی غیرمخرب گوهرسنگ‌های نصب‌شده روی پایه جواهر و صدور شناسنامه جواهر را نیز دارند.',
      },
    ],
  },
  {
    id: 'srv-direct-sourcing',
    name: 'تأمین مستقیم از معادن و سفارش اختصاصی (Bespoke Sourcing)',
    latinCode: 'SERVICE 03 · MINE-TO-VAULT SOURCING',
    slug: 'direct-mine-sourcing',
    channelType: 'partner',
    shortSummary:
      'جست‌وجو و تأمین تخصصی گوهرسنگ‌های نادر، پارت‌های کالیبره گالری، راف معدنی و ساخت اختصاصی جواهرات ۱۸ عیار مطابق سفارش شما.',
    processSteps: [
      'ثبت مشخصات گوهرسنگ یا طرح جواهر مورد نظر (گونه، رنگ، وزن، تراش و بودجه)',
      'جست‌وجو در خزانه مرکزی GPA و شبکه مستقیم معادن کرمان، نیشابور و شرکای جهانی',
      'ارائه تصاویر ویدئویی ماکرو و پیش‌نمایش گزارش آزمایشگاهی پیش از تأیید نهایی',
      'آماده‌سازی در بسته‌بندی تشریفاتی و ارسال بیمه‌شده به آدرس شما',
    ],
    scopeAndConditions:
      'قابل ارائه برای کلکسیونرهای خصوصی، گالری‌های جواهر و سفارش‌های هدایای سازمانی.',
    faqs: [
      {
        q: 'آیا امکان تهیه جفت‌های هم‌رنگ و هم‌اندازه (Matched Pairs) وجود دارد؟',
        a: 'بله؛ واحد سورتینگ GPA نگین‌های جفت‌شده دقیق برای گوشواره و پارت‌های کالیبره برای سرویس جواهر را آماده می‌نماید.',
      },
    ],
  },
  {
    id: 'srv-education',
    name: 'آموزش تخصصی گوهرشناسی و مشاوره نمایشگاهی (Education)',
    latinCode: 'SERVICE 04 · GEMOLOGY EDUCATION',
    slug: 'gemology-education',
    channelType: 'wholesale',
    shortSummary:
      'برگزاری کارگاه‌های شناخت سنگ‌های قیمتی، تشخیص فیروزه اصیل نیشابور، خوانش گزارش‌های GIA / GRS و مشاوره حضور در نمایشگاه‌های بین‌المللی.',
    processSteps: [
      'ارزیابی سطح و نیاز آموزشی (علاقه‌مندان، فروشندگان گالری یا کلکسیونرها)',
      'کار عملی مستقیم با نمونه‌های واقعی راف، فست، کابوشن و ابزارهای گوهرشناسی',
      'آموزش تشخیص بهسازی‌های رایج و تحلیل ارزش‌گذاری بازار جهانی',
      'اعطای گواهی شرکت در دوره تخصصی گوهرشناسی GPA',
    ],
    scopeAndConditions:
      'به‌صورت دوره‌های خصوصی، سازمانی (ویژه تیم‌های فروش گالری‌ها) و جلسات مشاوره تخصصی.',
    faqs: [],
  },
];

/* ========================================================================== */
/* ۱۰. نمایشگاه‌ها، اخبار و مقالات آموزشی (Fairs, News & Education)           */
/* ========================================================================== */
export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'art-304-vs-316',
    title: 'حضور و گزارش اختصاصی نمایشگاه‌های بین‌المللی جواهر GemGenève و Vicenzaoro 2026',
    slug: 'gemgeneve-vicenzaoro-2026-showcase-report',
    category: 'نمایشگاه‌ها و اخبار',
    summary:
      'مروری بر تازه‌ترین روندهای بازار جهانی گوهرسنگ‌های طبیعی، استقبال کلکسیونرهای اروپایی از گارنت دمانتوئید کرمان و زمرد کلمبیا، و برنامه حضور GPA UNIVERSE در نمایشگاه‌های آتی.',
    readingTime: '۵ دقیقه مطالعه',
    authorUnit: 'تحریریه نمایشگاه‌ها و اخبار GPA UNIVERSE',
    publishedAt: '۱۴۰۴/۰۸/۱۶',
    image: STUDIO_IMAGES.realDemantoidFaceted,
    relatedProductIds: ['prod-gpa-faceted-gemstones', 'prod-gpa-fine-jewelry-collection'],
    relatedCategoryIds: ['cat-faceted-gemstones', 'cat-fine-jewelry'],
    contentSections: [
      {
        heading: '۱. کانون توجه کلکسیونرها در ژنو و ویچنزا',
        body: 'در نمایشگاه‌های بین‌المللی امسال، گوهرسنگ‌های سبز کمیاب بدون بهسازی — به‌ویژه گارنت دمانتوئید با بازی نور استثنایی و زمردهای کلمبیا — بالاترین رشد تقاضا را در میان گالری‌های اروپایی و آسیایی ثبت کردند.',
      },
      {
        heading: '۲. نقش شناسنامه‌های معتبر در معاملات بین‌المللی',
        body: 'خریداران حرفه‌ای بیش از هر زمان دیگری بر ارائه هم‌زمان گزارش‌های آزمایشگاهی معتبر (GIA، IGI، GRS، HRD و AGSI) و شفافیت منشأ معدن تأکید دارند.',
      },
    ],
  },
  {
    id: 'art-polymer-mfi-guide',
    title: 'راهنمای تخصصی شناخت و ارزش‌گذاری فیروزه اصیل نیشابور و تفاوت آن با نمونه‌های بهسازی‌شده',
    slug: 'nishapur-turquoise-authenticity-grading-guide',
    category: 'آموزش گوهرشناسی',
    summary:
      'بررسی شاخص‌های تعیین کیفیت فیروزه عجمی و شجری، تشخیص نمونه‌های تثبیت‌شده با رزین و اصول نگهداری صحیح از کابوشن‌های طبیعی و مروارید.',
    readingTime: '۶ دقیقه مطالعه',
    authorUnit: 'تحریریه تخصصی گوهرشناسی تجارتخانه گوهران پارس اروند',
    publishedAt: '۱۴۰۴/۰۸/۱۰',
    image: STUDIO_IMAGES.realTurquoisePendant,
    relatedProductIds: ['prod-gpa-cabochon-turquoise', 'prod-gpa-natural-pearls-accessories'],
    relatedCategoryIds: ['cat-cabochon-gemstones', 'cat-pearls-accessories'],
    contentSections: [
      {
        heading: '۱. طیف رنگی و ساختار بافت فیروزه نیشابور',
        body: 'فیروزه اصیل نیشابور به دلیل رنگ آبی آسمانی عمیق، سختی بالا و بافت فشرده در سطح جهانی شهرت دارد و با تراش کابوشن آینه‌ای جلوه‌ای بی‌نظیر در جواهرات فاخر ایجاد می‌کند.',
      },
      {
        heading: '۲. آزمون‌های غیرمخرب در آزمایشگاه‌های معتبر',
        body: 'با استفاده از طیف‌سنجی FTIR و بررسی میکروسکوپی در آزمایشگاه‌های معتبر، هرگونه تزریق پلیمر یا رنگ‌افزایی مصنوعی پیش از صدور شناسنامه به دقت شناسایی و در گزارش درج می‌گردد.',
      },
    ],
  },
  {
    id: 'art-b2b-supply-verification',
    title: 'تفاوت گزارش‌های بین‌المللی (GIA / IGI / GRS / HRD) و گزارش‌های داخلی (AGSI)',
    slug: 'gemological-reports-comparison-gia-igi-grs-gpa',
    category: 'گزارش‌های آزمایشگاهی',
    summary:
      'آشنایی با ساختار شناسنامه‌های معتبر گوهرشناسی، نحوه انتخاب آزمایشگاه مناسب برای سنگ‌های رنگی، مروارید و جواهرات و استعلام اصالت آنلاین.',
    readingTime: '۴ دقیقه مطالعه',
    authorUnit: 'بخش آموزش و استاندارد گوهرشناسی GPA',
    publishedAt: '۱۴۰۴/۰۸/۰۴',
    image: STUDIO_IMAGES.realIgiReports,
    relatedProductIds: ['prod-gpa-gemological-reports', 'prod-gpa-gem-rough-specimens'],
    relatedCategoryIds: ['cat-gemological-services', 'cat-rough-gemstones'],
    contentSections: [
      {
        heading: '۱. چه زمانی گزارش GIA، IGI، GRS یا HRD بهترین انتخاب است؟',
        body: 'برای صادرات سنگ‌های قیمتی کلکسیونی با ارزش بالا (مانند زمرد، یاقوت سرخ و دمانتوئید بالای ۲ قیراط)، دریافت گزارش‌های بین‌المللی GIA، GRS، IGI یا HRD اعتبار جهانی معامله را تضمین می‌کند.',
      },
      {
        heading: '۲. مزایای گزارش‌های داخلی AGSI',
        body: 'گزارش‌های تخصصی AGSI با سرعت بالا، دقت آزمایشگاهی کامل و کد QR استعلام آنلاین، گزینه‌ای ایده‌آل برای گالری‌های داخلی، سنگ‌های کابوشن و کلکسیون‌های جواهر است.',
      },
    ],
  },
];

/* ========================================================================== */
/* ۱۱. نقشه خاستگاه‌های گوهرسنگ، خزانه و آتلیه‌های GPA (Provenance Hubs)      */
/* ========================================================================== */
export const IRAN_PROVINCE_HUBS: IranProvinceHub[] = [
  {
    id: 'hub-tehran',
    name: 'خزانه مرکزی تجارتخانه گوهران پارس اروند',
    roleTitle: 'دفتر مرکزی، سالن بازدید اختصاصی و هماهنگی گزارش‌های معتبر گوهرشناسی',
    coveredCities: 'تهران و هماهنگی ارسال بیمه‌شده به سراسر کشور و خارج از ایران',
    activeServices: ['بازدید خصوصی کلکسیون‌ها', 'هماهنگی گزارش AGSI', 'هماهنگی گزارش‌های GIA / IGI / GRS / HRD'],
    leadTimeNote: 'تحویل حضوری فوری یا ارسال بیمه‌شده ۲۴ تا ۴۸ ساعته',
  },
  {
    id: 'hub-kerman',
    name: 'خاستگاه معادن دمانتوئید گارنت کرمان',
    roleTitle: 'تأمین مستقیم راف دمانتوئید و نمونه‌های کانی کلکسیونی',
    coveredCities: 'معادن دمانتوئید کرمان و مناطق کانی‌زایی جنوب‌شرق',
    activeServices: ['دست‌چین مستقیم راف تراش‌پذیر', 'تفکیک گرید کلکسیونی و موزه‌ای', 'ثبت شناسنامه منشأ معدن'],
    leadTimeNote: 'انتقال منظم پارت‌های دست‌چین به خزانه مرکزی تهران',
  },
  {
    id: 'hub-nishapur',
    name: 'قطب فیروزه نیشابور و زعفران قائنات (خراسان)',
    roleTitle: 'تأمین مستقیم فیروزه عجمی و شجری، کابوشن و کلکسیون زعفران سوپرنگین',
    coveredCities: 'نیشابور، مشهد و قائنات خراسان',
    activeServices: ['سورتینگ فیروزه طبیعی غیربهسازی‌شده', 'تراش کابوشن آینه‌ای', 'زعفران سوپرنگین با گواهی ISO 3632'],
    leadTimeNote: 'آماده‌سازی و ارسال بیمه‌شده طی ۲ تا ۴ روز کاری',
  },
  {
    id: 'hub-isfahan',
    name: 'آتلیه جواهرسازی و هنرهای اصیل اصفهان',
    roleTitle: 'ساخت جواهرات فاخر با طراحی سفارشی، هنر مینیاتور و هدایای تشریفاتی',
    coveredCities: 'اصفهان، کاشان و شیراز',
    activeServices: ['مخراج‌کاری و ساخت سفارشی جواهرات ۱۸ عیار', 'آثار مینیاتور و نگارگری استادکاران', 'ست‌های هدایای سازمانی'],
    leadTimeNote: 'تحویل آثار آماده طی ۳ روز و سفارش‌های Bespoke طی ۷ تا ۱۴ روز کاری',
  },
  {
    id: 'hub-gulf-global',
    name: 'خلیج فارس و پایتخت‌های جهانی گوهر و جواهر',
    roleTitle: 'مرواریدهای پرورشی خلیج فارس و شبکه حضور در ژنو، دبی، هنگ‌کنگ و بانکوک',
    coveredCities: 'خلیج فارس · ژنو · پاریس · دبی · هنگ‌کنگ · بانکوک',
    activeServices: ['تأمین مرواریدهای پرورشی خلیج فارس', 'حضور در نمایشگاه‌های بین‌المللی جواهر', 'ارسال هوایی بیمه‌شده CIP'],
    leadTimeNote: 'تحویل بین‌المللی بیمه‌شده طی ۳ تا ۵ روز کاری',
  },
];

/* ========================================================================== */
/* ۱۲. درخواست‌های نمونه پنل مدیریت (CMS Initial Data — 100% گوهرسنگ)         */
/* ========================================================================== */
export const INITIAL_INQUIRIES_DATA: InquirySubmissionRecord[] = [
  {
    id: 'inq-1001',
    inquiryCode: 'GPA-INQ-1404-891',
    inquiryType: 'supply_quote',
    companyName: 'گالری جواهرات زرین‌تاج',
    contactName: 'آرش رحیمی',
    jobTitle: 'مدیر خرید و طراحی جواهر',
    phone: '09123456789',
    email: 'atelier@zarintajgallery.com',
    province: 'تهران',
    city: 'تهران',
    message:
      'لطفاً موجودی و شناسنامه دمانتوئید گارنت کرمان بالای ۲ قیراط (تراش بیضی) و جفت فیروزه عجمی نیشابور جهت ساخت سرویس جواهر را ارسال فرمایید.',
    items: [
      {
        productId: 'prod-gpa-faceted-gemstones',
        productName: 'گوهرسنگ‌های تراش فست شناسنامه‌دار (گارنت دمانتوئید، الماس، زمرد، روبی و کلکسیون ۳۱ گوهری)',
        productCode: 'GPA-GEM-001',
        requestedQuantity: '۳',
        unit: 'نگین شناسنامه‌دار',
        requestedSupplyChannel: 'direct',
        itemNote: 'دمانتوئید گارنت سبز روشن ۲ تا ۳ قیراط با گزارش GIA یا GRS',
      },
      {
        productId: 'prod-gpa-cabochon-turquoise',
        productName: 'سنگ‌های کابوشن ممتاز (فیروزه عجمی نیشابور، اوپال، عقیق، لاجورد و کلکسیون ۱۶ گوهری)',
        productCode: 'GPA-CAB-002',
        requestedQuantity: '۲',
        unit: 'جفت کالیبره',
        requestedSupplyChannel: 'direct',
        itemNote: 'فیروزه عجمی آبی آسمانی یکدست برای گوشواره',
      },
    ],
    status: 'in_progress',
    assignedUnit: 'میز تخصصی گوهرسنگ‌ها و خزانه',
    createdAt: '۱۴۰۴/۰۸/۱۸ - ۱۰:۲۵',
  },
  {
    id: 'inq-1002',
    inquiryCode: 'GPA-INQ-1404-894',
    inquiryType: 'technical',
    companyName: 'کلکسیون خصوصی مهرگان',
    contactName: 'سارا کاظمی',
    jobTitle: 'کلکسیونر و مشاور هنری',
    phone: '09129876543',
    email: 'curator@mehregancollection.com',
    province: 'اصفهان',
    city: 'اصفهان',
    message:
      'درخواست صدور شناسنامه بین‌المللی GRS برای یک قطعه زمرد کلمبیا و بررسی اصالت رشته مرواریدهای پرورشی خلیج فارس.',
    items: [
      {
        productId: 'prod-gpa-gemological-reports',
        productName: 'خدمات گوهرشناسی و گزارش‌های آزمایشگاه‌های معتبر (GIA / IGI / GRS / HRD / AGSI)',
        productCode: 'GPA-LAB-006',
        requestedQuantity: '۲',
        unit: 'گزارش گوهرشناسی',
        requestedSupplyChannel: 'direct',
        itemNote: 'تعیین منشأ جغرافیایی و وضعیت بهسازی',
      },
    ],
    status: 'reviewing',
    assignedUnit: 'میز هماهنگی گزارش‌های گوهرشناسی',
    createdAt: '۱۴۰۴/۰۸/۱۹ - ۱۴:۱۰',
  },
];
