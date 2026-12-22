import type {
  CategoryItem,
  ProductItem,
  SupplyOfferItem,
  ProductDocumentItem,
} from '../data/tradeHouseData';
import { resolveAssetUrl, BUNDLED_STUDIO_ASSETS } from '../config/siteConfig';

/**
 * ساختار استاندارد فیلدهای اختصاصی گوهرشناسی در افزونه ACF (Advanced Custom Fields)
 */
export interface AcfGemologyFields {
  gpa_product_code?: string;
  gpa_carat_weight?: string;
  gpa_cut_shape?: 'emerald' | 'brilliant' | 'oval' | 'pear' | 'cushion' | 'cabochon' | 'rough' | string;
  gpa_clarity_grade?: 'Loupe-Clean' | 'VVS1' | 'VVS2' | 'VS1' | 'AA+' | string;
  gpa_color_tone?: string;
  gpa_mine_origin?: string;
  gpa_treatment_status?: 'unheated' | 'minor_oil' | 'heated' | 'organic' | string;
  gpa_lab_authority?: 'GIA' | 'IGI' | 'GRS' | 'SSEF' | 'IR-LAB' | 'ISO-LAB' | string;
  gpa_report_number?: string;
  gpa_supply_channel?: 'direct' | 'partner_supplier' | 'hybrid';
  gpa_minimum_order?: string;
}

/**
 * ساختار محصول در WooCommerce Store API (/wp-json/wc/store/v1/products) و WooCommerce REST v3
 */
export interface WooCommerceRestProduct {
  id: number;
  name: string;
  slug: string;
  sku?: string;
  permalink?: string;
  short_description?: string;
  description?: string;
  on_sale?: boolean;
  featured?: boolean;
  is_in_stock?: boolean;
  stock_status?: 'instock' | 'outofstock' | 'onbackorder';
  prices?: {
    price?: string;
    regular_price?: string;
    currency_code?: string;
    currency_symbol?: string;
  };
  price_html?: string;
  images?: Array<{
    id: number;
    src: string;
    alt?: string;
    name?: string;
  }>;
  categories?: Array<{
    id: number;
    name: string;
    slug: string;
  }>;
  attributes?: Array<{
    id?: number;
    name: string;
    taxonomy?: string;
    terms?: Array<{ id: number; name: string; slug: string }>;
    options?: string[];
  }>;
  acf?: AcfGemologyFields;
  meta_data?: Array<{ key: string; value: unknown }>;
}

function cleanHtml(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * استخراج فیلدهای ACF چه از آبجکت مستقیم `acf` و چه از آرایه `meta_data` ووکامرس
 */
export function extractAcfGemologyFields(
  acfObj?: Record<string, unknown>,
  metaData?: Array<{ key: string; value: unknown }>
): AcfGemologyFields {
  const merged: Record<string, unknown> = { ...(acfObj || {}) };
  if (Array.isArray(metaData)) {
    metaData.forEach((entry) => {
      if (entry && typeof entry.key === 'string' && entry.key.startsWith('gpa_')) {
        merged[entry.key] = entry.value;
      }
    });
  }

  return {
    gpa_product_code: typeof merged.gpa_product_code === 'string' ? merged.gpa_product_code : undefined,
    gpa_carat_weight: typeof merged.gpa_carat_weight === 'string' ? merged.gpa_carat_weight : undefined,
    gpa_cut_shape: typeof merged.gpa_cut_shape === 'string' ? merged.gpa_cut_shape : undefined,
    gpa_clarity_grade: typeof merged.gpa_clarity_grade === 'string' ? merged.gpa_clarity_grade : undefined,
    gpa_color_tone: typeof merged.gpa_color_tone === 'string' ? merged.gpa_color_tone : undefined,
    gpa_mine_origin: typeof merged.gpa_mine_origin === 'string' ? merged.gpa_mine_origin : undefined,
    gpa_treatment_status:
      typeof merged.gpa_treatment_status === 'string' ? merged.gpa_treatment_status : undefined,
    gpa_lab_authority: typeof merged.gpa_lab_authority === 'string' ? merged.gpa_lab_authority : undefined,
    gpa_report_number: typeof merged.gpa_report_number === 'string' ? merged.gpa_report_number : undefined,
    gpa_supply_channel:
      merged.gpa_supply_channel === 'direct' ||
      merged.gpa_supply_channel === 'partner_supplier' ||
      merged.gpa_supply_channel === 'hybrid'
        ? merged.gpa_supply_channel
        : undefined,
    gpa_minimum_order: typeof merged.gpa_minimum_order === 'string' ? merged.gpa_minimum_order : undefined,
  };
}

/**
 * تبدیل محصول ووکامرس (WooCommerce Store API / REST v3) + فیلدهای ACF گوهرشناسی
 * به موجودیت‌های استاندارد ProductItem، SupplyOfferItem و ProductDocumentItem
 */
export function mapWooCommerceProductToGpaEntities(
  wcProd: WooCommerceRestProduct,
  index: number,
  categories: CategoryItem[]
): {
  product: ProductItem;
  offer: SupplyOfferItem;
  document?: ProductDocumentItem;
} {
  const acf = extractAcfGemologyFields(
    wcProd.acf as Record<string, unknown> | undefined,
    wcProd.meta_data
  );

  const prodId = `wc-prod-${wcProd.id}`;
  const title = cleanHtml(wcProd.name) || `گوهرسنگ و کلکسیون ${index + 1}`;
  const shortDesc = cleanHtml(wcProd.short_description) || title;
  const fullDesc = cleanHtml(wcProd.description) || shortDesc;

  const firstCatSlug = wcProd.categories?.[0]?.slug;
  const matchedCat =
    categories.find((c) => c.slug === firstCatSlug || c.id === `cat-${firstCatSlug}`) ||
    categories[0];

  const primaryImage = resolveAssetUrl(
    wcProd.images?.[0]?.src || BUNDLED_STUDIO_ASSETS.realDemantoidFaceted
  );

  const attributesMap: Record<string, string> = {
    'attr-grade-std': acf.gpa_clarity_grade || 'VVS / Certified Grade',
    'attr-origin': acf.gpa_mine_origin || 'کرمان / نیشابور / بین‌المللی',
  };

  if (acf.gpa_carat_weight) attributesMap['attr-carat'] = acf.gpa_carat_weight;
  if (acf.gpa_cut_shape) attributesMap['attr-cut'] = acf.gpa_cut_shape;
  if (acf.gpa_color_tone) attributesMap['attr-color'] = acf.gpa_color_tone;
  if (acf.gpa_treatment_status) attributesMap['attr-treatment'] = acf.gpa_treatment_status;
  if (acf.gpa_lab_authority) attributesMap['attr-lab'] = acf.gpa_lab_authority;
  if (acf.gpa_report_number) attributesMap['attr-report-no'] = acf.gpa_report_number;

  // افزودن ویژگی‌های عمومی ووکامرس (Product Attributes)
  if (Array.isArray(wcProd.attributes)) {
    wcProd.attributes.forEach((attr, i) => {
      const val =
        attr.terms?.map((t) => t.name).join('، ') ||
        attr.options?.join('، ') ||
        '';
      if (val) {
        attributesMap[`attr-wc-${i}`] = `${attr.name}: ${val}`;
      }
    });
  }

  const keyFeatures: string[] = [];
  if (acf.gpa_carat_weight) keyFeatures.push(`وزن قیراط / مقدار: ${acf.gpa_carat_weight}`);
  if (acf.gpa_cut_shape) keyFeatures.push(`نوع تراش: ${acf.gpa_cut_shape}`);
  if (acf.gpa_clarity_grade) keyFeatures.push(`درجه پاکی و شفافیت: ${acf.gpa_clarity_grade}`);
  if (acf.gpa_lab_authority) {
    keyFeatures.push(
      `گواهی آزمایشگاهی: ${acf.gpa_lab_authority}${
        acf.gpa_report_number ? ` (#${acf.gpa_report_number})` : ''
      }`
    );
  }
  if (keyFeatures.length === 0) {
    keyFeatures.push('دارای شناسنامه اصالت گوهرشناسی و تضمین کیفیت گوهران پارس اروند');
  }

  const product: ProductItem = {
    id: prodId,
    name: title,
    slug: wcProd.slug || `wc-item-${wcProd.id}`,
    productCode:
      wcProd.sku || acf.gpa_product_code || `GPA-WC-${100 + wcProd.id}`,
    primaryCategoryId: matchedCat?.id || 'cat-gems-jewelry',
    secondaryCategoryIds: [],
    brandId: 'brand-posco-tisco-alloy',
    industryIds: ['ind-oil-gas'],
    shortDescription: shortDesc,
    description: fullDesc,
    keyFeatures,
    applications: ['کلکسیون گوهرسنگ و جواهرات فاخر', 'تأمین مستقیم و صادرات شناسنامه‌دار'],
    originInfo: acf.gpa_mine_origin || 'تأمین از معادن منتخب ایران و جهان با گواهی اصالت',
    packagingSummary: 'پلمب امنیتی خزانه گوهران پارس به همراه شناسنامه آزمایشگاهی',
    status: 'published',
    isFeatured: Boolean(wcProd.featured || index < 8),
    updatedAt: '۱۴۰۴/۰۸/۱۵',
    media:
      wcProd.images && wcProd.images.length > 0
        ? wcProd.images.map((img, i) => ({
            id: `wc-media-${wcProd.id}-${i}`,
            url: resolveAssetUrl(img.src),
            altText: img.alt || title,
            caption: `${title} — کاتالوگ ووکامرس گوهران پارس اروند`,
            usageType: (i === 0 ? 'packshot' : 'detail') as 'packshot' | 'detail',
          }))
        : [
            {
              id: `wc-media-${wcProd.id}-0`,
              url: primaryImage,
              altText: title,
              caption: title,
              usageType: 'packshot' as const,
            },
          ],
    attributes: attributesMap,
    synonyms: [title, wcProd.slug, wcProd.sku || ''].filter(Boolean),
  };

  const inStock =
    wcProd.is_in_stock !== undefined
      ? wcProd.is_in_stock
      : wcProd.stock_status !== 'outofstock';

  const priceFormatted = wcProd.prices?.price
    ? `${Number(wcProd.prices.price).toLocaleString()} ${wcProd.prices.currency_symbol || 'تومان'}`
    : cleanHtml(wcProd.price_html);

  const normalizedChannel: 'direct' | 'partner' =
    acf.gpa_supply_channel === 'partner_supplier' ? 'partner' : 'direct';

  const offer: SupplyOfferItem = {
    id: `offer-wc-${wcProd.id}`,
    productId: prodId,
    supplierId: 'sup-gpa-direct',
    supplyChannel: normalizedChannel,
    supplyChannelLabel:
      normalizedChannel === 'direct' ? 'تأمین مستقیم مجموعه' : 'تأمین از شبکه همکاران',
    availabilityStatus: inStock ? 'available' : 'on_request',
    minimumQuantity: acf.gpa_minimum_order || '۱',
    quantityUnit: acf.gpa_carat_weight ? 'قیراط / قطعه' : 'عدد / بسته',
    packaging: 'جعبه امنیتی پلمب‌شده به همراه شناسنامه آزمایشگاهی',
    deliveryRegions: 'سراسر ایران و صادرات بین‌المللی CIP',
    estimatedLeadTime: inStock ? 'تحویل فوری از خزانه' : 'تأمین سفارشی ۷ تا ۱۲ روز',
    publicNote: priceFormatted
      ? `قیمت ثبت‌شده در ووکامرس: ${priceFormatted}`
      : 'امکان ثبت استعلام مستقیم یا سفارش ووکامرس',
    lastVerifiedAt: '۱۴۰۴/۰۸/۱۵',
    isPublic: true,
  };

  const document: ProductDocumentItem | undefined =
    acf.gpa_lab_authority || acf.gpa_report_number
      ? {
          id: `doc-wc-${wcProd.id}`,
          productId: prodId,
          documentType: 'گزارش گوهرشناسی (GIA/GRS/GPA)',
          title: `گزارش اصالت گوهرشناسی ${acf.gpa_lab_authority || 'GPA'}${
            acf.gpa_report_number ? ` — #${acf.gpa_report_number}` : ''
          }`,
          format: 'PDF',
          fileSize: '1.4 MB',
          version: '2026',
          publishedAt: '۱۴۰۴/۰۸/۱۵',
        }
      : undefined;

  return { product, offer, document };
}

/**
 * افزودن مستقیم محصول به سبد خرید ووکامرس از طریق اندپوینت اختصاصی قالب وردپرس (/wp-json/tsi/v1/wc-cart)
 */
export async function addToWooCommerceCartBridge(
  wpRestBase: string,
  productId: number | string,
  quantity = 1
): Promise<{ ok: boolean; cartUrl?: string; checkout?: string }> {
  const numericId = Number(String(productId).replace(/\D/g, ''));
  if (!numericId) return { ok: false };

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (typeof window !== 'undefined' && window.__WP_NONCE__) {
      headers['X-WP-Nonce'] = window.__WP_NONCE__;
    }
    const res = await fetch(`${wpRestBase.replace(/\/$/, '')}/tsi/v1/wc-cart`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ productId: numericId, quantity }),
    });
    if (!res.ok) return { ok: false };
    return (await res.json()) as { ok: boolean; cartUrl?: string; checkout?: string };
  } catch {
    return { ok: false };
  }
}

/**
 * ساختار JSON آماده ایمپورت در افزونه ACF برای دانلود مستقیم از پنل مدیریت سایت
 */
export const ACF_GEMOLOGY_FIELD_GROUP_JSON = [
  {
    key: 'group_gpa_gemology_specs',
    title: 'مشخصات تخصصی گوهرشناسی و بازرگانی (GPA Gemology & B2B Specs)',
    fields: [
      {
        key: 'field_gpa_product_code',
        label: 'کد شناسنامه / کاتالوگ (Product Code)',
        name: 'gpa_product_code',
        type: 'text',
        default_value: 'GPA-GEM-101',
      },
      {
        key: 'field_gpa_carat_weight',
        label: 'وزن قیراط / واحد وزنی (Carat / Weight)',
        name: 'gpa_carat_weight',
        type: 'text',
      },
      {
        key: 'field_gpa_cut_shape',
        label: 'نوع تراش و شکل گوهر (Cut & Shape)',
        name: 'gpa_cut_shape',
        type: 'select',
        choices: {
          emerald: 'تراش زمردی (Emerald Cut)',
          brilliant: 'تراش برلیان / گرد (Round Brilliant)',
          oval: 'تراش بیضی (Oval Faceted)',
          pear: 'تراش اشکی (Pear Drop)',
          cushion: 'تراش کوسن (Cushion Cut)',
          cabochon: 'تراش دامله / کابوشن (Cabochon)',
          rough: 'راف طبیعی و بلور معدنی (Natural Rough)',
        },
      },
      {
        key: 'field_gpa_clarity_grade',
        label: 'درجه پاکی و شفافیت (Clarity Grade)',
        name: 'gpa_clarity_grade',
        type: 'select',
        choices: {
          'Loupe-Clean': 'پاک زیر ذره‌بین ۱۰ برابر (Loupe Clean)',
          VVS1: 'VVS1 — شفافیت کلکسیونی ممتاز',
          VVS2: 'VVS2 — شفافیت بسیار بالا',
          VS1: 'VS1 — پاک با چشم غیرمسلح (Eye-Clean)',
          'AA+': 'گرید صادراتی سوپرنگین / ممتاز (AA+)',
        },
      },
      {
        key: 'field_gpa_color_tone',
        label: 'طیف رنگ گوهر (Color Grade)',
        name: 'gpa_color_tone',
        type: 'text',
      },
      {
        key: 'field_gpa_mine_origin',
        label: 'منشأ معدن / منطقه استخراج (Mine Origin)',
        name: 'gpa_mine_origin',
        type: 'text',
      },
      {
        key: 'field_gpa_treatment_status',
        label: 'وضعیت بهسازی (Treatment Status)',
        name: 'gpa_treatment_status',
        type: 'select',
        choices: {
          unheated: 'کاملاً طبیعی و بدون بهسازی (No Heat / Untreated)',
          minor_oil: 'بهسازی جزئی استاندارد (Minor Cedarwood Oil)',
          heated: 'حرارت‌دیده استاندارد (Standard Heat)',
          organic: 'خالص و ارگانیک با گواهی آزمایشگاهی',
        },
      },
      {
        key: 'field_gpa_lab_authority',
        label: 'مرجع صادرکننده گواهی گوهرشناسی (Lab Authority)',
        name: 'gpa_lab_authority',
        type: 'select',
        choices: {
          GIA: 'GIA — Gemological Institute of America',
          IGI: 'IGI — International Gemological Institute',
          GRS: 'GRS — GemResearch Swisslab',
          SSEF: 'SSEF — Swiss Gemmological Institute',
          'IR-LAB': 'آزمایشگاه معتبر گوهرشناسی ایران (Iranian Gem Lab)',
          'ISO-LAB': 'گواهی استاندارد و آنالیز بین‌المللی (ISO / COA)',
        },
      },
      {
        key: 'field_gpa_report_number',
        label: 'شماره گزارش آزمایشگاهی (Certificate Number)',
        name: 'gpa_report_number',
        type: 'text',
      },
      {
        key: 'field_gpa_supply_channel',
        label: 'مسیر اصلی تأمین (Primary Supply Channel)',
        name: 'gpa_supply_channel',
        type: 'select',
        choices: {
          direct: 'عرضه مستقیم از خزانه گوهران پارس (Direct Vault Supply)',
          partner_supplier: 'تأمین از شبکه معادن و همکاران منتخب (Verified Partner)',
          hybrid: 'تأمین ترکیبی مستقیم و سفارشی (Hybrid Supply)',
        },
      },
      {
        key: 'field_gpa_minimum_order',
        label: 'حداقل مقدار سفارش (Minimum Order Quantity)',
        name: 'gpa_minimum_order',
        type: 'text',
      },
    ],
    location: [
      [{ param: 'post_type', operator: '==', value: 'product' }],
      [{ param: 'post_type', operator: '==', value: 'tsi_product' }],
    ],
    show_in_rest: true,
  },
];
