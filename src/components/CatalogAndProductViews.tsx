import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  CategoryItem,
  AttributeDefinition,
  BrandItem,
  SupplierItem,
  SupplyOfferItem,
  ProductDocumentItem,
  ProductItem,
  IndustryItem,
  AVAILABILITY_LABELS,
  STUDIO_IMAGES,
  normalizePersianSearch,
} from '../data/tradeHouseData';
import { TradeHouseRoute } from './TradeHouseHeader';
import { ResilientImage } from './ResilientImage';
import {
  VaultEmptyState,
  VaultCatalogLoadingPlaceholder,
} from './VaultEmptyState';
import {
  CatalogLayoutMode,
  CatalogLayoutToggle,
  getCatalogGridClasses,
  useCatalogLayoutMode,
} from './CatalogLayoutToggle';
import { useTrendingSearches } from '../hooks/useTrendingSearches';
import {
  tr,
  getDocumentLang,
  isDocumentLtr,
  EN_AVAILABILITY_LABELS,
  FR_AVAILABILITY_LABELS,
} from '../utils/i18nCatalog';
import {
  Search,
  ClipboardList,
  Check,
  Scale,
  FileDown,
  Copy,
  ArrowLeft,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';

const PERSIAN_DIGITS = ['۰۱', '۰۲', '۰۳', '۰۴', '۰۵', '۰۶', '۰۷', '۰۸', '۰۹'];
const EN_DIGITS = ['01', '02', '03', '04', '05', '06', '07', '08', '09'];

/* ========================================================================== */
/* ۱. تخته نمونه کالا — Editorial Specimen Card (مستقل برای Code-Splitting)     */
/* ========================================================================== */
export { EditorialSpecimenCard } from './EditorialSpecimenCard';
export type { EditorialSpecimenCardProps } from './EditorialSpecimenCard';

/* ========================================================================== */
/* ۲. کارت منظم کاتالوگ — StandardProductCard (بدون بج‌های شلوغ)              */
/* ========================================================================== */
interface ProductCardProps {
  product: ProductItem;
  categories: CategoryItem[];
  brands: BrandItem[];
  supplyOffers: SupplyOfferItem[];
  layoutMode?: CatalogLayoutMode;
  isInInquiryList: boolean;
  isInCompareList: boolean;
  onNavigate: (route: TradeHouseRoute) => void;
  onToggleInquiryItem: (product: ProductItem) => void;
  onToggleCompareItem: (productId: string) => void;
}

export const StandardProductCard: React.FC<ProductCardProps> = ({
  product,
  categories,
  brands,
  supplyOffers,
  layoutMode = 'standard',
  isInInquiryList,
  isInCompareList,
  onNavigate,
  onToggleInquiryItem,
  onToggleCompareItem,
}) => {
  const primaryCategory = categories.find((c) => c.id === product.primaryCategoryId);
  const brand = brands.find((b) => b.id === product.brandId);
  const productOffers = supplyOffers.filter((o) => o.productId === product.id && o.isPublic);
  const primaryOffer = productOffers[0];

  const docLang = getDocumentLang();
  const isLtr = isDocumentLtr();
  const availKey = primaryOffer ? primaryOffer.availabilityStatus : 'unknown';
  const availabilityLabel =
    docLang === 'en'
      ? EN_AVAILABILITY_LABELS[availKey]
      : docLang === 'fr'
        ? FR_AVAILABILITY_LABELS[availKey]
        : AVAILABILITY_LABELS[availKey].label;

  // حالت فهرست باز (Expanded List): چیدمان افقی تحریریه با جزئیات بیشتر و فضای سفید گسترده
  if (layoutMode === 'list') {
    return (
      <article className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0]/90 hover:border-[#CFA368]/60 overflow-hidden group transition-all duration-300 hover:shadow-[0_18px_40px_-22px_rgba(14,23,36,0.16)] p-3.5 sm:p-4 flex flex-col sm:flex-row gap-5 items-stretch">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
          className="sm:w-64 lg:w-72 shrink-0 text-start cursor-pointer"
        >
          <div className="aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-[196px] w-full rounded-xl bg-[#F5F2EB] overflow-hidden">
            <ResilientImage
              src={product.media[0]?.url || ''}
              alt={product.media[0]?.altText || product.name}
              className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-out"
            />
          </div>
        </button>

        <div className="flex-1 min-w-0 flex flex-col justify-between py-1 px-1 sm:px-2">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] mb-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-semibold text-[#B08246] truncate">
                  {primaryCategory?.name || tr('گروه کالا', 'Category', 'Catégorie')}
                </span>
                <span aria-hidden="true" className="text-[#C89D62]/60">
                  ·
                </span>
                <span className="text-[#616B7A] truncate">{availabilityLabel}</span>
              </div>
              <span className="font-mono-index text-[#9A8B74] shrink-0">
                {product.productCode}
              </span>
            </div>

            <h3
              onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
              className="font-heading-doran text-base sm:text-lg font-bold text-[#0E1724] group-hover:text-[#B08246] transition-colors leading-snug mb-2 cursor-pointer"
            >
              {product.name}
            </h3>

            <span
              aria-hidden="true"
              className="block h-[1.5px] w-8 bg-[#C89D62]/70 group-hover:w-14 transition-all duration-300 mb-3"
            />

            <p className="text-xs sm:text-sm text-[#5A626E] leading-relaxed line-clamp-2 mb-4">
              {product.shortDescription}
            </p>

            {/* جدول مشخصات افقی باز */}
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-2.5 text-xs mb-4">
              <div>
                <dt className="text-[11px] text-[#7C8594] mb-0.5">
                  {tr('برند', 'Brand', 'Maison')}
                </dt>
                <dd className="font-semibold text-[#0E1724] truncate">
                  {brand ? (
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'brands', slug: brand.slug })}
                      className="hover:text-[#B08246] transition-colors cursor-pointer"
                    >
                      {brand.name}
                    </button>
                  ) : (
                    tr('اعلام‌نشده', 'N/A', 'N/C')
                  )}
                </dd>
              </div>

              <div>
                <dt className="text-[11px] text-[#7C8594] mb-0.5">
                  {tr('خاستگاه', 'Origin', 'Origine')}
                </dt>
                <dd className="font-medium text-[#0E1724] truncate">{product.originInfo}</dd>
              </div>

              {product.attributes['attr-grade'] && (
                <div>
                  <dt className="text-[11px] text-[#7C8594] mb-0.5">
                    {tr('استاندارد / گرید', 'Standard / Grade', 'Norme / Grade')}
                  </dt>
                  <dd className="font-mono-index font-semibold text-[#0E1724] dir-ltr truncate">
                    {product.attributes['attr-grade']}
                  </dd>
                </div>
              )}

              {primaryOffer && (
                <div>
                  <dt className="text-[11px] text-[#7C8594] mb-0.5">
                    {tr('حداقل سفارش', 'Min. Order', 'Commande min.')}
                  </dt>
                  <dd className="font-medium text-[#0E1724] tabular-nums truncate">
                    {primaryOffer.minimumQuantity} {primaryOffer.quantityUnit}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
              className="text-xs sm:text-sm font-bold text-[#0E1724] hover:text-[#B08246] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>
                {tr(
                  'مشاهده پرونده کامل فنی',
                  'Inspect Full Specifications',
                  'Consulter la fiche technique'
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
                  isInCompareList
                    ? 'bg-[#08111C] text-[#DDB47B]'
                    : 'bg-[#F6F4EF] text-[#5A626E] hover:bg-[#EFEAE0] hover:text-[#0E1724]'
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
                <span>
                  {isInCompareList
                    ? tr('در مقایسه', 'Comparing', 'En comparaison')
                    : tr('مقایسه', 'Compare', 'Comparer')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onToggleInquiryItem(product)}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  isInInquiryList ? 'bg-[#08111C] text-[#DDB47B]' : 'btn-gold-gradient'
                }`}
              >
                {isInInquiryList
                  ? tr('در فهرست استعلام', 'In Shortlist', 'Dans la demande')
                  : tr('+ افزودن به استعلام', '+ Add to Inquiry', '+ Demander')}
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // حالت شبکه فشرده (Compact Grid): نمایش متراکم‌تر با تاکید بر تصویر و اسکن سریع
  if (layoutMode === 'compact') {
    return (
      <article className="bg-[#FFFFFF] rounded-xl border border-[#E9E6E0]/90 hover:border-[#CFA368]/60 overflow-hidden flex flex-col justify-between h-full group transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(14,23,36,0.15)]">
        <div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
            className="block w-full p-2 pb-0 text-start cursor-pointer"
          >
            <div className="aspect-[4/3] w-full rounded-lg bg-[#F5F2EB] overflow-hidden">
              <ResilientImage
                src={product.media[0]?.url || ''}
                alt={product.media[0]?.altText || product.name}
                className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-out"
              />
            </div>
          </button>

          <div className="px-3.5 pt-3 pb-2.5">
            <div className="flex items-center justify-between gap-2 text-[10px] mb-1.5">
              <span className="font-semibold text-[#B08246] truncate">
                {primaryCategory?.name || tr('گروه کالا', 'Category', 'Catégorie')}
              </span>
              <span className="font-mono-index text-[#9A8B74] shrink-0">
                {product.productCode}
              </span>
            </div>

            <h3
              onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
              className="font-heading-doran text-xs sm:text-[13px] font-bold text-[#0E1724] group-hover:text-[#B08246] transition-colors leading-snug line-clamp-2 mb-2 cursor-pointer"
            >
              {product.name}
            </h3>

            <p className="text-[11px] text-[#7C8594] truncate">
              {product.attributes['attr-grade'] || product.originInfo}
            </p>
          </div>
        </div>

        <div className="px-3.5 pt-1 pb-3 flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
            className="text-[11px] font-bold text-[#0E1724] hover:text-[#B08246] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{tr('جزئیات', 'Details', 'Détails')}</span>
            <ArrowLeft
              className={`w-3 h-3 text-[#B08246] ${isLtr ? 'rotate-180' : ''}`}
            />
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleCompareItem(product.id)}
              title={
                isInCompareList
                  ? tr('در جدول مقایسه', 'In Compare', 'En comparaison')
                  : tr('مقایسه', 'Compare', 'Comparer')
              }
              aria-label={tr('مقایسه این اثر', 'Compare item', 'Comparer cette pièce')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                isInCompareList
                  ? 'bg-[#08111C] text-[#DDB47B]'
                  : 'bg-[#F6F4EF] text-[#5A626E] hover:bg-[#EFEAE0]'
              }`}
            >
              <Scale className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onToggleInquiryItem(product)}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer whitespace-nowrap ${
                isInInquiryList ? 'bg-[#08111C] text-[#DDB47B]' : 'btn-gold-gradient'
              }`}
            >
              {isInInquiryList
                ? tr('ثبت‌شده', 'Added', 'Ajouté')
                : tr('+ استعلام', '+ Inquire', '+ Devis')}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0]/90 hover:border-[#CFA368]/60 overflow-hidden flex flex-col justify-between h-full group transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_rgba(14,23,36,0.16)]">
      <div>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
          className="block w-full p-3 pb-0 text-start cursor-pointer"
        >
          <div className="aspect-[4/3] w-full rounded-xl bg-[#F5F2EB] overflow-hidden">
            <ResilientImage
              src={product.media[0]?.url || ''}
              alt={product.media[0]?.altText || product.name}
              className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-out"
            />
          </div>
        </button>

        <div className="px-5 pt-5 pb-4">
          <div className="flex items-center justify-between gap-3 text-[11px] mb-2.5">
            <span className="font-semibold text-[#B08246] truncate">
              {primaryCategory?.name || tr('گروه کالا', 'Category', 'Catégorie')}
            </span>
            <span className="font-mono-index text-[#9A8B74] shrink-0">
              {product.productCode}
            </span>
          </div>

          <h3
            onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
            className="font-heading-doran text-base font-bold text-[#0E1724] group-hover:text-[#B08246] transition-colors leading-snug line-clamp-2 mb-3 cursor-pointer"
          >
            {product.name}
          </h3>

          <span
            aria-hidden="true"
            className="block h-[1.5px] w-7 bg-[#C89D62]/70 group-hover:w-12 transition-all duration-300 mb-4"
          />

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#7C8594]">{tr('برند', 'Brand', 'Maison')}</span>
              {brand ? (
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'brands', slug: brand.slug })}
                  className="font-semibold text-[#0E1724] hover:text-[#B08246] transition-colors cursor-pointer truncate"
                >
                  {brand.name}
                </button>
              ) : (
                <span className="text-[#5A626E]">{tr('اعلام‌نشده', 'N/A', 'N/C')}</span>
              )}
            </div>

            {product.attributes['attr-grade'] ? (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#7C8594]">
                  {tr('استاندارد / گرید', 'Standard / Grade', 'Norme / Grade')}
                </span>
                <span className="font-mono-index text-[#0E1724] font-semibold dir-ltr truncate">
                  {product.attributes['attr-grade']}
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#7C8594]">{tr('وضعیت', 'Status', 'Disponibilité')}</span>
                <span className="text-[#0E1724] font-medium truncate">{availabilityLabel}</span>
              </div>
            )}

            {primaryOffer && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#7C8594]">
                  {tr('حداقل سفارش', 'Min. Order', 'Commande min.')}
                </span>
                <span className="text-[#0E1724] font-medium tabular-nums truncate">
                  {primaryOffer.minimumQuantity} {primaryOffer.quantityUnit}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="px-5 pt-2 pb-5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
          className="text-xs font-bold text-[#0E1724] hover:text-[#B08246] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>{tr('مشخصات فنی', 'Specifications', 'Spécifications')}</span>
          <ArrowLeft className={`w-3.5 h-3.5 text-[#B08246] ${isLtr ? 'rotate-180' : ''}`} />
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleCompareItem(product.id)}
            title={
              isInCompareList
                ? tr('در جدول مقایسه', 'In Compare', 'En comparaison')
                : tr('مقایسه', 'Compare', 'Comparer')
            }
            aria-label={tr('مقایسه این اثر', 'Compare item', 'Comparer cette pièce')}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isInCompareList
                ? 'bg-[#08111C] text-[#DDB47B]'
                : 'bg-[#F6F4EF] text-[#5A626E] hover:bg-[#EFEAE0] hover:text-[#0E1724]'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onToggleInquiryItem(product)}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              isInInquiryList ? 'bg-[#08111C] text-[#DDB47B]' : 'btn-gold-gradient'
            }`}
          >
            {isInInquiryList
              ? tr('در فهرست استعلام', 'In Shortlist', 'Dans la demande')
              : tr('+ استعلام', '+ Inquire', '+ Devis')}
          </button>
        </div>
      </div>
    </article>
  );
};

/* ========================================================================== */
/* ۳. دیاگرام بصری مسیر عرضه — بدون باکس در باکس، با خطوط عمودی و اعداد فارسی  */
/* ========================================================================== */
interface SupplyPathDiagramProps {
  offer: SupplyOfferItem;
  supplier?: SupplierItem;
  brand?: BrandItem;
  onNavigate?: (route: TradeHouseRoute) => void;
}

export const SupplyPathDiagram: React.FC<SupplyPathDiagramProps> = ({
  offer,
  supplier,
  brand,
  onNavigate,
}) => {
  const docLang = getDocumentLang();
  const isLtr = isDocumentLtr();
  const availText =
    docLang === 'en'
      ? EN_AVAILABILITY_LABELS[offer.availabilityStatus]
      : docLang === 'fr'
        ? FR_AVAILABILITY_LABELS[offer.availabilityStatus]
        : AVAILABILITY_LABELS[offer.availabilityStatus].label;

  return (
    <div className="bg-[#0B1726] text-white rounded-2xl border border-white/10 p-6 lg:p-8 shadow-lg space-y-6 relative overflow-hidden">
      <div className="absolute inset-0 world-dots-bg opacity-30 pointer-events-none" />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10 text-xs">
        <div className="flex items-center gap-2.5">
          <span className="w-0.5 h-4 bg-[#DDB47B] inline-block" />
          <span className="font-heading-doran font-extrabold text-white text-sm">
            {offer.supplyChannelLabel}
          </span>
          <span className="text-white/30">·</span>
          <span className="text-[#DDB47B]">{availText}</span>
        </div>

        <div className="text-white/65 tabular-nums">
          {tr('آخرین تأیید بازرگانی:', 'Last Verified:', 'Dernière vérification :')}{' '}
          {offer.lastVerifiedAt}
        </div>
      </div>

      {/* ۳ مرحله متصل با خطوط عمودی ظریف */}
      <div
        className={`relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 md:divide-x ${
          !isLtr ? 'md:divide-x-reverse' : ''
        } md:divide-white/10`}
      >
        <div className="space-y-1.5">
          <span className="font-heading-doran text-xs font-bold text-[#DDB47B] block tabular-nums">
            {tr(
              '۰۱. مبدأ و اصالت برند',
              '01. Brand & Origin Authenticity',
              '01. Maison & Origine Certifiée'
            )}
          </span>
          <div className="font-heading-doran text-base font-extrabold text-white">
            {brand ? brand.name : tr('تولیدکننده استاندارد', 'Certified Producer', 'Producteur Certifié')}
          </div>
          <div className="text-xs text-white/65">
            {brand
              ? `${brand.relationshipLabel} · ${tr('مبدأ:', 'Origin:', 'Origine :')} ${brand.originCountry}`
              : tr('مبدأ تأییدشده', 'Verified Origin', 'Origine vérifiée')}
          </div>
        </div>

        <div className="md:ps-6 space-y-1.5">
          <span className="font-heading-doran text-xs font-bold text-[#DDB47B] block tabular-nums">
            {tr(
              '۰۲. بازوی تأمین و بسته‌بندی',
              '02. Supply Arm & Packaging',
              '02. Circuit & Écrin de Livraison'
            )}
          </span>
          {supplier && onNavigate ? (
            <button
              type="button"
              onClick={() => onNavigate({ page: 'suppliers', slug: supplier.slug })}
              className="font-heading-doran text-start text-base font-extrabold text-white hover:text-[#DDB47B] underline decoration-[#DDB47B]/50 underline-offset-4 cursor-pointer block"
            >
              {supplier.name}
            </button>
          ) : (
            <div className="font-heading-doran text-base font-extrabold text-white">
              {supplier?.name ||
                tr('واحد تأمین مجموعه', 'GPA Direct Supply Unit', 'Division Approvisionnement GPA')}
            </div>
          )}
          <div className="text-xs text-white/65">
            {tr('بسته‌بندی:', 'Packaging:', 'Écrin :')} {offer.packaging}
          </div>
        </div>

        <div className="md:ps-6 space-y-1.5">
          <span className="font-heading-doran text-xs font-bold text-[#DDB47B] block tabular-nums">
            {tr(
              '۰۳. محدوده تحویل و حداقل سفارش',
              '03. Delivery Regions & MOQ',
              '03. Zones de Livraison & MOQ'
            )}
          </span>
          <div className="font-heading-doran text-base font-extrabold text-white">
            {offer.deliveryRegions}
          </div>
          <div className="text-xs text-white/65 tabular-nums">
            {tr('حداقل سفارش:', 'Min. Order:', 'Commande min. :')} {offer.minimumQuantity}{' '}
            {offer.quantityUnit} · {tr('تحویل:', 'Lead Time:', 'Délai :')} {offer.estimatedLeadTime}
          </div>
        </div>
      </div>

      {offer.publicNote && (
        <p className="relative z-10 text-xs text-white/75 pt-4 border-t border-white/10 leading-relaxed">
          {tr('یادداشت شرایط عرضه:', 'Supply Terms Note:', 'Note logistique :')} {offer.publicNote}
        </p>
      )}
    </div>
  );
};

/* ========================================================================== */
/* ۴. راهنمای انتخاب کالا — چیدمان ستونی باز بدون باکس‌های تودرتو              */
/* ========================================================================== */
interface GuidedProductFinderProps {
  industries: IndustryItem[];
  categories: CategoryItem[];
  products: ProductItem[];
  brands: BrandItem[];
  supplyOffers: SupplyOfferItem[];
  inquiryProductIds: string[];
  onNavigate: (route: TradeHouseRoute) => void;
  onToggleInquiryItem: (product: ProductItem) => void;
}

export const GuidedProductFinder: React.FC<GuidedProductFinderProps> = ({
  industries,
  categories,
  products,
  brands,
  supplyOffers,
  inquiryProductIds,
  onNavigate,
  onToggleInquiryItem,
}) => {
  const [selectedIndustryId, setSelectedIndustryId] = useState<string>('all');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [selectedChannel, setSelectedChannel] = useState<'all' | 'direct' | 'partner'>('all');

  const rootCategories = useMemo(
    () => categories.filter((c) => c.parentId === null).sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const matchedProducts = useMemo(() => {
    return products.filter((prod) => {
      if (prod.status !== 'published') return false;
      if (selectedIndustryId !== 'all' && !prod.industryIds.includes(selectedIndustryId)) {
        return false;
      }
      if (selectedCategoryId !== 'all') {
        const subIds = categories
          .filter((c) => c.parentId === selectedCategoryId)
          .map((c) => c.id);
        const validCatIds = [selectedCategoryId, ...subIds];
        const inCat =
          validCatIds.includes(prod.primaryCategoryId) ||
          prod.secondaryCategoryIds.some((id) => validCatIds.includes(id));
        if (!inCat) return false;
      }
      if (selectedChannel !== 'all') {
        const offers = supplyOffers.filter((o) => o.productId === prod.id && o.isPublic);
        if (!offers.some((o) => o.supplyChannel === selectedChannel)) return false;
      }
      return true;
    });
  }, [products, categories, supplyOffers, selectedIndustryId, selectedCategoryId, selectedChannel]);

  const isLtr = isDocumentLtr();

  return (
    <section
      id="guided-product-finder"
      className="bg-[#0B1726] text-white rounded-2xl border border-white/10 p-6 lg:p-10 shadow-xl relative overflow-hidden"
      aria-label={tr('راهنمای انتخاب کالا', 'Guided Product Finder', 'Assistant de sélection')}
    >
      <div className="absolute inset-0 world-dots-bg opacity-30 pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B] mb-1.5">
            <span className="w-0.5 h-3.5 bg-[#DDB47B] inline-block" />
            <span>
              {tr(
                'جست‌وجوی هدایت‌شده بر اساس نیاز',
                'Guided Product & Gem Finder',
                'Sélection Guidée sur Mesure'
              )}
            </span>
          </div>
          <h2 className="font-heading-doran text-xl lg:text-2xl font-black text-white">
            {tr(
              'انتخاب سریع کالا بر پایه صنعت، گروه محصول و مسیر تأمین',
              'Rapid Selection by Sector, Product Division & Supply Channel',
              'Sélection Rapide par Secteur, Catégorie & Canal'
            )}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedIndustryId('all');
            setSelectedCategoryId('all');
            setSelectedChannel('all');
          }}
          className="self-start lg:self-auto text-xs text-[#DDB47B] hover:underline cursor-pointer"
        >
          {tr('بازنشانی انتخاب‌ها', 'Reset Selections', 'Réinitialiser')}
        </button>
      </div>

      {/* ۳ ستون با جداکننده عمودی ظریف */}
      <div
        className={`relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8 py-7 border-b border-white/10 lg:divide-x ${
          !isLtr ? 'lg:divide-x-reverse' : ''
        } lg:divide-white/10`}
      >
        {/* گام ۱ */}
        <div>
          <div className="flex items-baseline gap-2 mb-3.5">
            <span className="font-heading-doran text-base font-black text-[#DDB47B] tabular-nums">
              {tr('۰۱.', '01.', '01.')}
            </span>
            <h3 className="font-heading-doran text-xs font-bold text-white">
              {tr('کاربرد یا صنعت موردنظر', 'Target Sector or Application', 'Secteur ou Application')}
            </h3>
          </div>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => setSelectedIndustryId('all')}
              className={`w-full text-start px-3.5 py-2 text-xs font-medium rounded-lg transition-colors flex items-center justify-between cursor-pointer ${
                selectedIndustryId === 'all'
                  ? 'bg-[#DDB47B] text-[#08111C] font-bold'
                  : 'text-white/80 hover:bg-white/5'
              }`}
            >
              <span>
                {tr('همه صنایع و کاربردها', 'All Sectors & Applications', 'Tous les secteurs')}
              </span>
              {selectedIndustryId === 'all' && <Check className="w-3.5 h-3.5" />}
            </button>
            {industries.map((ind) => (
              <button
                key={ind.id}
                type="button"
                onClick={() => setSelectedIndustryId(ind.id)}
                className={`w-full text-start px-3.5 py-2 text-xs font-medium rounded-lg transition-colors flex items-center justify-between cursor-pointer ${
                  selectedIndustryId === ind.id
                    ? 'bg-[#DDB47B] text-[#08111C] font-bold'
                    : 'text-white/80 hover:bg-white/5'
                }`}
              >
                <span>{ind.name}</span>
                {selectedIndustryId === ind.id && <Check className="w-3.5 h-3.5" />}
              </button>
            ))}
          </div>
        </div>

        {/* گام ۲ */}
        <div className="lg:ps-8">
          <div className="flex items-baseline gap-2 mb-3.5">
            <span className="font-heading-doran text-base font-black text-[#DDB47B] tabular-nums">
              {tr('۰۲.', '02.', '02.')}
            </span>
            <h3 className="font-heading-doran text-xs font-bold text-white">
              {tr('گروه کالایی موردنظر', 'Product Division', 'Catégorie de Pièces')}
            </h3>
          </div>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategoryId('all')}
              className={`w-full text-start px-3.5 py-2 text-xs font-medium rounded-lg transition-colors flex items-center justify-between cursor-pointer ${
                selectedCategoryId === 'all'
                  ? 'bg-[#DDB47B] text-[#08111C] font-bold'
                  : 'text-white/80 hover:bg-white/5'
              }`}
            >
              <span>{tr('همه گروه‌های کالا', 'All Product Divisions', 'Toutes les catégories')}</span>
              {selectedCategoryId === 'all' && <Check className="w-3.5 h-3.5" />}
            </button>
            {rootCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`w-full text-start px-3.5 py-2 text-xs font-medium rounded-lg transition-colors flex items-center justify-between cursor-pointer ${
                  selectedCategoryId === cat.id
                    ? 'bg-[#DDB47B] text-[#08111C] font-bold'
                    : 'text-white/80 hover:bg-white/5'
                }`}
              >
                <span>{cat.name}</span>
                {selectedCategoryId === cat.id && <Check className="w-3.5 h-3.5" />}
              </button>
            ))}
          </div>
        </div>

        {/* گام ۳ */}
        <div className="lg:ps-8 flex flex-col justify-between">
          <div>
            <div className="flex items-baseline gap-2 mb-3.5">
              <span className="font-heading-doran text-base font-black text-[#DDB47B] tabular-nums">
                {tr('۰۳.', '03.', '03.')}
              </span>
              <h3 className="font-heading-doran text-xs font-bold text-white">
                {tr('مسیر عرضه', 'Supply Channel', 'Canal d’Approvisionnement')}
              </h3>
            </div>
            <div className="space-y-1.5">
              {[
                {
                  id: 'all' as const,
                  label: tr(
                    'هر دو مسیر (مستقیم + شبکه همکاران)',
                    'Both Channels (Direct Vault + Partner Network)',
                    'Tous les canaux (Coffre Direct + Partenaires)'
                  ),
                },
                {
                  id: 'direct' as const,
                  label: tr(
                    'فقط عرضه مستقیم توسط مجموعه',
                    'Direct GPA Supply Only',
                    'Approvisionnement Direct GPA'
                  ),
                },
                {
                  id: 'partner' as const,
                  label: tr(
                    'عرضه از مسیر شبکه همکاران',
                    'Verified Partner Network',
                    'Réseau de Partenaires Agréés'
                  ),
                },
              ].map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedChannel(ch.id)}
                  className={`w-full text-start px-3.5 py-2.5 text-xs font-medium rounded-lg transition-colors flex items-center justify-between cursor-pointer ${
                    selectedChannel === ch.id
                      ? 'bg-[#DDB47B] text-[#08111C] font-bold'
                      : 'text-white/80 hover:bg-white/5'
                  }`}
                >
                  <span>{ch.label}</span>
                  {selectedChannel === ch.id && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="text-white/70">
              {tr('کالاهای منطبق با انتخاب شما:', 'Matching Catalog Items:', 'Pièces correspondantes :')}
            </span>
            <span className="font-bold text-[#DDB47B] tabular-nums">
              {matchedProducts.length} {tr('مدخل کالا', 'Items', 'références')}
            </span>
          </div>
        </div>
      </div>

      {/* نمایش نتایج نزدیک */}
      <div className="relative z-10 pt-6">
        {matchedProducts.length === 0 ? (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2">
            <div>
              <h4 className="font-heading-doran text-sm font-bold text-white mb-1">
                {tr(
                  'کالایی دقیقاً با این ترکیب در نمایه‌های عمومی ثبت نشده است',
                  'No public entry matches this exact filter combination',
                  'Aucune référence publique ne correspond exactement à cette sélection'
                )}
              </h4>
              <p className="text-xs text-white/70">
                {tr(
                  'شرح نیاز یا کاربرد خود را ارسال کنید تا کارشناسان تأمین، کالای مناسب را معرفی کنند.',
                  'Submit your requirement and our sourcing specialists will recommend the right specification.',
                  'Précisez votre besoin et nos spécialistes identifieront la pierre adaptée.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'inquiry', initialType: 'technical' })}
              className="btn-gold-gradient px-5 py-2.5 rounded-lg text-xs font-bold shrink-0 cursor-pointer"
            >
              {tr(
                'درخواست مشاوره تأمین ←',
                'Request Sourcing Consultation →',
                'Demander un conseil d’approvisionnement →'
              )}
            </button>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 md:grid-cols-3 gap-6 md:divide-x ${
              !isLtr ? 'md:divide-x-reverse' : ''
            } md:divide-white/10`}
          >
            {matchedProducts.slice(0, 3).map((prod, idx) => {
              const brand = brands.find((b) => b.id === prod.brandId);
              const inList = inquiryProductIds.includes(prod.id);
              return (
                <div
                  key={prod.id}
                  className={`flex flex-col justify-between ${idx > 0 ? 'md:ps-6' : ''}`}
                >
                  <div>
                    <div className="flex items-center gap-2 text-[11px] text-white/60 mb-1">
                      <span className="font-mono-index text-[#DDB47B]">{prod.productCode}</span>
                      <span>·</span>
                      <span>{brand?.name}</span>
                    </div>
                    <h4
                      onClick={() => onNavigate({ page: 'product-detail', slug: prod.slug })}
                      className="font-heading-doran text-sm font-extrabold text-white hover:text-[#DDB47B] cursor-pointer mb-1.5"
                    >
                      {prod.name}
                    </h4>
                    <p className="text-xs text-white/70 line-clamp-2 mb-3">
                      {prod.shortDescription}
                    </p>
                  </div>
                  <div className="pt-2.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'product-detail', slug: prod.slug })}
                      className="text-xs font-bold text-white hover:text-[#DDB47B] cursor-pointer"
                    >
                      {tr(
                        'مشاهده مشخصات ←',
                        'View Specifications →',
                        'Voir la fiche →'
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleInquiryItem(prod)}
                      className="text-xs font-bold text-[#DDB47B] hover:underline cursor-pointer"
                    >
                      {inList
                        ? tr('✓ در فهرست من', '✓ In Shortlist', '✓ Sélectionné')
                        : tr('+ فهرست استعلام', '+ Add to Inquiry', '+ Demander')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

/* ========================================================================== */
/* ۵. صفحه فهرست محصولات — هدر کاربردی با جست‌وجوی یکپارچه داخل هیرو سرمه‌ای  */
/* ========================================================================== */
interface ProductDirectoryViewProps {
  categories: CategoryItem[];
  attributes: AttributeDefinition[];
  products: ProductItem[];
  brands: BrandItem[];
  suppliers: SupplierItem[];
  supplyOffers: SupplyOfferItem[];
  initialCategorySlug?: string;
  initialSearchQuery?: string;
  initialFeaturedOnly?: boolean;
  isLoading?: boolean;
  inquiryProductIds: string[];
  compareProductIds: string[];
  onNavigate: (route: TradeHouseRoute) => void;
  onToggleInquiryItem: (product: ProductItem) => void;
  onToggleCompareItem: (productId: string) => void;
}

export const ProductDirectoryView: React.FC<ProductDirectoryViewProps> = ({
  categories,
  attributes,
  products,
  brands,
  supplyOffers,
  initialCategorySlug,
  initialSearchQuery = '',
  initialFeaturedOnly = false,
  isLoading = false,
  inquiryProductIds,
  compareProductIds,
  onNavigate,
  onToggleInquiryItem,
  onToggleCompareItem,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>(
    initialCategorySlug || 'all'
  );
  const [selectedBrandId, setSelectedBrandId] = useState<string>('all');
  const [selectedChannel, setSelectedChannel] = useState<'all' | 'direct' | 'partner'>('all');
  const [featuredOnly, setFeaturedOnly] = useState<boolean>(Boolean(initialFeaturedOnly));
  const [attributeFilters, setAttributeFilters] = useState<Record<string, string>>({});
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'name'>('featured');
  const [layoutMode, setLayoutMode] = useCatalogLayoutMode();

  const docLang = getDocumentLang();
  const isLtr = isDocumentLtr();
  const { trendingSearches, trackSearchQuery } = useTrendingSearches(undefined, docLang);

  // همگام‌سازی خودکار در صورت تغییر کوئری یا دسته‌بندی از طریق منوی هدر یا فوتر
  useEffect(() => {
    setSearchQuery(initialSearchQuery || '');
    if (initialSearchQuery && initialSearchQuery.trim().length > 0 && !initialCategorySlug) {
      setSelectedCategorySlug('all');
    }
  }, [initialSearchQuery, initialCategorySlug]);

  useEffect(() => {
    setSelectedCategorySlug(initialCategorySlug || 'all');
  }, [initialCategorySlug]);

  useEffect(() => {
    setFeaturedOnly(Boolean(initialFeaturedOnly));
  }, [initialFeaturedOnly]);

  const handleCatalogSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed.length >= 2) {
      trackSearchQuery(trimmed, 'catalogSearch');
    }
  };

  const handleSelectTrendingQuery = (query: string) => {
    setSearchQuery(query);
    setSelectedCategorySlug('all');
    trackSearchQuery(query, 'trendingChip');
  };

  const rootCategories = useMemo(
    () => categories.filter((c) => c.parentId === null).sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === selectedCategorySlug),
    [categories, selectedCategorySlug]
  );

  const filterableAttributes = useMemo(() => {
    return attributes.filter((attr) => {
      if (!attr.isFilterable || !attr.filterOptions) return false;
      if (!activeCategory) return true;
      return activeCategory.attributeIds.includes(attr.id);
    });
  }, [attributes, activeCategory]);

  const filteredProducts = useMemo(() => {
    const q = normalizePersianSearch(searchQuery);
    return products
      .filter((prod) => {
        if (prod.status !== 'published') return false;
        if (featuredOnly && !prod.isFeatured) return false;
        if (q.length > 0) {
          const haystack = normalizePersianSearch(
            `${prod.name} ${prod.productCode} ${prod.shortDescription} ${prod.synonyms.join(
              ' '
            )} ${Object.values(prod.attributes).join(' ')}`
          );
          if (!haystack.includes(q)) return false;
        }
        if (selectedCategorySlug !== 'all' && activeCategory) {
          const childIds = categories
            .filter((c) => c.parentId === activeCategory.id)
            .map((c) => c.id);
          const targetIds = [activeCategory.id, ...childIds];
          const inCategory =
            targetIds.includes(prod.primaryCategoryId) ||
            prod.secondaryCategoryIds.some((id) => targetIds.includes(id));
          if (!inCategory) return false;
        }
        if (selectedBrandId !== 'all' && prod.brandId !== selectedBrandId) return false;
        const prodOffers = supplyOffers.filter((o) => o.productId === prod.id && o.isPublic);
        if (selectedChannel !== 'all') {
          if (!prodOffers.some((o) => o.supplyChannel === selectedChannel)) return false;
        }
        for (const [attrId, val] of Object.entries(attributeFilters)) {
          if (val && val !== 'all') {
            if (!prod.attributes[attrId] || !prod.attributes[attrId].includes(val)) {
              return false;
            }
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'featured') return Number(b.isFeatured) - Number(a.isFeatured);
        if (sortBy === 'newest') return b.updatedAt.localeCompare(a.updatedAt);
        if (sortBy === 'name') {
          const locale = docLang === 'fa' ? 'fa' : docLang === 'fr' ? 'fr' : 'en';
          return a.name.localeCompare(b.name, locale);
        }
        return 0;
      });
  }, [
    products,
    featuredOnly,
    searchQuery,
    selectedCategorySlug,
    activeCategory,
    categories,
    selectedBrandId,
    selectedChannel,
    attributeFilters,
    supplyOffers,
    sortBy,
    docLang,
  ]);

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategorySlug('all');
    setSelectedBrandId('all');
    setSelectedChannel('all');
    setFeaturedOnly(false);
    setAttributeFilters({});
  };

  return (
    <div className="pb-16 bg-[#FAF9F6]">
      {/* ۱. هدر کاتالوگ با جست‌وجوی یکپارچه داخل هیرو */}
      <section className="relative bg-[#08111C] text-white overflow-hidden pt-9 pb-20 lg:pt-12 lg:pb-24">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div
            key={activeCategory?.slug || 'all-catalog'}
            className="w-full h-full animate-ken-burns"
          >
            <ResilientImage
              src={activeCategory ? activeCategory.image : STUDIO_IMAGES.heroFacetedGems}
              alt={
                activeCategory
                  ? activeCategory.name
                  : tr(
                      'کاتالوگ جامع گوهرسنگ‌ها و کلکسیون‌ها',
                      'Complete Gemstone & Collection Catalog',
                      'Catalogue Complet des Gemmes & Collections'
                    )
              }
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div className="absolute inset-0 hero-diagonal-overlay" />
          <div className="absolute inset-0 hero-diagonal-beam pointer-events-none" />
        </div>

        <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-8 space-y-5">
          {/* مسیر صفحه */}
          <nav
            aria-label={tr('مسیر صفحه', 'Breadcrumb', 'Fil d’Ariane')}
            className="flex items-center gap-2 text-xs text-white/70"
          >
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="hover:text-[#DDB47B] transition-colors cursor-pointer"
            >
              {tr('خانه', 'Home', 'Accueil')}
            </button>
            <span>/</span>
            <span className="text-[#DDB47B] font-bold">
              {tr('کاتالوگ محصولات', 'Product Catalog', 'Catalogue')}
            </span>
            {activeCategory && (
              <>
                <span>/</span>
                <span className="text-white font-bold">{activeCategory.name}</span>
              </>
            )}
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
                <span className="w-0.5 h-3.5 bg-[#DDB47B] inline-block" />
                <span>
                  {tr(
                    'فهرست مرجع کالاها، گوهرسنگ‌ها و کلکسیون‌ها',
                    'Official Gemstone, Fine Jewelry & Trade Catalog',
                    'Répertoire Officiel des Gemmes & Haute Joaillerie'
                  )}
                </span>
              </div>
              <h1 className="font-heading-doran text-3xl sm:text-4xl lg:text-5xl font-black leading-tight">
                <span className="text-white">
                  {activeCategory
                    ? activeCategory.name
                    : tr('کاتالوگ جامع کالاها', 'Complete Product Catalog', 'Catalogue Complet')}
                </span>{' '}
                <span className="text-gold-champagne">
                  {tr('و مسیرهای تأمین', '& Supply Channels', '& Sources d’Approvisionnement')}
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-2xl">
                {activeCategory
                  ? activeCategory.description
                  : tr(
                      'جست‌وجو و فیلتر تخصصی در گوهرسنگ‌های تراش‌خورده، کابوشن، راف، جواهرات فاخر، مروارید و کلکسیون‌های اصیل ایرانی بر اساس نام، کد اثر و مشخصات گوهرشناسی.',
                      'Search and filter certified faceted, cabochon, and rough gemstones, fine jewelry, cultured pearls, and Persian heritage collections by name, code, and gemological specification.',
                      'Recherchez et filtrez nos gemmes facettées, cabochons, bruts naturels, créations joaillières, perles et collections persanes par nom, référence ou critère gemmologique.'
                    )}
              </p>
            </div>

            {/* باکس جست‌وجوی سفید با دکمه طلایی */}
            <div className="lg:col-span-5 space-y-2.5">
              <form
                onSubmit={handleCatalogSearchSubmit}
                role="search"
                aria-label={tr(
                  'جست‌وجوی کاتالوگ محصولات',
                  'Search Product Catalog',
                  'Rechercher dans le catalogue'
                )}
                className="hero-search-bar-focus rounded-xl p-1.5 flex items-center gap-2"
              >
                <div className="ps-3 text-[#68707A] hero-search-icon">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={tr(
                    'جست‌وجوی نام کالا، برند، کد یا گرید فنی...',
                    'Search gemstones, jewelry, collections, brand or code...',
                    'Rechercher gemme, bijou, collection ou code...'
                  )}
                  className="flex-1 bg-transparent text-[#0E1724] placeholder:text-[#7B838E] text-xs sm:text-sm py-2.5 px-2 outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-xs text-[#5A626E] hover:text-[#0E1724] px-2 cursor-pointer"
                  >
                    {tr('پاک کردن', 'Clear', 'Effacer')}
                  </button>
                )}
                <button
                  type="submit"
                  className="btn-gold-gradient h-10 px-6 rounded-lg text-xs sm:text-sm font-bold shrink-0 cursor-pointer"
                >
                  {tr('جستجو', 'Search', 'Rechercher')}
                </button>
              </form>

              {/* نمایش Trending Searches */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[11px] text-white/75">
                <span className="flex items-center gap-1 text-[#DDB47B] font-bold">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>
                    {tr(
                      'جست‌وجوهای پرطرفدار:',
                      'Trending Searches:',
                      'Recherches fréquentes :'
                    )}
                  </span>
                </span>
                {trendingSearches.slice(0, 5).map((item) => (
                  <button
                    key={item.normalizedQuery}
                    type="button"
                    onClick={() => handleSelectTrendingQuery(item.query)}
                    className={`px-2.5 py-0.5 rounded-full border transition-all cursor-pointer flex items-center gap-1 ${
                      normalizePersianSearch(searchQuery) === item.normalizedQuery
                        ? 'bg-[#DDB47B] text-[#08111C] border-[#DDB47B] font-bold'
                        : 'bg-white/8 hover:bg-white/15 text-white/85 border-white/15 hover:border-[#DDB47B]/60'
                    }`}
                  >
                    <span>{item.query}</span>
                    {item.count > 1 && (
                      <span className="font-mono-index text-[9px] opacity-75">
                        ({item.count})
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ۲. نوار دسته‌بندی شناور روی لبه هیرو */}
      <section className="relative z-20 -mt-10 max-w-[1400px] mx-auto px-4 sm:px-8">
        <div className="bg-[#FFFFFF] rounded-2xl shadow-[0_16px_40px_rgba(8,17,28,0.10)] border border-[#E9E6E0] p-3 sm:p-4 flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategorySlug('all')}
              className={`px-4 py-2.5 text-xs font-bold rounded-xl whitespace-nowrap transition-all cursor-pointer ${
                selectedCategorySlug === 'all'
                  ? 'bg-[#08111C] text-[#DDB47B] shadow-sm'
                  : 'text-[#0E1724] hover:bg-[#F6F5F2]'
              }`}
            >
              {tr('همه گروه‌ها', 'All Divisions', 'Toutes les catégories')} ({products.length})
            </button>
            {rootCategories.map((cat, idx) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategorySlug(cat.slug)}
                className={`px-4 py-2.5 text-xs font-bold rounded-xl whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                  selectedCategorySlug === cat.slug
                    ? 'bg-[#08111C] text-[#DDB47B] shadow-sm'
                    : 'text-[#0E1724] hover:bg-[#F6F5F2]'
                }`}
              >
                <span className="text-[11px] text-[#B88746] tabular-nums">
                  {isLtr
                    ? EN_DIGITS[idx] || `0${idx + 1}`
                    : PERSIAN_DIGITS[idx] || `۰${idx + 1}`}
                </span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>

          {activeCategory && (
            <button
              type="button"
              onClick={() => onNavigate({ page: 'category-landing', slug: activeCategory.slug })}
              className="text-xs font-bold text-[#B88746] hover:text-[#0E1724] flex items-center gap-1.5 whitespace-nowrap px-3 cursor-pointer"
            >
              <span>
                {tr(
                  'معرفی تخصصی این گروه',
                  'Explore Division Overview',
                  'Découvrir cette division'
                )}
              </span>
              <ArrowLeft className={`w-3.5 h-3.5 ${isLtr ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>
      </section>

      {/* ۳. ناحیه اصلی دو ستونه: فیلتر + نتایج */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ستون فیلترهای پویا */}
          <aside className="lg:col-span-3 bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] p-5 space-y-6 lg:sticky lg:top-24">
            <div className="flex items-center justify-between pb-3 border-b border-[#E9E6E0]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#B88746]" />
                <h2 className="font-heading-doran text-sm font-black text-[#0E1724]">
                  {tr('فیلترهای تخصصی', 'Technical Filters', 'Filtres Techniques')}
                </h2>
              </div>
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[11px] font-bold text-[#B88746] hover:underline cursor-pointer"
              >
                {tr('بازنشانی', 'Reset', 'Réinitialiser')}
              </button>
            </div>

            {/* فیلتر گروه و زیرگروه */}
            <div>
              <label className="block text-xs font-bold text-[#0E1724] mb-2">
                {tr('گروه کالا', 'Product Division', 'Catégorie de Pièces')}
              </label>
              <select
                value={selectedCategorySlug}
                onChange={(e) => setSelectedCategorySlug(e.target.value)}
                className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3 py-2.5 text-xs text-[#0E1724] outline-none focus:border-[#CFA368]"
              >
                <option value="all">
                  {tr('همه گروه‌ها', 'All Divisions', 'Toutes les catégories')}
                </option>
                {rootCategories.map((mainCat) => (
                  <optgroup key={mainCat.id} label={mainCat.name}>
                    <option value={mainCat.slug}>
                      {tr(
                        `تمام اقلام ${mainCat.name}`,
                        `All ${mainCat.name}`,
                        `Tout — ${mainCat.name}`
                      )}
                    </option>
                    {categories
                      .filter((sub) => sub.parentId === mainCat.id)
                      .map((subCat) => (
                        <option key={subCat.id} value={subCat.slug}>
                          — {subCat.name}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {/* فیلتر برند */}
            <div>
              <label className="block text-xs font-bold text-[#0E1724] mb-2">
                {tr('برند', 'Brand', 'Maison')}
              </label>
              <select
                value={selectedBrandId}
                onChange={(e) => setSelectedBrandId(e.target.value)}
                className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3 py-2.5 text-xs text-[#0E1724] outline-none focus:border-[#CFA368]"
              >
                <option value="all">
                  {tr('همه برندها', 'All Brands', 'Toutes les maisons')}
                </option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            {/* فیلتر مسیر عرضه */}
            <div>
              <label className="block text-xs font-bold text-[#0E1724] mb-2">
                {tr('مسیر عرضه', 'Supply Channel', 'Canal d’Approvisionnement')}
              </label>
              <div className="space-y-1.5">
                {[
                  {
                    id: 'all',
                    label: tr('همه مسیرهای عرضه', 'All Supply Channels', 'Tous les canaux'),
                  },
                  {
                    id: 'direct',
                    label: tr('عرضه مستقیم مجموعه', 'Direct GPA Supply', 'Approvisionnement Direct GPA'),
                  },
                  {
                    id: 'partner',
                    label: tr('شبکه تأمین‌کنندگان همکار', 'Partner Network', 'Réseau Partenaire'),
                  },
                ].map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChannel(ch.id as 'all' | 'direct' | 'partner')}
                    className={`w-full text-start px-3.5 py-2.5 text-xs rounded-xl border transition-colors flex items-center justify-between cursor-pointer ${
                      selectedChannel === ch.id
                        ? 'bg-[#08111C] text-[#DDB47B] border-[#08111C] font-bold'
                        : 'bg-[#F6F5F2] text-[#0E1724] border-[#E9E6E0] hover:border-[#CFA368]'
                    }`}
                  >
                    <span>{ch.label}</span>
                    {selectedChannel === ch.id && <Check className="w-3.5 h-3.5 text-[#DDB47B]" />}
                  </button>
                ))}
              </div>
            </div>

            {/* فیلتر وضعیت برگزیده */}
            <div>
              <label className="block text-xs font-bold text-[#0E1724] mb-2">
                {tr('وضعیت کلکسیون', 'Collection Status', 'Sélection')}
              </label>
              <button
                type="button"
                onClick={() => setFeaturedOnly((prev) => !prev)}
                className={`w-full text-start px-3.5 py-2.5 text-xs rounded-xl border transition-colors flex items-center justify-between cursor-pointer ${
                  featuredOnly
                    ? 'bg-[#08111C] text-[#DDB47B] border-[#08111C] font-bold'
                    : 'bg-[#F6F5F2] text-[#0E1724] border-[#E9E6E0] hover:border-[#CFA368]'
                }`}
              >
                <span>
                  {tr(
                    'فقط کلکسیون‌های برگزیده',
                    'Featured Collections Only',
                    'Collections d’Exception Uniquement'
                  )}
                </span>
                {featuredOnly && <Check className="w-3.5 h-3.5 text-[#DDB47B]" />}
              </button>
            </div>

            {/* ویژگی‌های فنی وابسته به دسته */}
            {filterableAttributes.length > 0 && (
              <div className="pt-4 border-t border-[#E9E6E0] space-y-4">
                <h3 className="font-heading-doran text-xs font-bold text-[#B88746]">
                  {tr('شاخص‌های فنی', 'Technical Specifications', 'Critères Gemmologiques')}
                </h3>
                {filterableAttributes.map((attr) => (
                  <div key={attr.id}>
                    <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                      {attr.name}
                    </label>
                    <select
                      value={attributeFilters[attr.id] || 'all'}
                      onChange={(e) =>
                        setAttributeFilters((prev) => ({
                          ...prev,
                          [attr.id]: e.target.value,
                        }))
                      }
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3 py-2 text-xs text-[#0E1724] outline-none"
                    >
                      <option value="all">{tr('همه موارد', 'All Options', 'Toutes les options')}</option>
                      {attr.filterOptions?.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </aside>

          {/* ستون نتایج کاتالوگ */}
          <div className="lg:col-span-9 space-y-6">
            <div className="pb-3 border-b border-[#E2DFD9] flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-[#0E1724]">
                {tr('نمایش', 'Showing', 'Affichage de')}{' '}
                <strong className="text-[#B88746] text-sm tabular-nums">
                  {filteredProducts.length}
                </strong>{' '}
                {tr('مدخل کالا', 'Catalog Items', 'références')}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <CatalogLayoutToggle value={layoutMode} onChange={setLayoutMode} />

                <div className="flex items-center gap-2">
                  <label className="text-xs text-[#5A626E]">
                    {tr('مرتب‌سازی:', 'Sort by:', 'Trier par :')}
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'featured' | 'newest' | 'name')}
                    className="bg-[#FFFFFF] border border-[#E9E6E0] rounded-lg px-3 py-1.5 text-xs font-bold text-[#0E1724] outline-none"
                  >
                    <option value="featured">
                      {tr('منتخب مجموعه', 'Featured', 'Sélection GPA')}
                    </option>
                    <option value="newest">
                      {tr('تازه‌به‌روزرسانی‌شده', 'Recently Updated', 'Mises à jour récentes')}
                    </option>
                    <option value="name">
                      {tr('الفبایی', 'Alphabetical', 'Ordre alphabétique')}
                    </option>
                  </select>
                </div>
              </div>
            </div>

            {isLoading ? (
              <VaultCatalogLoadingPlaceholder
                count={6}
                label={tr(
                  'در حال بارگذاری آثار کاتالوگ...',
                  'Loading catalog specimens...',
                  'Chargement des pièces du coffre...'
                )}
              />
            ) : filteredProducts.length === 0 ? (
              <VaultEmptyState
                variant="catalog"
                eyebrow={tr('خزانه کاتالوگ گوهران پارس اروند', 'GPA Vault Archive', 'Archives GPA Universe')}
                title={
                  products.length === 0
                    ? tr(
                        'کاتالوگ آثار در حال به‌روزرسانی است',
                        'Vault catalog is currently updating',
                        'Le catalogue est en cours de mise à jour'
                      )
                    : tr(
                        'اثری با این ترکیب فیلتر در کاتالوگ یافت نشد',
                        'No vault specimens matched your current filters',
                        'Aucune pièce ne correspond à ces critères'
                      )
                }
                description={
                  products.length === 0
                    ? tr(
                        'داده‌های خزانه به‌زودی بارگذاری می‌شوند. در صورت نیاز فوری می‌توانید درخواست استعلام اختصاصی ثبت کنید.',
                        'Catalog records are syncing shortly. You may submit a direct sourcing request to our gemological desk.',
                        'Les fiches du coffre seront disponibles sous peu. Vous pouvez soumettre une demande directe.'
                      )
                    : tr(
                        'فیلترهای انتخاب‌شده را پاک کنید تا همه گوهرسنگ‌ها نمایش داده شوند، یا برای تأمین اثر سفارشی استعلام ثبت فرمایید.',
                        'Reset your active filters to view all available pieces, or submit a custom sourcing inquiry for a specific stone.',
                        'Réinitialisez les filtres pour afficher l’ensemble du catalogue ou soumettez une recherche sur mesure.'
                      )
                }
                actions={[
                  ...(products.length > 0
                    ? [
                        {
                          label: tr('بازنشانی فیلترها', 'Reset Filters', 'Réinitialiser les filtres'),
                          onClick: clearAllFilters,
                          variant: 'secondary' as const,
                          icon: 'reset' as const,
                        },
                      ]
                    : []),
                  {
                    label: tr('استعلام اثر سفارشی', 'Custom Sourcing Inquiry', 'Demande sur mesure'),
                    onClick: () => onNavigate({ page: 'inquiry', initialType: 'supply_quote' }),
                    variant: 'primary' as const,
                    icon: 'arrow' as const,
                  },
                ]}
              />
            ) : (
              <div className={getCatalogGridClasses(layoutMode, 'directory')}>
                {filteredProducts.map((product) => (
                  <StandardProductCard
                    key={product.id}
                    product={product}
                    categories={categories}
                    brands={brands}
                    supplyOffers={supplyOffers}
                    layoutMode={layoutMode}
                    isInInquiryList={inquiryProductIds.includes(product.id)}
                    isInCompareList={compareProductIds.includes(product.id)}
                    onNavigate={onNavigate}
                    onToggleInquiryItem={onToggleInquiryItem}
                    onToggleCompareItem={onToggleCompareItem}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================== */
/* ۶. صفحه اختصاصی دسته — CATEGORY LANDING                                    */
/* ========================================================================== */
interface CategoryLandingViewProps {
  slug: string;
  categories: CategoryItem[];
  products: ProductItem[];
  brands: BrandItem[];
  industries: IndustryItem[];
  supplyOffers: SupplyOfferItem[];
  inquiryProductIds: string[];
  compareProductIds: string[];
  onNavigate: (route: TradeHouseRoute) => void;
  onToggleInquiryItem: (product: ProductItem) => void;
  onToggleCompareItem: (productId: string) => void;
}

export const CategoryLandingView: React.FC<CategoryLandingViewProps> = ({
  slug,
  categories,
  products,
  brands,
  industries,
  supplyOffers,
  inquiryProductIds,
  compareProductIds,
  onNavigate,
  onToggleInquiryItem,
  onToggleCompareItem,
}) => {
  const isLtr = isDocumentLtr();
  const [layoutMode, setLayoutMode] = useCatalogLayoutMode();
  const category = categories.find((c) => c.slug === slug) || categories[0];
  const parentCategory = category.parentId
    ? categories.find((c) => c.id === category.parentId)
    : null;
  const subCategories = categories.filter((c) => c.parentId === category.id);

  const categoryProducts = useMemo(() => {
    const childIds = subCategories.map((s) => s.id);
    const validIds = [category.id, ...childIds];
    return products.filter(
      (p) =>
        p.status === 'published' &&
        (validIds.includes(p.primaryCategoryId) ||
          p.secondaryCategoryIds.some((id) => validIds.includes(id)))
    );
  }, [category, subCategories, products]);

  const relatedIndustries = useMemo(() => {
    return industries.filter(
      (ind) =>
        ind.relatedCategoryIds.includes(category.id) ||
        (parentCategory && ind.relatedCategoryIds.includes(parentCategory.id))
    );
  }, [industries, category, parentCategory]);

  return (
    <div className="pb-16 bg-[#FAF9F6]">
      {/* ۱. هیرو سرمه‌ای تیره با افکت Ken Burns */}
      <section className="relative bg-[#08111C] text-white overflow-hidden pt-10 pb-24 lg:pt-14 lg:pb-28">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div key={category.slug} className="w-full h-full animate-ken-burns">
            <ResilientImage
              src={category.image}
              alt={category.name}
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div className="absolute inset-0 hero-diagonal-overlay" />
          <div className="absolute inset-0 hero-diagonal-beam pointer-events-none" />
        </div>

        <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-8 space-y-5">
          <nav className="flex items-center gap-2 text-xs text-white/70">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="hover:text-[#DDB47B] cursor-pointer"
            >
              {tr('خانه', 'Home', 'Accueil')}
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'products' })}
              className="hover:text-[#DDB47B] cursor-pointer"
            >
              {tr('محصولات', 'Catalog', 'Catalogue')}
            </button>
            {parentCategory && (
              <>
                <span>/</span>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'category-landing', slug: parentCategory.slug })}
                  className="hover:text-[#DDB47B] cursor-pointer"
                >
                  {parentCategory.name}
                </button>
              </>
            )}
            <span>/</span>
            <span className="font-bold text-[#DDB47B]">{category.name}</span>
          </nav>

          <div className="max-w-2xl space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
              <span className="w-0.5 h-3.5 bg-[#DDB47B] inline-block" />
              <span>
                {tr(
                  'گروه تخصصی تأمین و عرضه',
                  'Specialized Supply & Trade Division',
                  'Division Spécialisée d’Approvisionnement'
                )}
              </span>
            </div>
            <h1 className="font-heading-doran text-3xl sm:text-4xl lg:text-5xl font-black leading-tight">
              <span className="text-white block">{category.name}</span>
              <span className="text-gold-champagne block mt-1 text-2xl sm:text-3xl">
                {tr(
                  'تأمین مستقیم و شبکه همکاران مجاز',
                  'Direct GPA Supply & Authorized Partner Network',
                  'Approvisionnement Direct GPA & Réseau Agréé'
                )}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
              {category.description}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'inquiry', initialType: 'supply_quote' })}
                className="btn-gold-gradient px-6 py-3 rounded-xl text-xs font-bold cursor-pointer"
              >
                {tr(
                  'استعلام شرایط عرضه این گروه',
                  'Request Supply Terms for This Division',
                  'Demander les conditions de cette division'
                )}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'products', categorySlug: category.slug })}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-bold cursor-pointer"
              >
                {tr('فیلتر فنی در کاتالوگ ←', 'Filter in Catalog →', 'Filtrer au catalogue →')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ۲. کارت شناور زیرگروه‌ها و راهنمای انتخاب فنی */}
      <section className="relative z-20 -mt-14 max-w-[1400px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#E9E6E0] p-6 lg:p-8">
            <div className="flex items-center justify-between pb-3 mb-5 border-b border-[#E9E6E0]">
              <h2 className="font-heading-doran text-lg font-black text-[#0E1724]">
                {tr('زیرگروه‌های تخصصی این خانواده', 'Specialized Subcategories', 'Sous-catégories spécialisées')}
              </h2>
              <span className="text-xs font-bold text-[#B88746] tabular-nums">
                {subCategories.length}{' '}
                {tr('شاخه کالایی', 'Sub-divisions', 'sous-divisions')}
              </span>
            </div>
            {subCategories.length > 0 ? (
              <div
                className={`grid grid-cols-1 sm:grid-cols-2 gap-6 sm:divide-x ${
                  !isLtr ? 'sm:divide-x-reverse' : ''
                } sm:divide-[#E9E6E0]`}
              >
                {subCategories.map((sub, i) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => onNavigate({ page: 'category-landing', slug: sub.slug })}
                    className={`text-start group cursor-pointer ${i % 2 === 1 ? 'sm:ps-6' : ''}`}
                  >
                    <div className="text-xs font-bold text-[#B88746] mb-1 tabular-nums">
                      {isLtr
                        ? `${EN_DIGITS[i] || `0${i + 1}`}. ${tr('زیرشاخه تخصصی', 'Specialized Sub-division', 'Sous-division spécialisée')}`
                        : `${PERSIAN_DIGITS[i] || `۰${i + 1}`}. زیرشاخه تخصصی`}
                    </div>
                    <div className="font-heading-doran text-base font-black text-[#0E1724] group-hover:text-[#B88746] transition-colors mb-1">
                      {sub.name}
                    </div>
                    <p className="text-xs text-[#5A626E] leading-relaxed">{sub.shortDescription}</p>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#5A626E]">
                {tr(
                  'کلیه مدخل‌های کالایی این زیرشاخه در بخش پایین قابل بررسی هستند.',
                  'All catalog entries for this sub-division are listed below.',
                  'Toutes les pièces de cette sous-division sont répertoriées ci-dessous.'
                )}
              </p>
            )}
          </div>

          <div className="lg:col-span-5 bg-[#0B1726] text-white rounded-2xl shadow-xl border border-white/10 p-6 lg:p-8">
            <div className="flex items-center justify-between pb-3 mb-5 border-b border-white/10">
              <h2 className="font-heading-doran text-lg font-black text-white">
                {tr(
                  'نکات کلیدی پیش از ثبت استعلام',
                  'Key Criteria Before Submitting an Inquiry',
                  'Critères Essentiels Avant Demande'
                )}
              </h2>
            </div>
            <ul className="space-y-3.5">
              {category.selectionCriteria.map((crit, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs text-white/85 leading-relaxed"
                >
                  <span className="font-heading-doran text-xs font-black text-[#DDB47B] tabular-nums shrink-0">
                    {isLtr
                      ? `${EN_DIGITS[idx] || `0${idx + 1}`}.`
                      : `${PERSIAN_DIGITS[idx] || `۰${idx + 1}`}.`}
                  </span>
                  <span>{crit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ۳. محصولات این گروه */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2DFD9]">
          <h2 className="font-heading-doran text-2xl font-black text-[#0E1724]">
            {tr(
              `کالاهای قابل عرضه در «${category.name}» (${categoryProducts.length})`,
              `Available Items in "${category.name}" (${categoryProducts.length})`,
              `Pièces disponibles dans « ${category.name} » (${categoryProducts.length})`
            )}
          </h2>
          {categoryProducts.length > 0 && (
            <CatalogLayoutToggle value={layoutMode} onChange={setLayoutMode} />
          )}
        </div>

        {categoryProducts.length === 0 ? (
          <VaultEmptyState
            variant="catalog"
            eyebrow={category.latinLabel}
            title={tr(
              `در حال حاضر اثری در گروه «${category.name}» ثبت نشده است`,
              `No specimens are currently listed in "${category.name}"`,
              `Aucune pièce répertoriée pour le moment dans « ${category.name} »`
            )}
            description={tr(
              'موجودی این بخش به‌صورت مستمر از خزانه به‌روزرسانی می‌شود. می‌توانید کل کاتالوگ را مرور کنید یا سفارش تأمین اختصاصی ثبت نمایید.',
              'Vault inventory for this division is refreshed regularly. Browse the full catalog or submit a custom sourcing request.',
              'Le stock de cette division est actualisé régulièrement. Parcourez tout le catalogue ou adressez une recherche personnalisée.'
            )}
            actions={[
              {
                label: tr('مشاهده کل کاتالوگ', 'Browse Full Catalog', 'Catalogue complet'),
                onClick: () => onNavigate({ page: 'products' }),
                variant: 'secondary',
              },
              {
                label: tr('ثبت درخواست تأمین', 'Request Custom Sourcing', 'Demande sur mesure'),
                onClick: () => onNavigate({ page: 'inquiry', initialType: 'supply_quote' }),
                variant: 'primary',
                icon: 'arrow',
              },
            ]}
          />
        ) : (
          <div className={getCatalogGridClasses(layoutMode, 'wide')}>
            {categoryProducts.map((prod) => (
              <StandardProductCard
                key={prod.id}
                product={prod}
                categories={categories}
                brands={brands}
                supplyOffers={supplyOffers}
                layoutMode={layoutMode}
                isInInquiryList={inquiryProductIds.includes(prod.id)}
                isInCompareList={compareProductIds.includes(prod.id)}
                onNavigate={onNavigate}
                onToggleInquiryItem={onToggleInquiryItem}
                onToggleCompareItem={onToggleCompareItem}
              />
            ))}
          </div>
        )}

        {relatedIndustries.length > 0 && (
          <div className="pt-6 border-t border-[#E2DFD9] flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-bold text-[#0E1724]">
              {tr(
                'صنایع و کاربردهای مرتبط با این گروه کالایی:',
                'Related Sectors & Applications:',
                'Secteurs et applications associés :'
              )}
            </span>
            <div className="flex flex-wrap gap-4">
              {relatedIndustries.map((ind) => (
                <button
                  key={ind.id}
                  type="button"
                  onClick={() => onNavigate({ page: 'industries', slug: ind.slug })}
                  className="text-xs font-bold text-[#0E1724] hover:text-[#B88746] underline decoration-[#CFA368] underline-offset-4 cursor-pointer"
                >
                  {ind.name} {tr('←', '→', '→')}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ========================================================================== */
/* ۷. صفحه جزئیات محصول — PRODUCT DETAIL (چیدمان باز و مجله‌ای بدون باکس اضافه) */
/* ========================================================================== */
interface ProductDetailViewProps {
  slug: string;
  products: ProductItem[];
  categories: CategoryItem[];
  attributes: AttributeDefinition[];
  brands: BrandItem[];
  suppliers: SupplierItem[];
  supplyOffers: SupplyOfferItem[];
  documents: ProductDocumentItem[];
  industries: IndustryItem[];
  inquiryProductIds: string[];
  compareProductIds: string[];
  onNavigate: (route: TradeHouseRoute) => void;
  onToggleInquiryItem: (product: ProductItem) => void;
  onToggleCompareItem: (productId: string) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  slug,
  products,
  categories,
  attributes,
  brands,
  suppliers,
  supplyOffers,
  documents,
  industries,
  inquiryProductIds,
  compareProductIds,
  onNavigate,
  onToggleInquiryItem,
  onToggleCompareItem,
}) => {
  const isLtr = isDocumentLtr();
  const product = products.find((p) => p.slug === slug) || products[0];
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const [copiedSku, setCopiedSku] = useState(false);
  const [downloadedDocId, setDownloadedDocId] = useState<string | null>(null);
  const [loupeState, setLoupeState] = useState<{
    active: boolean;
    xPct: number;
    yPct: number;
  }>({ active: false, xPct: 50, yPct: 50 });

  const primaryCategory = categories.find((c) => c.id === product.primaryCategoryId);
  const brand = brands.find((b) => b.id === product.brandId);
  const productOffers = supplyOffers.filter((o) => o.productId === product.id && o.isPublic);
  const productDocs = documents.filter((d) => d.productId === product.id);
  const productIndustries = industries.filter((ind) => product.industryIds.includes(ind.id));

  const relatedProducts = useMemo(() => {
    return products
      .filter(
        (p) =>
          p.id !== product.id &&
          p.status === 'published' &&
          (p.primaryCategoryId === product.primaryCategoryId || p.brandId === product.brandId)
      )
      .slice(0, 3);
  }, [products, product]);

  const isInInquiryList = inquiryProductIds.includes(product.id);
  const isInCompareList = compareProductIds.includes(product.id);
  const activeMedia = product.media[selectedMediaIndex] || product.media[0];
  const primaryOffer = productOffers[0];

  const handleCopySku = () => {
    try {
      navigator.clipboard.writeText(product.productCode);
    } catch {
      // ignore clipboard fallback
    }
    setCopiedSku(true);
    setTimeout(() => setCopiedSku(false), 2000);
  };

  return (
    <div className="pb-20 bg-[#FAF9F6]">
      {/* ۱. نوار سرمه‌ای فشرده بالای صفحه محصول */}
      <section className="relative bg-[#08111C] text-white overflow-hidden pt-8 pb-20 lg:pt-10 lg:pb-24">
        <div className="absolute inset-0 hero-diagonal-overlay" />
        <div className="absolute inset-0 hero-diagonal-beam pointer-events-none" />

        <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-8 flex flex-wrap items-center justify-between gap-4">
          <nav
            aria-label={tr('مسیر صفحه', 'Breadcrumb', 'Fil d’Ariane')}
            className="flex flex-wrap items-center gap-2 text-xs text-white/70"
          >
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="hover:text-[#DDB47B] cursor-pointer"
            >
              {tr('خانه', 'Home', 'Accueil')}
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'products' })}
              className="hover:text-[#DDB47B] cursor-pointer"
            >
              {tr('کاتالوگ محصولات', 'Product Catalog', 'Catalogue')}
            </button>
            {primaryCategory && (
              <>
                <span>/</span>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'category-landing', slug: primaryCategory.slug })}
                  className="hover:text-[#DDB47B] cursor-pointer"
                >
                  {primaryCategory.name}
                </button>
              </>
            )}
            <span>/</span>
            <span className="font-bold text-[#DDB47B]">{product.name}</span>
          </nav>

          <div className="flex items-center gap-3 text-xs text-white/75">
            <span>{tr('کد شناسایی:', 'Product Code:', 'Référence :')}</span>
            <strong className="font-mono-index text-[#DDB47B] dir-ltr">{product.productCode}</strong>
            <span className="text-white/25">·</span>
            <span>
              {tr('به‌روزرسانی:', 'Updated:', 'Mis à jour :')} {product.updatedAt}
            </span>
          </div>
        </div>
      </section>

      {/* ۲. ویترین دو ستونه محصول و شناسنامه بازرگانی */}
      <section className="relative z-20 -mt-12 max-w-[1400px] mx-auto px-4 sm:px-8">
        <div className="bg-[#FFFFFF] rounded-2xl shadow-[0_20px_50px_rgba(8,17,28,0.12)] border border-[#E9E6E0] p-6 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* گالری محصول مجهز به ذره‌بین گوهرشناسی */}
            <div className="lg:col-span-6 space-y-4">
              <div
                onMouseEnter={() => setLoupeState((s) => ({ ...s, active: true }))}
                onMouseLeave={() => setLoupeState((s) => ({ ...s, active: false }))}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
                  const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
                  setLoupeState({ active: true, xPct, yPct });
                }}
                className="aspect-[4/3] bg-[#0B1726] rounded-2xl border border-[#E9E6E0] relative overflow-hidden cursor-crosshair group/loupe"
              >
                <ResilientImage
                  src={activeMedia?.url || ''}
                  alt={activeMedia?.altText || product.name}
                  className="w-full h-full object-cover"
                />

                {/* نشان راهنمای ذره‌بین گوهرشناسی */}
                <div className="absolute top-3 end-3 z-20 pointer-events-none bg-[#08111C]/85 backdrop-blur-md text-[#DDB47B] border border-[#DDB47B]/45 px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 shadow-md">
                  <Search className="w-3.5 h-3.5" />
                  <span>
                    {tr(
                      'ذره‌بین گوهرشناسی ۱۰x (حرکت موس)',
                      '10x Gemological Loupe (Hover)',
                      'Loupe Gemmologique 10x (Survol)'
                    )}
                  </span>
                </div>

                {/* عدسی بزرگ‌نمایی طلایی */}
                {loupeState.active && activeMedia?.url && (
                  <div
                    aria-hidden="true"
                    style={{
                      left: `${loupeState.xPct}%`,
                      top: `${loupeState.yPct}%`,
                      backgroundImage: `url("${activeMedia.url}")`,
                      backgroundPosition: `${loupeState.xPct}% ${loupeState.yPct}%`,
                      backgroundSize: '280%',
                    }}
                    className="pointer-events-none absolute z-30 w-40 h-40 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#DDB47B] shadow-[0_18px_40px_rgba(0,0,0,0.75),inset_0_0_18px_rgba(221,180,123,0.35)] bg-no-repeat"
                  />
                )}
              </div>

              {activeMedia?.caption && (
                <p className="text-xs text-[#5A626E]">{activeMedia.caption}</p>
              )}

              {product.media.length > 1 && (
                <div className="grid grid-cols-3 gap-3">
                  {product.media.map((med, idx) => (
                    <button
                      key={med.id}
                      type="button"
                      onClick={() => setSelectedMediaIndex(idx)}
                      className={`aspect-[4/3] rounded-xl border overflow-hidden cursor-pointer ${
                        selectedMediaIndex === idx
                          ? 'border-2 border-[#B88746] shadow-md'
                          : 'border-[#E9E6E0] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <ResilientImage
                        src={med.url}
                        alt={med.altText}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* شناسنامه خلاصه فیلدهای گوهرشناسی */}
              <div className="bg-[#08111C] text-white rounded-xl border border-[#DDB47B]/40 p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-white/60 block text-[10px]">
                    {tr('مرجع گواهی:', 'Lab Authority:', 'Laboratoire :')}
                  </span>
                  <strong className="font-mono-index text-[#DDB47B]">
                    {product.attributes['attr-lab'] || 'GIA / IR-LAB'}
                  </strong>
                </div>
                <div>
                  <span className="text-white/60 block text-[10px]">
                    {tr('درجه پاکی / گرید:', 'Clarity / Grade:', 'Pureté / Grade :')}
                  </span>
                  <strong className="text-white">
                    {product.attributes['attr-grade-std'] || 'VVS / Certified'}
                  </strong>
                </div>
                <div>
                  <span className="text-white/60 block text-[10px]">
                    {tr('منشأ و خاستگاه:', 'Mine / Origin:', 'Origine :')}
                  </span>
                  <strong className="text-white">
                    {product.attributes['attr-origin'] || product.originInfo}
                  </strong>
                </div>
                <div>
                  <span className="text-white/60 block text-[10px]">
                    {tr('وضعیت موجودی:', 'Archive Sync:', 'Statut Coffre :')}
                  </span>
                  <strong className="text-emerald-400">
                    {tr('تأییدشده (خزانه GPA)', 'Verified (GPA Vault)', 'Certifié (Coffre GPA)')}
                  </strong>
                </div>
              </div>
            </div>

            {/* شناسنامه مدخل و تفکیک برند از مسیر عرضه */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#B88746] font-bold mb-2">
                  <span className="w-0.5 h-3.5 bg-[#B88746] inline-block" />
                  <span>
                    {primaryCategory?.name ||
                      tr('شناسنامه فنی کالا', 'Technical Product Dossier', 'Dossier Technique')}
                  </span>
                </div>

                <h1 className="font-heading-doran text-2xl lg:text-4xl font-black text-[#0E1724] leading-tight mb-4">
                  {product.name}
                </h1>

                <div className="flex flex-wrap items-center gap-3 text-xs text-[#5A626E] mb-5">
                  <span>{tr('کد مرجع استعلام:', 'Reference SKU:', 'Référence SKU :')}</span>
                  <strong className="font-mono-index text-[#0E1724] dir-ltr">
                    {product.productCode}
                  </strong>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={handleCopySku}
                    className="font-bold text-[#B88746] hover:text-[#0E1724] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>
                      {copiedSku
                        ? tr('کپی شد', 'Copied!', 'Copié !')
                        : tr('کپی کد کالا', 'Copy SKU', 'Copier la référence')}
                    </span>
                  </button>
                </div>

                <p className="text-sm text-[#5A626E] leading-relaxed mb-6">
                  {product.shortDescription}
                </p>

                {/* تفکیک دو ستونه برند و مسیر عرضه */}
                <div
                  className={`border-y border-[#E9E6E0] py-5 my-6 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:divide-x ${
                    !isLtr ? 'sm:divide-x-reverse' : ''
                  } sm:divide-[#E9E6E0]`}
                >
                  <div>
                    <span className="block text-xs text-[#5A626E] mb-1">
                      {tr('برند و اصالت تولید:', 'Brand & Origin Authenticity:', 'Maison & Origine :')}
                    </span>
                    {brand ? (
                      <button
                        type="button"
                        onClick={() => onNavigate({ page: 'brands', slug: brand.slug })}
                        className="text-start group cursor-pointer"
                      >
                        <div className="font-heading-doran text-base font-black text-[#0E1724] group-hover:text-[#B88746] underline decoration-[#CFA368] underline-offset-4">
                          {brand.name}
                        </div>
                        <span className="text-xs text-[#5A626E] block mt-1">
                          {brand.relationshipLabel} ·{' '}
                          {tr('کشور مبدأ:', 'Origin:', 'Origine :')} {brand.originCountry}
                        </span>
                      </button>
                    ) : (
                      <span className="text-xs text-[#0E1724]">
                        {tr('اعلام نشده', 'N/A', 'N/C')}
                      </span>
                    )}
                  </div>

                  <div className="sm:ps-6">
                    <span className="block text-xs text-[#5A626E] mb-1">
                      {tr('مسیرهای عرضه فعال:', 'Active Supply Channels:', 'Canaux de disponibilité :')}
                    </span>
                    <div className="font-heading-doran text-base font-black text-[#0E1724]">
                      {productOffers.map((o) => o.supplyChannelLabel).join(' + ')}
                    </div>
                    {primaryOffer && (
                      <span className="text-xs text-[#B88746] font-semibold block mt-1 tabular-nums">
                        {tr('حداقل سفارش:', 'Min. Order:', 'Commande min. :')}{' '}
                        {primaryOffer.minimumQuantity} {primaryOffer.quantityUnit}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* دکمه‌های اقدام اصلی صفحه محصول */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({
                      page: 'inquiry',
                      initialType: 'supply_quote',
                      preselectedProductId: product.id,
                    })
                  }
                  className="btn-gold-gradient px-6 py-3.5 rounded-xl text-xs sm:text-sm font-bold shadow-md cursor-pointer"
                >
                  {tr(
                    'درخواست اطلاعات و شرایط عرضه',
                    'Request Supply Terms & Quote',
                    'Demander les conditions & devis'
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleInquiryItem(product)}
                  className={`px-5 py-3.5 text-xs sm:text-sm font-bold rounded-xl border transition-colors flex items-center gap-2 cursor-pointer ${
                    isInInquiryList
                      ? 'bg-[#08111C] text-[#DDB47B] border-[#08111C]'
                      : 'bg-[#F6F5F2] text-[#0E1724] border-[#E9E6E0] hover:border-[#CFA368]'
                  }`}
                >
                  <ClipboardList className="w-4 h-4 text-[#B88746]" />
                  <span>
                    {isInInquiryList
                      ? tr(
                          'موجود در فهرست من (حذف)',
                          'In My Inquiry List (Remove)',
                          'Dans ma sélection (Retirer)'
                        )
                      : tr('افزودن به فهرست استعلام', 'Add to Inquiry List', 'Ajouter au devis')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleCompareItem(product.id)}
                  className={`px-4 py-3.5 text-xs font-bold rounded-xl border transition-colors flex items-center gap-1.5 cursor-pointer ${
                    isInCompareList
                      ? 'bg-[#08111C] text-[#DDB47B] border-[#08111C]'
                      : 'bg-[#FFFFFF] text-[#0E1724] border-[#E9E6E0] hover:border-[#CFA368]'
                  }`}
                >
                  <Scale className="w-4 h-4 text-[#B88746]" />
                  <span>
                    {isInCompareList
                      ? tr('در برگه مقایسه', 'In Compare Sheet', 'Dans le comparateur')
                      : tr('مقایسه', 'Compare', 'Comparer')}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* بخش‌های پایین صفحه محصول */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-12 space-y-14">
        <div className="border-b border-[#E2DFD9] pb-4 flex flex-wrap items-center gap-6 text-xs font-bold text-[#0E1724]">
          <a href="#sec-specs" className="hover:text-[#B88746]">
            {tr('۰۱. مشخصات فنی استاندارد', '01. Standard Specifications', '01. Fiche technique')}
          </a>
          <span className="text-[#C9C2B4]">·</span>
          <a href="#sec-supply-path" className="hover:text-[#B88746]">
            {tr('۰۲. مسیر و شرایط عرضه', '02. Supply Channel & Terms', '02. Circuit & Conditions')}
          </a>
          <span className="text-[#C9C2B4]">·</span>
          <a href="#sec-overview" className="hover:text-[#B88746]">
            {tr('۰۳. معرفی کامل و بسته‌بندی', '03. Full Overview & Packaging', '03. Présentation & Écrin')}
          </a>
          <span className="text-[#C9C2B4]">·</span>
          <a href="#sec-docs" className="hover:text-[#B88746]">
            {tr(
              `۰۴. کاتالوگ PDF و مستندات (${productDocs.length})`,
              `04. PDF Catalogs & Certificates (${productDocs.length})`,
              `04. Catalogues PDF & Certificats (${productDocs.length})`
            )}
          </a>
        </div>

        {/* بخش ۱: جدول مشخصات فنی */}
        <section id="sec-specs" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-2">
            <span className="font-heading-doran text-sm font-black text-[#B88746] block tabular-nums">
              {tr('۰۱.', '01.', '01.')}
            </span>
            <h2 className="font-heading-doran text-xl lg:text-2xl font-black text-[#0E1724]">
              {tr(
                'مشخصات فنی و پارامترهای استاندارد',
                'Technical Specifications & Parameters',
                'Spécifications Gemmologiques & Techniques'
              )}
            </h2>
            <p className="text-xs text-[#5A626E] leading-relaxed">
              {tr(
                'مقادیر زیر بر اساس استاندارد مرجع گروه کالایی و برگه آنالیز سازنده ثبت شده است.',
                'Values below are recorded per reference industry standards and laboratory certificates.',
                'Les paramètres ci-dessous sont consignés selon les normes gemmologiques internationales et certificats d’analyse.'
              )}
            </p>
          </div>

          <div className="lg:col-span-8 bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] overflow-hidden divide-y divide-[#E9E6E0]">
            {Object.entries(product.attributes).map(([attrId, val], idx) => {
              const attrDef = attributes.find((a) => a.id === attrId);
              return (
                <div
                  key={attrId}
                  className={`grid grid-cols-1 sm:grid-cols-12 px-5 py-4 text-xs ${
                    idx % 2 === 0 ? 'bg-[#F6F5F2]/50' : 'bg-[#FFFFFF]'
                  }`}
                >
                  <div className="sm:col-span-5 font-bold text-[#0E1724]">
                    {attrDef ? attrDef.name : attrId}
                    {attrDef?.unit && (
                      <span className="text-[11px] font-normal text-[#5A626E] ms-1">
                        ({attrDef.unit})
                      </span>
                    )}
                  </div>
                  <div className="sm:col-span-7 font-mono-index font-bold text-[#0E1724] mt-1 sm:mt-0 dir-ltr text-end">
                    {val}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* بخش ۲: دیاگرام مسیر عرضه */}
        <section
          id="sec-supply-path"
          className="pt-10 border-t border-[#E2DFD9] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-4 space-y-2">
            <span className="font-heading-doran text-sm font-black text-[#B88746] block tabular-nums">
              {tr('۰۲.', '02.', '02.')}
            </span>
            <h2 className="font-heading-doran text-xl lg:text-2xl font-black text-[#0E1724]">
              {tr(
                'مسیر عرضه، حداقل سفارش و محدوده تحویل',
                'Supply Channel, MOQ & Delivery Coverage',
                'Circuit d’Approvisionnement & Livraison'
              )}
            </h2>
            <p className="text-xs text-[#5A626E] leading-relaxed">
              {tr(
                'زنجیره تأمین از تولیدکننده تا انبار مرکزی یا شبکه همکاران مجاز.',
                'End-to-end supply chain from producer to central vaults or authorized partner network.',
                'Chaîne traçable de l’extraction et de la taille jusqu’aux coffres centraux et partenaires agréés.'
              )}
            </p>
          </div>

          <div className="lg:col-span-8 space-y-4">
            {productOffers.map((offer) => {
              const sup = suppliers.find((s) => s.id === offer.supplierId);
              return (
                <SupplyPathDiagram
                  key={offer.id}
                  offer={offer}
                  supplier={sup}
                  brand={brand}
                  onNavigate={onNavigate}
                />
              );
            })}
          </div>
        </section>

        {/* بخش ۳: معرفی کامل، ویژگی‌ها و کاربردها */}
        <section
          id="sec-overview"
          className="pt-10 border-t border-[#E2DFD9] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-4 space-y-2">
            <span className="font-heading-doran text-sm font-black text-[#B88746] block tabular-nums">
              {tr('۰۳.', '03.', '03.')}
            </span>
            <h2 className="font-heading-doran text-xl lg:text-2xl font-black text-[#0E1724]">
              {tr(
                'معرفی کامل، اصالت و جزئیات بسته‌بندی',
                'Full Overview, Provenance & Packaging',
                'Description Détaillée, Provenance & Écrin'
              )}
            </h2>
          </div>

          <div className="lg:col-span-8 space-y-8">
            <p className="text-sm text-[#0E1724] leading-loose">{product.description}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-5 border-y border-[#E2DFD9] text-xs">
              <div>
                <span className="text-[#5A626E] block mb-1">
                  {tr('اصالت و مبدأ تولید:', 'Origin & Provenance:', 'Origine & Provenance :')}
                </span>
                <span className="font-bold text-[#0E1724] text-sm">{product.originInfo}</span>
              </div>
              <div>
                <span className="text-[#5A626E] block mb-1">
                  {tr('بسته‌بندی استاندارد:', 'Standard Packaging:', 'Conditionnement :')}
                </span>
                <span className="font-bold text-[#0E1724] text-sm">{product.packagingSummary}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <h3 className="font-heading-doran text-sm font-black text-[#0E1724] mb-3">
                  {tr('ویژگی‌های شاخص فنی', 'Key Technical Highlights', 'Points Techniques Clés')}
                </h3>
                <ul className="space-y-2.5">
                  {product.keyFeatures.map((feat, i) => (
                    <li key={i} className="text-xs text-[#0E1724] flex items-start gap-2">
                      <span className="text-[#B88746] font-bold tabular-nums">
                        {isLtr
                          ? `${EN_DIGITS[i] || `0${i + 1}`}.`
                          : `${PERSIAN_DIGITS[i] || `۰${i + 1}`}.`}
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {productIndustries.length > 0 && (
                <div>
                  <h3 className="font-heading-doran text-sm font-black text-[#0E1724] mb-3">
                    {tr('صنایع و کاربردهای مرتبط', 'Related Sectors & Applications', 'Secteurs Associés')}
                  </h3>
                  <div className="flex flex-col items-start gap-2">
                    {productIndustries.map((ind) => (
                      <button
                        key={ind.id}
                        type="button"
                        onClick={() => onNavigate({ page: 'industries', slug: ind.slug })}
                        className="text-xs font-bold text-[#0E1724] hover:text-[#B88746] underline decoration-[#CFA368] underline-offset-4 cursor-pointer"
                      >
                        {ind.name} {tr('←', '→', '→')}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* بخش ۴: کاتالوگ PDF و مستندات */}
        <section
          id="sec-docs"
          className="pt-10 border-t border-[#E2DFD9] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-4 space-y-2">
            <span className="font-heading-doran text-sm font-black text-[#B88746] block tabular-nums">
              {tr('۰۴.', '04.', '04.')}
            </span>
            <h2 className="font-heading-doran text-xl lg:text-2xl font-black text-[#0E1724]">
              {tr(
                'کاتالوگ PDF و گزارش‌های گوهرشناسی',
                'PDF Catalogs & Gemological Reports',
                'Catalogues PDF & Rapports Gemmologiques'
              )}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'downloads' })}
              className="text-xs font-bold text-[#B88746] hover:text-[#0E1724] inline-block pt-1 cursor-pointer"
            >
              {tr(
                'مشاهده آرشیو کامل کاتالوگ‌ها ←',
                'View Complete Catalog Archive →',
                'Voir l’archive complète →'
              )}
            </button>
          </div>

          <div className="lg:col-span-8">
            {productDocs.length === 0 ? (
              <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-[#0E1724]">
                  {tr(
                    'گزارش رسمی گوهرشناسی (GIA / IGI / GRS یا GPA Reports) منطبق با کد این اثر همراه با پاسخ استعلام ارسال می‌شود.',
                    'Official gemological reports (GIA / IGI / GRS or GPA Reports) specific to this item are provided with your inquiry response.',
                    'Les certificats gemmologiques officiels (GIA / IGI / GRS ou GPA Lab) correspondant à cette pièce accompagnent chaque réponse.'
                  )}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({
                      page: 'inquiry',
                      initialType: 'product_info',
                      preselectedProductId: product.id,
                    })
                  }
                  className="btn-gold-gradient px-5 py-2.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                >
                  {tr(
                    'درخواست گزارش گوهرشناسی',
                    'Request Gemological Report',
                    'Demander le certificat'
                  )}
                </button>
              </div>
            ) : (
              <div className="bg-[#FFFFFF] divide-y divide-[#E9E6E0] rounded-2xl border border-[#E9E6E0] overflow-hidden">
                {productDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-xs text-[#5A626E] mb-1">
                        {doc.documentType} · {tr('نسخه', 'Ver.', 'Réf.')} {doc.version} ·{' '}
                        {tr('حجم', 'Size', 'Taille')} {doc.fileSize}
                      </div>
                      <h3 className="font-heading-doran text-sm font-bold text-[#0E1724]">
                        {doc.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDownloadedDocId(doc.id)}
                      className="btn-gold-gradient px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 self-start sm:self-auto cursor-pointer"
                    >
                      <FileDown className="w-4 h-4" />
                      <span>
                        {downloadedDocId === doc.id
                          ? tr('آماده دریافت شد', 'Ready for Download', 'Prêt au téléchargement')
                          : tr('دریافت فایل PDF', 'Download PDF', 'Télécharger PDF')}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* محصولات مشابه */}
        {relatedProducts.length > 0 && (
          <section className="pt-10 border-t border-[#E2DFD9] space-y-6">
            <h2 className="font-heading-doran text-xl font-black text-[#0E1724]">
              {tr(
                'سایر کالاهای هم‌خانواده در کاتالوگ',
                'Related Catalog Items',
                'Pièces Associées au Catalogue'
              )}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProducts.map((rel) => (
                <StandardProductCard
                  key={rel.id}
                  product={rel}
                  categories={categories}
                  brands={brands}
                  supplyOffers={supplyOffers}
                  isInInquiryList={inquiryProductIds.includes(rel.id)}
                  isInCompareList={compareProductIds.includes(rel.id)}
                  onNavigate={onNavigate}
                  onToggleInquiryItem={onToggleInquiryItem}
                  onToggleCompareItem={onToggleCompareItem}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
