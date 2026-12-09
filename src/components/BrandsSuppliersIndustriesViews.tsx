import React, { useState, useMemo } from 'react';
import {
  BrandItem,
  SupplierItem,
  IndustryItem,
  ServiceItem,
  CategoryItem,
  ProductItem,
  SupplyOfferItem,
  ProductDocumentItem,
  KnowledgeArticle,
  IranProvinceHub,
  STUDIO_IMAGES,
  normalizePersianSearch,
} from '../data/tradeHouseData';
import { TradeHouseRoute } from './TradeHouseHeader';
import { StandardProductCard } from './CatalogAndProductViews';
import { ResilientImage } from './ResilientImage';
import { GpaLogoMotion } from './GpaLogoMotion';
import { tr, isDocumentEn } from '../utils/i18nCatalog';
import { ArrowLeft, FileDown, MapPin } from 'lucide-react';

const PERSIAN_DIGITS = ['۰۱', '۰۲', '۰۳', '۰۴', '۰۵', '۰۶', '۰۷', '۰۸', '۰۹'];
const EN_DIGITS = ['01', '02', '03', '04', '05', '06', '07', '08', '09'];
const idxDigit = (idx: number) =>
  isDocumentEn() ? EN_DIGITS[idx] || `0${idx + 1}` : PERSIAN_DIGITS[idx] || `۰${idx + 1}`;

/* ========================================================================== */
/* ۱. آرشیو برندها و پروفایل تک‌برند (چیدمان باز و مجله‌ای بدون بج‌های اضافه) */
/* ========================================================================== */
interface BrandsViewProps {
  selectedSlug?: string;
  brands: BrandItem[];
  products: ProductItem[];
  categories: CategoryItem[];
  supplyOffers: SupplyOfferItem[];
  inquiryProductIds: string[];
  compareProductIds: string[];
  onNavigate: (route: TradeHouseRoute) => void;
  onToggleInquiryItem: (product: ProductItem) => void;
  onToggleCompareItem: (productId: string) => void;
}

export const BrandsView: React.FC<BrandsViewProps> = ({
  selectedSlug,
  brands,
  products,
  categories,
  supplyOffers,
  inquiryProductIds,
  compareProductIds,
  onNavigate,
  onToggleInquiryItem,
  onToggleCompareItem,
}) => {
  const [ownershipFilter, setOwnershipFilter] = useState<'all' | 'own' | 'third_party'>('all');
  const selectedBrand = selectedSlug ? brands.find((b) => b.slug === selectedSlug) : undefined;

  const filteredBrands = useMemo(() => {
    return brands.filter((b) => {
      if (!b.isPublic) return false;
      if (ownershipFilter !== 'all' && b.ownershipType !== ownershipFilter) return false;
      return true;
    });
  }, [brands, ownershipFilter]);

  if (selectedBrand) {
    const brandProducts = products.filter(
      (p) => p.status === 'published' && p.brandId === selectedBrand.id
    );
    const brandCategories = categories.filter((c) =>
      brandProducts.some(
        (p) => p.primaryCategoryId === c.id || p.secondaryCategoryIds.includes(c.id)
      )
    );

    return (
      <div className="pb-16 bg-[#FAF9F6]">
        {/* بنر سرمه‌ای تیره پروفایل برند */}
        <section className="relative bg-[#08111C] text-white overflow-hidden pt-10 pb-20 lg:pt-12 lg:pb-24">
          <div className="absolute inset-0 z-0 overflow-hidden">
            <div key={selectedBrand.slug} className="w-full h-full animate-ken-burns">
              <ResilientImage
                src={STUDIO_IMAGES.gemLabCertification}
                alt={selectedBrand.name}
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
                {tr('خانه', 'Home')}
              </button>
              <span>/</span>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'brands' })}
                className="hover:text-[#DDB47B] cursor-pointer"
              >
                {tr('برندها و شرکای تجاری', 'Brands & Partners')}
              </button>
              <span>/</span>
              <span className="font-bold text-[#DDB47B]">{selectedBrand.name}</span>
            </nav>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
                  <span className="w-0.5 h-3.5 bg-[#DDB47B] inline-block" />
                  <span>{tr('شناسنامه برند و اصالت تأمین', 'Brand Dossier & Provenance')}</span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white">
                  {selectedBrand.name}
                </h1>
                {/* متادیتا بدون کپسول اضافه */}
                <div className="flex flex-wrap items-center gap-2.5 text-xs text-white/80">
                  <span className="text-[#DDB47B] font-bold">
                    {selectedBrand.relationshipLabel}
                  </span>
                  <span>·</span>
                  <span>
                    {tr('کشور مبدأ:', 'Origin:')} {selectedBrand.originCountry}
                  </span>
                  <span>·</span>
                  <span>{selectedBrand.verificationStatus}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'inquiry', initialType: 'supply_quote' })}
                  className="btn-gold-gradient px-6 py-3 rounded-xl text-xs font-bold cursor-pointer"
                >
                  {tr('درخواست اطلاعات تجاری این برند', 'Request Commercial Terms')}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'brands' })}
                  className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-bold cursor-pointer"
                >
                  {tr('بازگشت به آرشیو برندها', 'Back to Brands Archive')}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* بخش معرفی برند به صورت چیدمان دو ستونه تمیز */}
        <section className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-[#E2DFD9]">
            <div className="lg:col-span-8">
              <h2 className="text-xs font-bold text-[#B88746] mb-2">
                {tr('درباره برند و دامنه تأمین', 'About Brand & Supply Scope')}
              </h2>
              <p className="text-sm sm:text-base text-[#0E1724] leading-loose">
                {selectedBrand.description}
              </p>
            </div>

            <div className="lg:col-span-4 lg:border-s lg:border-[#E2DFD9] lg:ps-8 space-y-3">
              <span className="text-xs font-bold text-[#5A626E] block">
                {tr('گروه‌های کالایی مرتبط با این برند:', 'Related Product Divisions:')}
              </span>
              <div className="flex flex-col items-start gap-2">
                {brandCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onNavigate({ page: 'category-landing', slug: cat.slug })}
                    className="text-xs font-bold text-[#0E1724] hover:text-[#B88746] underline decoration-[#CFA368] underline-offset-4 cursor-pointer"
                  >
                    {cat.name} {tr('←', '→')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-10">
          <h2 className="text-2xl font-black text-[#0E1724] mb-6">
            {tr(
              `محصولات مرتبط با برند «${selectedBrand.name}» (${brandProducts.length})`,
              `Products by "${selectedBrand.name}" (${brandProducts.length})`
            )}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {brandProducts.map((prod) => (
              <StandardProductCard
                key={prod.id}
                product={prod}
                categories={categories}
                brands={brands}
                supplyOffers={supplyOffers}
                isInInquiryList={inquiryProductIds.includes(prod.id)}
                isInCompareList={compareProductIds.includes(prod.id)}
                onNavigate={onNavigate}
                onToggleInquiryItem={onToggleInquiryItem}
                onToggleCompareItem={onToggleCompareItem}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-16 bg-[#FAF9F6]">
      {/* ۱. هیرو سرمه‌ای تیره آرشیو برندها */}
      <section className="relative bg-[#08111C] text-white overflow-hidden pt-10 pb-24 lg:pt-14 lg:pb-28">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div key="brands-hero" className="w-full h-full animate-ken-burns">
            <ResilientImage
              src={STUDIO_IMAGES.gemLabCertification}
              alt={tr('برندها و شرکای تجاری', 'Brands & Commercial Partners')}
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
              {tr('خانه', 'Home')}
            </button>
            <span>/</span>
            <span className="font-bold text-[#DDB47B]">
              {tr('برندها و شرکای تجاری', 'Brands & Partners')}
            </span>
          </nav>

          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
              <span className="w-0.5 h-3.5 bg-[#DDB47B] inline-block" />
              <span>
                {tr(
                  'تفکیک شفاف اصالت برند از مسیر عرضه',
                  'Transparent Brand Provenance & Supply Channels'
                )}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight">
              <span className="text-white block">
                {tr('برندهای اختصاصی', 'Proprietary GPA Brands')}
              </span>
              <span className="text-gold-champagne block mt-1">
                {tr('و برندهای معتبر بین‌المللی', '& Certified International Partners')}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              {tr(
                'در پلتفرم بازرگانی ما، «برند مرتبط با محصول» یک موجودیت مستقل از «تأمین‌کننده» است و با نوع رابطه مستند معرفی می‌شود.',
                'Each brand in our catalog is independently verified and documented alongside its official supply relationship.'
              )}
            </p>
          </div>
        </div>
      </section>

      {/* ۲. نوار شناور فیلتر برندها */}
      <section className="relative z-20 -mt-12 max-w-[1400px] mx-auto px-4 sm:px-8">
        <div className="bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#E9E6E0] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: tr('همه برندها', 'All Brands') },
              { id: 'own', label: tr('برند اختصاصی مجموعه', 'Official GPA Brands') },
              { id: 'third_party', label: tr('برندهای همکار بیرونی', 'Partner Brands') },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setOwnershipFilter(tab.id as 'all' | 'own' | 'third_party')}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  ownershipFilter === tab.id
                    ? 'bg-[#08111C] text-[#DDB47B] shadow-sm'
                    : 'text-[#0E1724] hover:bg-[#F6F5F2]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'suppliers' })}
            className="text-xs font-bold text-[#B88746] hover:text-[#0E1724] flex items-center gap-1.5 cursor-pointer"
          >
            <span>{tr('مشاهده شبکه تأمین‌کنندگان همکار', 'View Partner Supplier Network')}</span>
            <ArrowLeft className={`w-4 h-4 ${isDocumentEn() ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </section>

      {/* ۳. کارت‌های برند */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBrands.map((brand, idx) => {
            const count = products.filter(
              (p) => p.status === 'published' && p.brandId === brand.id
            ).length;
            return (
              <div
                key={brand.id}
                onClick={() => onNavigate({ page: 'brands', slug: brand.slug })}
                className="bg-[#FFFFFF] hover:bg-white rounded-2xl border border-[#E9E6E0] hover:border-[#CFA368] p-6 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  <div className="flex items-baseline justify-between text-xs pb-3 mb-4 border-b border-[#E9E6E0]">
                    <span className="text-lg font-black text-[#B88746] tabular-nums">
                      {idxDigit(idx)}
                    </span>
                    <span className="font-bold text-[#0E1724] text-[11px]">
                      {brand.relationshipLabel}
                    </span>
                  </div>

                  <h2 className="text-xl font-black text-[#0E1724] group-hover:text-[#B88746] transition-colors mb-1">
                    {brand.name}
                  </h2>
                  <div className="text-xs text-[#5A626E] mb-3">
                    {tr('کشور مبدأ:', 'Origin:')} {brand.originCountry} · {brand.verificationStatus}
                  </div>
                  <p className="text-xs text-[#5A626E] leading-relaxed mb-6">
                    {brand.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E9E6E0] flex items-center justify-between text-xs">
                  <span className="font-bold text-[#B88746] tabular-nums">
                    {count} {tr('محصول در کاتالوگ', 'Catalog Items')}
                  </span>
                  <span className="font-bold text-[#0E1724] group-hover:text-[#B88746] flex items-center gap-1">
                    <span>{tr('پروفایل برند', 'Brand Profile')}</span>
                    <ArrowLeft className={`w-3.5 h-3.5 text-[#B88746] ${isDocumentEn() ? 'rotate-180' : ''}`} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ========================================================================== */
/* ۲. پروفایل تأمین‌کنندگان عمومی (چیدمان باز بدون باکس در باکس)             */
/* ========================================================================== */
interface SuppliersViewProps {
  selectedSlug?: string;
  suppliers: SupplierItem[];
  supplyOffers: SupplyOfferItem[];
  products: ProductItem[];
  categories: CategoryItem[];
  brands: BrandItem[];
  inquiryProductIds: string[];
  compareProductIds: string[];
  onNavigate: (route: TradeHouseRoute) => void;
  onToggleInquiryItem: (product: ProductItem) => void;
  onToggleCompareItem: (productId: string) => void;
}

export const SuppliersView: React.FC<SuppliersViewProps> = ({
  selectedSlug,
  suppliers,
  supplyOffers,
  products,
  categories,
  brands,
  inquiryProductIds,
  compareProductIds,
  onNavigate,
  onToggleInquiryItem,
  onToggleCompareItem,
}) => {
  const [typeFilter, setTypeFilter] = useState<'all' | 'internal' | 'partner'>('all');
  const selectedSupplier = selectedSlug
    ? suppliers.find((s) => s.slug === selectedSlug)
    : undefined;

  const publicSuppliers = useMemo(() => {
    return suppliers.filter((s) => {
      if (!s.isPublic) return false;
      if (typeFilter !== 'all' && s.supplierType !== typeFilter) return false;
      return true;
    });
  }, [suppliers, typeFilter]);

  if (selectedSupplier) {
    const supplierOffers = supplyOffers.filter(
      (o) => o.supplierId === selectedSupplier.id && o.isPublic
    );
    const suppliedProducts = products.filter((p) =>
      supplierOffers.some((o) => o.productId === p.id)
    );

    return (
      <div className="pb-16 bg-[#FAF9F6]">
        <section className="relative bg-[#08111C] text-white overflow-hidden pt-10 pb-20 lg:pt-12 lg:pb-24">
          <div className="absolute inset-0 z-0 overflow-hidden">
            <div key={selectedSupplier.slug} className="w-full h-full animate-ken-burns">
              <ResilientImage
                src={STUDIO_IMAGES.heroGemologyRough}
                alt={selectedSupplier.name}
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
                خانه
              </button>
              <span>/</span>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'suppliers' })}
                className="hover:text-[#DDB47B] cursor-pointer"
              >
                شبکه تأمین‌کنندگان
              </button>
              <span>/</span>
              <span className="font-bold text-[#DDB47B]">{selectedSupplier.name}</span>
            </nav>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B] mb-2">
                  <span className="w-0.5 h-3.5 bg-[#DDB47B] inline-block" />
                  <span>{selectedSupplier.supplierTypeLabel}</span>
                </div>
                <h1 className="text-3xl lg:text-5xl font-black text-white">
                  {selectedSupplier.name}
                </h1>
                <p className="text-xs sm:text-sm text-[#DDB47B] font-semibold mt-2">
                  حوزه تخصصی: {selectedSupplier.specialty}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate({ page: 'suppliers' })}
                className="self-start lg:self-auto px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-bold cursor-pointer"
              >
                بازگشت به فهرست تأمین‌کنندگان
              </button>
            </div>
          </div>
        </section>

        {/* جزئیات تأمین‌کننده با خطوط جداکننده عمودی (بدون باکس داخل باکس) */}
        <section className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-10">
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] p-6 lg:p-10 space-y-8">
            <p className="text-sm sm:text-base text-[#0E1724] leading-loose max-w-4xl">
              {selectedSupplier.description}
            </p>

            <div className="pt-6 border-t border-[#E9E6E0] grid grid-cols-1 md:grid-cols-3 gap-8 md:divide-x md:divide-x-reverse md:divide-[#E9E6E0]">
              <div>
                <h3 className="text-xs font-black text-[#B88746] mb-3">
                  ۰۱. حوزه‌های توانمندی عملیاتی
                </h3>
                <ul className="space-y-2 text-xs text-[#0E1724]">
                  {selectedSupplier.capabilities.map((cap, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#B88746] font-bold">·</span>
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:pr-8">
                <h3 className="text-xs font-black text-[#B88746] mb-3">
                  ۰۲. اسناد و گواهی‌های تأییدشده
                </h3>
                <ul className="space-y-2 text-xs text-[#0E1724]">
                  {selectedSupplier.certificationRecords.map((cert, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#B88746] font-bold">·</span>
                      <span>{cert}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:pr-8">
                <h3 className="text-xs font-black text-[#B88746] mb-3">
                  ۰۳. محدوده خدمات و هماهنگی
                </h3>
                <p className="text-xs text-[#0E1724] font-bold mb-2">
                  مناطق تحت پوشش: {selectedSupplier.serviceRegions.join('، ')}
                </p>
                <p className="text-xs text-[#5A626E] leading-relaxed">
                  {selectedSupplier.publicContact}
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-12">
          <h2 className="text-2xl font-black text-[#0E1724] pb-4 mb-6 border-b border-[#E2DFD9]">
            کالاهای عرضه‌شده از مسیر «{selectedSupplier.name}» ({suppliedProducts.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {suppliedProducts.map((prod) => (
              <StandardProductCard
                key={prod.id}
                product={prod}
                categories={categories}
                brands={brands}
                supplyOffers={supplyOffers}
                isInInquiryList={inquiryProductIds.includes(prod.id)}
                isInCompareList={compareProductIds.includes(prod.id)}
                onNavigate={onNavigate}
                onToggleInquiryItem={onToggleInquiryItem}
                onToggleCompareItem={onToggleCompareItem}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-16 bg-[#FAF9F6]">
      <section className="relative bg-[#08111C] text-white overflow-hidden pt-10 pb-24 lg:pt-14 lg:pb-28">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div key="suppliers-hero" className="w-full h-full animate-ken-burns">
            <ResilientImage
              src={STUDIO_IMAGES.heroGemologyRough}
              alt="شبکه تأمین‌کنندگان"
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
              خانه
            </button>
            <span>/</span>
            <span className="font-bold text-[#DDB47B]">شبکه تأمین‌کنندگان</span>
          </nav>

          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
              <span className="w-0.5 h-3.5 bg-[#DDB47B] inline-block" />
              <span>زنجیره تأمین مستقیم و شبکه همکاران مجاز</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight">
              <span className="text-white block">واحد تأمین مستقیم</span>
              <span className="text-gold-champagne block mt-1">و شبکه تأمین‌کنندگان همکار</span>
            </h1>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              آشنایی با بازوهای تأمین مستقیم مجموعه و تأمین‌کنندگان ارزیابی‌شده شبکه در سراسر کشور.
            </p>
          </div>
        </div>
      </section>

      <section className="relative z-20 -mt-12 max-w-[1400px] mx-auto px-4 sm:px-8">
        <div className="bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#E9E6E0] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'همه تأمین‌کنندگان' },
              { id: 'internal', label: 'واحد مستقیم مجموعه' },
              { id: 'partner', label: 'همکاران شبکه' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTypeFilter(t.id as 'all' | 'internal' | 'partner')}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  typeFilter === t.id
                    ? 'bg-[#08111C] text-[#DDB47B]'
                    : 'text-[#0E1724] hover:bg-[#F6F5F2]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onNavigate({ page: 'inquiry', initialType: 'supplier_registration' })
            }
            className="btn-gold-gradient px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
          >
            + ثبت پیشنهاد تأمین (همکاری به عنوان تأمین‌کننده)
          </button>
        </div>
      </section>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {publicSuppliers.map((sup, idx) => (
            <div
              key={sup.id}
              onClick={() => onNavigate({ page: 'suppliers', slug: sup.slug })}
              className="bg-[#FFFFFF] hover:bg-white rounded-2xl border border-[#E9E6E0] hover:border-[#CFA368] p-6 lg:p-8 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between cursor-pointer group"
            >
              <div>
                <div className="flex items-baseline justify-between text-xs pb-3 mb-4 border-b border-[#E9E6E0]">
                  <span className="text-xl font-black text-[#B88746] tabular-nums">
                    {PERSIAN_DIGITS[idx] || `۰${idx + 1}`}
                  </span>
                  <span className="font-bold text-[#0E1724]">{sup.supplierTypeLabel}</span>
                </div>
                <h2 className="text-xl font-black text-[#0E1724] group-hover:text-[#B88746] transition-colors mb-1">
                  {sup.name}
                </h2>
                <p className="text-xs font-bold text-[#B88746] mb-3">{sup.specialty}</p>
                <p className="text-xs text-[#5A626E] leading-relaxed mb-5">{sup.description}</p>
                <div className="pt-3 border-t border-[#E9E6E0] text-xs text-[#0E1724]">
                  <span className="text-[#5A626E]">{tr('مناطق تحت پوشش: ', 'Service Regions: ')}</span>
                  <span className="font-semibold">{sup.serviceRegions.join(' · ')}</span>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-[#E9E6E0] flex items-center justify-between text-xs">
                <span className="text-[#5A626E]">{sup.verificationStatus}</span>
                <span className="font-bold text-[#0E1724] group-hover:text-[#B88746] flex items-center gap-1">
                  <span>{tr('مشاهده پروفایل و کالاها', 'View Profile & Catalog')}</span>
                  <ArrowLeft className={`w-3.5 h-3.5 text-[#B88746] ${isDocumentEn() ? 'rotate-180' : ''}`} />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ========================================================================== */
/* ۳. صفحه صنعت و کاربرد — INDUSTRY LANDING                                    */
/* ========================================================================== */
interface IndustriesViewProps {
  selectedSlug?: string;
  industries: IndustryItem[];
  categories: CategoryItem[];
  products: ProductItem[];
  brands: BrandItem[];
  supplyOffers: SupplyOfferItem[];
  inquiryProductIds: string[];
  compareProductIds: string[];
  onNavigate: (route: TradeHouseRoute) => void;
  onToggleInquiryItem: (product: ProductItem) => void;
  onToggleCompareItem: (productId: string) => void;
}

export const IndustriesView: React.FC<IndustriesViewProps> = ({
  selectedSlug,
  industries,
  categories,
  products,
  brands,
  supplyOffers,
  inquiryProductIds,
  compareProductIds,
  onNavigate,
  onToggleInquiryItem,
  onToggleCompareItem,
}) => {
  const activeIndustry = selectedSlug
    ? industries.find((i) => i.slug === selectedSlug) || industries[0]
    : industries[0];

  const industryCategories = categories.filter((c) =>
    activeIndustry.relatedCategoryIds.includes(c.id)
  );
  const industryProducts = products.filter(
    (p) => p.status === 'published' && p.industryIds.includes(activeIndustry.id)
  );

  return (
    <div className="pb-16 bg-[#FAF9F6]">
      {/* ۱. هیرو سرمه‌ای تیره صنعت */}
      <section className="relative bg-[#08111C] text-white overflow-hidden pt-10 pb-24 lg:pt-14 lg:pb-28">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div key={activeIndustry.slug} className="w-full h-full animate-ken-burns">
            <ResilientImage
              src={activeIndustry.image || STUDIO_IMAGES.heroFineJewelry}
              alt={activeIndustry.name}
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
              خانه
            </button>
            <span>/</span>
            <span className="font-bold text-[#DDB47B]">صنایع و کاربردها</span>
            <span>/</span>
            <span className="text-white font-bold">{activeIndustry.name}</span>
          </nav>

          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
              <span className="w-0.5 h-3.5 bg-[#DDB47B] inline-block" />
              <span>راهکارهای تأمین به تفکیک صنعت</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight">
              <span className="text-white block">{activeIndustry.name}</span>
              <span className="text-gold-champagne block mt-1 text-2xl sm:text-3xl">
                تأمین مستند متریال و تجهیزات خطوط تولید
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
              {activeIndustry.shortDescription}
            </p>
          </div>
        </div>
      </section>

      {/* ۲. نوار شناور انتخاب صنایع با شماره‌گذاری فارسی */}
      <section className="relative z-20 -mt-14 max-w-[1400px] mx-auto px-4 sm:px-8">
        <div className="bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#E9E6E0] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {industries.map((ind, idx) => {
            const isSelected = ind.id === activeIndustry.id;
            return (
              <button
                key={ind.id}
                type="button"
                onClick={() => onNavigate({ page: 'industries', slug: ind.slug })}
                className={`text-right p-4 rounded-xl transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#08111C] text-white shadow-md'
                    : 'text-[#0E1724] hover:bg-[#F6F5F2]'
                }`}
              >
                <div className="text-xs font-black text-[#DDB47B] mb-1 tabular-nums">
                  {PERSIAN_DIGITS[idx] || `۰${idx + 1}`}
                </div>
                <div className="text-sm font-black mb-1">{ind.name}</div>
                <p
                  className={`text-xs line-clamp-2 ${
                    isSelected ? 'text-white/75' : 'text-[#5A626E]'
                  }`}
                >
                  {ind.shortDescription}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* ۳. جزئیات چالش‌ها و خدمات تأمین صنعت */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-10 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6 py-2">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#B88746] mb-2">
                <span className="w-0.5 h-3.5 bg-[#B88746] inline-block" />
                <span>الزامات و استانداردهای تأمین</span>
              </div>
              <h2 className="text-2xl font-black text-[#0E1724] mb-4">
                نیازهای فنی و اولویت‌های تأمین در {activeIndustry.name}
              </h2>
              <p className="text-sm text-[#0E1724] leading-loose">
                {activeIndustry.challengesAndNeeds}
              </p>
            </div>

            <div className="pt-4 border-t border-[#E2DFD9] flex flex-wrap items-center gap-4">
              <span className="text-xs font-bold text-[#5A626E]">گروه‌های کالایی مرتبط:</span>
              {industryCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onNavigate({ page: 'category-landing', slug: cat.slug })}
                  className="text-xs font-bold text-[#0E1724] hover:text-[#B88746] underline decoration-[#CFA368] underline-offset-4 cursor-pointer"
                >
                  {cat.name} ←
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#0B1726] text-white rounded-2xl border border-white/10 p-6 lg:p-8 flex flex-col justify-between shadow-xl">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
                <span className="w-0.5 h-3.5 bg-[#DDB47B] inline-block" />
                <span>خدمات تأمین اختصاصی این صنعت</span>
              </div>
              <ul className="space-y-3.5 text-xs sm:text-sm text-white/90">
                {activeIndustry.providedServices.map((srv, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="text-xs font-black text-[#DDB47B] tabular-nums shrink-0">
                      {PERSIAN_DIGITS[i] || `۰${i + 1}`}.
                    </span>
                    <span>{srv}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6 mt-6 border-t border-white/10">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'inquiry', initialType: 'supply_quote' })}
                className="btn-gold-gradient w-full py-3 rounded-xl text-xs font-bold cursor-pointer"
              >
                ثبت استعلام تأمین برای این صنعت ←
              </button>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-black text-[#0E1724] pb-4 mb-6 border-b border-[#E2DFD9]">
            کالاهای پرکاربرد در «{activeIndustry.name}» ({industryProducts.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {industryProducts.map((prod) => (
              <StandardProductCard
                key={prod.id}
                product={prod}
                categories={categories}
                brands={brands}
                supplyOffers={supplyOffers}
                isInInquiryList={inquiryProductIds.includes(prod.id)}
                isInCompareList={compareProductIds.includes(prod.id)}
                onNavigate={onNavigate}
                onToggleInquiryItem={onToggleInquiryItem}
                onToggleCompareItem={onToggleCompareItem}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================== */
/* ۴. صفحه خدمات و تأمین — چیدمان باز با شماره‌گذاری تایپوگرافیک فارسی        */
/* ========================================================================== */
interface ServicesViewProps {
  selectedSlug?: string;
  services: ServiceItem[];
  onNavigate: (route: TradeHouseRoute) => void;
}

export const ServicesView: React.FC<ServicesViewProps> = ({
  selectedSlug,
  services,
  onNavigate,
}) => {
  const activeService = selectedSlug
    ? services.find((s) => s.slug === selectedSlug) || services[0]
    : services[0];

  return (
    <div className="pb-16 bg-[#FAF9F6]">
      {/* ۱. هیرو سرمه‌ای تیره خدمات و تأمین */}
      <section className="relative bg-[#08111C] text-white overflow-hidden pt-10 pb-24 lg:pt-14 lg:pb-28">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div key={activeService.slug} className="w-full h-full animate-ken-burns">
            <ResilientImage
              src={STUDIO_IMAGES.airCargo}
              alt="خدمات و راهکارهای تأمین"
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
              {tr('خانه', 'Home')}
            </button>
            <span>/</span>
            <span className="font-bold text-[#DDB47B]">
              {tr('خدمات و راهکارهای تأمین', 'Gemological & Supply Services')}
            </span>
          </nav>

          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
              <span className="w-0.5 h-3.5 bg-[#DDB47B] inline-block" />
              <span>
                {tr(
                  'روش‌های تأمین، صدور شناسنامه گوهرشناسی و لجستیک بازرگانی',
                  'Gemological Reports, Certification & Trade Supply Solutions'
                )}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight">
              <span className="text-white block">
                {tr('خدمات گوهرشناسی و ظرفیت‌های بازرگانی', 'Gemological Services & Trade Capabilities')}
              </span>
              <span className="text-gold-champagne block mt-1">
                {tr('و دو مسیر شفاف عرضه کالا', '& Dual Transparent Supply Channels')}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
              {tr(
                'تأمین سریع و مستند همراه با شناسنامه‌های معتبر بین‌المللی و ایرانی از طریق موجودی مستقیم مجموعه یا شبکه همکاران.',
                'Certified international and Iranian gemological reports alongside direct vault supply and partner network sourcing.'
              )}
            </p>
          </div>
        </div>
      </section>

      {/* ۲. نوار شناور انتخاب راهکارها */}
      <section className="relative z-20 -mt-14 max-w-[1400px] mx-auto px-4 sm:px-8">
        <div className="bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#E9E6E0] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {services.map((srv, idx) => {
            const isSelected = srv.id === activeService.id;
            return (
              <button
                key={srv.id}
                type="button"
                onClick={() => onNavigate({ page: 'services', slug: srv.slug })}
                className={`text-start p-4 rounded-xl transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#08111C] text-white shadow-md'
                    : 'text-[#0E1724] hover:bg-[#F6F5F2]'
                }`}
              >
                <div className="text-xs font-black text-[#DDB47B] mb-1 tabular-nums">
                  {idxDigit(idx)}
                </div>
                <div className="text-sm font-black mb-1">{srv.name}</div>
                <p
                  className={`text-xs line-clamp-2 ${
                    isSelected ? 'text-white/75' : 'text-[#5A626E]'
                  }`}
                >
                  {srv.shortSummary}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* ۳. جزئیات راهکار انتخاب‌شده بدون باکس در باکس */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-10 space-y-12">
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] p-6 lg:p-10 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E9E6E0]">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#B88746] mb-1.5">
                <span className="w-0.5 h-3.5 bg-[#B88746] inline-block" />
                <span>{tr('شرح فرآیند اجرایی', 'Operational Workflow')}</span>
              </div>
              <h2 className="text-2xl lg:text-4xl font-black text-[#0E1724] mb-2">
                {activeService.name}
              </h2>
              <p className="text-sm text-[#5A626E] max-w-3xl">{activeService.shortSummary}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'inquiry', initialType: 'supply_quote' })}
              className="btn-gold-gradient self-start lg:self-auto px-6 py-3 rounded-xl text-xs font-bold cursor-pointer"
            >
              {tr('ثبت استعلام در این مسیر عرضه ←', 'Submit Inquiry for This Service →')}
            </button>
          </div>

          {/* ۴ گام اجرایی با شماره‌های تایپوگرافیک بزرگ و خطوط عمودی */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:divide-x md:divide-x-reverse md:divide-[#E9E6E0]">
            {activeService.processSteps.map((step, i) => (
              <div key={i} className={i > 0 ? 'md:ps-6' : ''}>
                <div className="text-2xl font-black text-[#B88746] mb-2 tabular-nums">
                  {idxDigit(i)}
                </div>
                <p className="text-xs sm:text-sm font-bold text-[#0E1724] leading-relaxed">
                  {step}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t border-[#E9E6E0]">
            <div className="lg:col-span-5 bg-[#0B1726] text-white rounded-xl p-6 space-y-3">
              <h3 className="text-sm font-black text-[#DDB47B]">
                {tr('دامنه و شرایط اجرایی', 'Scope & Execution Terms')}
              </h3>
              <p className="text-xs text-white/85 leading-loose">
                {activeService.scopeAndConditions}
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#E9E6E0]">
              <h3 className="text-sm font-black text-[#0E1724] pb-3">
                {tr('پرسش‌های متداول', 'Frequently Asked Questions')}
              </h3>
              {activeService.faqs.map((f, i) => (
                <div key={i} className="py-4">
                  <div className="text-xs font-black text-[#0E1724] mb-1.5">{f.q}</div>
                  <p className="text-xs text-[#5A626E] leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================== */
/* ۵. صفحه درباره مجموعه (چیدمان مجله‌ای و لوگوموشن رسمی GPA در هیرو)           */
/* ========================================================================== */
interface AboutAndCoverageViewProps {
  initialSubtab?: 'company' | 'capabilities' | 'certificates' | 'map';
  hubs: IranProvinceHub[];
  onNavigate: (route: TradeHouseRoute) => void;
}

export const AboutAndCoverageView: React.FC<AboutAndCoverageViewProps> = ({
  hubs,
  onNavigate,
}) => {
  const [activeHubId, setActiveHubId] = useState<string>(hubs[0]?.id || 'hub-tehran');
  const activeHub = hubs.find((h) => h.id === activeHubId) || hubs[0];

  return (
    <div className="pb-16 bg-[#FAF9F6]">
      {/* ۱. هیرو سرمه‌ای تیره درباره مجموعه */}
      <section className="relative bg-[#08111C] text-white overflow-hidden pt-10 pb-24 lg:pt-14 lg:pb-28">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div key="about-hero" className="w-full h-full animate-ken-burns">
            <ResilientImage
              src={STUDIO_IMAGES.heroFineJewelry}
              alt={tr('درباره مجموعه و توانمندی‌های بازرگانی', 'About Goharan Pars Arvand')}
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
              {tr('خانه', 'Home')}
            </button>
            <span>/</span>
            <span className="font-bold text-[#DDB47B]">
              {tr('درباره مجموعه', 'About Us')}
            </span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
                <span className="w-0.5 h-3.5 bg-[#DDB47B] inline-block" />
                <span>
                  {tr(
                    'هویت رسمی، گوهرسنگ‌های شناسنامه‌دار و کلکسیون‌ها · گوهران پارس اروند',
                    'CERTIFIED GEMSTONES, FINE JEWELRY & COLLECTIONS · GPA UNIVERSE'
                  )}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight">
                <span className="text-white block">
                  {tr('شرکت گوهران پارس اروند', 'GPA UNIVERSE')}
                </span>
                <span className="text-gold-champagne block mt-1 text-2xl sm:text-3xl lg:text-4xl">
                  {tr(
                    'گوهرسنگ‌های فاخر، جواهرات دست‌ساز و خدمات گوهرشناسی (GPA)',
                    'Certified Gemstones, Fine Jewelry & Gemological Services'
                  )}
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                {tr(
                  'پیوند میان معادن اصیل، گوهرتراشان و کارگاه‌های جواهرسازی با کلکسیونرها، گالری‌ها و خریداران عمده در سراسر جهان؛ بر پایه شفافیت شناسنامه گوهرشناسی و اصالت آثار در مجموعه گوهران پارس اروند.',
                  'Connecting primary gemstone mines and master ateliers with collectors, fine jewelry houses, and wholesale buyers worldwide through certified gemological authenticity.'
                )}
              </p>
            </div>

            {/* لوگوموشن رسمی GPA در هیروی صفحه درباره مجموعه */}
            <div className="w-full max-w-[360px] shrink-0 self-start lg:self-center">
              <GpaLogoMotion
                language={isDocumentEn() ? 'en' : 'fa'}
                variant="ivory-card"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ۲. کارت شناور ۴ رکن توانمندی بازرگانی با اعداد تایپوگرافیک طلایی و خطوط عمودی */}
      <section className="relative z-20 -mt-14 max-w-[1400px] mx-auto px-4 sm:px-8">
        <div className="bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#E9E6E0] p-6 lg:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:divide-x lg:divide-x-reverse lg:divide-[#E9E6E0]">
          <div>
            <span className="text-2xl font-black text-[#B88746] block mb-2 tabular-nums">
              {tr('۰۱', '01')}
            </span>
            <h3 className="text-sm font-black text-[#0E1724]">
              {tr('تضمین اصالت و کیفیت', 'Certified Authenticity & Quality')}
            </h3>
            <p className="text-xs text-[#5A626E] mt-1.5 leading-relaxed">
              {tr(
                'ارائه شناسنامه گوهرشناسی بین‌المللی (GIA / IGI / GRS) و گزارش اختصاصی GPA Reports برای هر اثر و گوهرسنگ.',
                'International gemological reports (GIA / IGI / GRS) and official GPA Reports accompanying every gemstone and jewelry piece.'
              )}
            </p>
          </div>

          <div className="lg:ps-6">
            <span className="text-2xl font-black text-[#B88746] block mb-2 tabular-nums">
              {tr('۰۲', '02')}
            </span>
            <h3 className="text-sm font-black text-[#0E1724]">
              {tr('ظرفیت تأمین متنوع', 'Multi-Division Supply Capacity')}
            </h3>
            <p className="text-xs text-[#5A626E] mt-1.5 leading-relaxed">
              {tr(
                'پوشش هم‌زمان عرضه مستقیم از خزانه و انبار مرکزی و تأمین از شبکه همکاران.',
                'Simultaneous direct supply from GPA central vaults and verified partner networks.'
              )}
            </p>
          </div>

          <div className="lg:ps-6">
            <span className="text-2xl font-black text-[#B88746] block mb-2 tabular-nums">
              {tr('۰۳', '03')}
            </span>
            <h3 className="text-sm font-black text-[#0E1724]">
              {tr('شبکه شرکای ارزیابی‌شده', 'Vetted Partner Network')}
            </h3>
            <p className="text-xs text-[#5A626E] mt-1.5 leading-relaxed">
              {tr(
                'همکاری با تولیدکنندگان، کارگاه‌های جواهرسازی و واردکنندگان دارای مجوز رسمی.',
                'Long-term partnerships with licensed producers, master jewelers, and authorized importers.'
              )}
            </p>
          </div>

          <div className="lg:ps-6">
            <span className="text-2xl font-black text-[#B88746] block mb-2 tabular-nums">
              {tr('۰۴', '04')}
            </span>
            <h3 className="text-sm font-black text-[#0E1724]">
              {tr('پوشش ۵ قطب کلیدی ایران', '5 Strategic Regional Hubs')}
            </h3>
            <p className="text-xs text-[#5A626E] mt-1.5 leading-relaxed">
              {tr(
                'ارسال منظم به تهران، اصفهان، منطقه آزاد اروند و بنادر جنوب، خراسان و شمال غرب.',
                'Regular insured dispatch across Tehran, Isfahan, Arvand Free Zone & Southern Ports, Khorasan, and NW Iran.'
              )}
            </p>
          </div>
        </div>
      </section>

      {/* ۳. قطب‌های عملیاتی و نقشه پوشش */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-12 space-y-12">
        <section className="space-y-6">
          <div className="pb-4 border-b border-[#E2DFD9]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#B88746] mb-1.5">
              <span className="w-0.5 h-3.5 bg-[#B88746] inline-block" />
              <span>{tr('پوشش جغرافیایی و لجستیکی', 'Geographical & Logistics Coverage')}</span>
            </div>
            <h2 className="text-2xl font-black text-[#0E1724]">
              {tr(
                'قطب‌های عملیاتی و محدوده عرضه در سراسر ایران',
                'Operational Hubs & Nationwide Supply Coverage'
              )}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-2">
              {hubs.map((hub, idx) => {
                const isSelected = hub.id === activeHub.id;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    onClick={() => setActiveHubId(hub.id)}
                    className={`w-full text-start p-4 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-[#08111C] text-white border-[#08111C] shadow-md'
                        : 'bg-[#FFFFFF] text-[#0E1724] border-[#E9E6E0] hover:border-[#CFA368]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-black text-[#DDB47B] tabular-nums">
                        {idxDigit(idx)}
                      </span>
                      <span className="text-sm font-bold">{hub.name}</span>
                    </div>
                    <MapPin className="w-4 h-4 shrink-0 text-[#DDB47B]" />
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 bg-[#0B1726] text-white rounded-2xl border border-white/10 p-6 lg:p-8 space-y-6 relative overflow-hidden">
              <div className="absolute inset-0 world-dots-bg opacity-35 pointer-events-none" />
              <div className="relative z-10 space-y-5">
                <div>
                  <h3 className="text-xl font-black text-white">{activeHub.name}</h3>
                  <p className="text-xs font-bold text-[#DDB47B] mt-1">{activeHub.roleTitle}</p>
                </div>

                {/* اطلاعات قطب با خطوط جداکننده عمودی (بدون باکس داخل باکس) */}
                <div className="py-5 border-y border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:divide-x sm:divide-x-reverse sm:divide-white/10 text-xs">
                  <div>
                    <span className="text-white/65 block mb-1">
                      {tr('شهرها و مراکز تحت پوشش:', 'Covered Cities & Zones:')}
                    </span>
                    <span className="font-bold text-white leading-relaxed">
                      {activeHub.coveredCities}
                    </span>
                  </div>
                  <div className="sm:ps-6">
                    <span className="text-white/65 block mb-1">
                      {tr('زمان‌بندی معمول هماهنگی:', 'Typical Dispatch Lead Time:')}
                    </span>
                    <span className="font-bold text-[#DDB47B] leading-relaxed">
                      {activeHub.leadTimeNote}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-xs font-bold text-white/80 block mb-2">
                    {tr('خدمات فعال در این محدوده:', 'Active Services in This Hub:')}
                  </span>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-white/90">
                    {activeHub.activeServices.map((srv, i) => (
                      <React.Fragment key={i}>
                        {i > 0 && <span className="text-[#DDB47B]">·</span>}
                        <span>{srv}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* بنر تیره ارتباط مستقیم */}
        <section className="bg-[#08111C] text-white rounded-2xl border border-white/10 p-8 lg:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
              <span className="w-0.5 h-3.5 bg-[#DDB47B] inline-block" />
              <span>{tr('مستندات رسمی و هماهنگی جلسات', 'Official Documentation & Executive Meetings')}</span>
            </div>
            <h2 className="text-2xl font-black text-white">
              {tr(
                'مجوزها، استانداردهای کنترل کیفیت و ارتباط مستقیم با واحد بازرگانی',
                'Quality Control Standards, Gemological Certificates & Direct Commercial Desk'
              )}
            </h2>
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
              {tr(
                'برای دریافت مستندات ثبتی، گواهی‌های نمایندگی مجاز یا هماهنگی جلسه حضوری با مدیران گروه کالا، از طریق درگاه درخواست تجاری اقدام فرمایید.',
                'To request corporate registration documents, gemological lab certificates, or schedule an executive meeting with our division directors, submit a commercial inquiry.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'inquiry' })}
            className="btn-gold-gradient px-6 py-3.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer"
          >
            {tr('ارتباط با واحد بازرگانی ←', 'Contact Commercial Desk →')}
          </button>
        </section>
      </div>
    </div>
  );
};

/* ========================================================================== */
/* ۶. مرکز دانش، دانلودها و نتایج جست‌وجو                                      */
/* ========================================================================== */
interface KnowledgeAndDownloadsViewProps {
  mode: 'knowledge' | 'downloads' | 'search';
  selectedArticleSlug?: string;
  searchQuery?: string;
  articles: KnowledgeArticle[];
  documents: ProductDocumentItem[];
  products: ProductItem[];
  categories: CategoryItem[];
  brands: BrandItem[];
  suppliers: SupplierItem[];
  supplyOffers: SupplyOfferItem[];
  inquiryProductIds: string[];
  compareProductIds: string[];
  onNavigate: (route: TradeHouseRoute) => void;
  onToggleInquiryItem: (product: ProductItem) => void;
  onToggleCompareItem: (productId: string) => void;
}

export const KnowledgeAndDownloadsView: React.FC<KnowledgeAndDownloadsViewProps> = ({
  mode,
  selectedArticleSlug,
  searchQuery = '',
  articles,
  documents,
  products,
  categories,
  brands,
  supplyOffers,
  inquiryProductIds,
  compareProductIds,
  onNavigate,
  onToggleInquiryItem,
  onToggleCompareItem,
}) => {
  const [docTypeFilter, setDocTypeFilter] = useState<string>('all');
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [searchTab, setSearchTab] = useState<
    'all' | 'products' | 'categories' | 'brands' | 'articles'
  >('all');

  // ۱. کاتالوگ‌ها و اسناد فنی (Downloads)
  if (mode === 'downloads') {
    const filteredDocs = documents.filter(
      (d) => docTypeFilter === 'all' || d.documentType === docTypeFilter
    );

    return (
      <div className="pb-16 bg-[#FAF9F6]">
        <section className="relative bg-[#08111C] text-white overflow-hidden pt-10 pb-20 lg:pt-14 lg:pb-24">
          <div className="absolute inset-0 z-0 overflow-hidden">
            <div key="downloads-hero" className="w-full h-full animate-ken-burns">
              <ResilientImage
                src={STUDIO_IMAGES.gemLabCertification}
                alt="کاتالوگ‌ها و گزارش‌های گوهرشناسی"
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
                خانه
              </button>
              <span>/</span>
              <span className="font-bold text-[#DDB47B]">کاتالوگ‌ها و گزارش‌های گوهرشناسی</span>
            </nav>

            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
                <span className="w-0.5 h-3.5 bg-[#DDB47B] inline-block" />
                <span>مرکز رسمی کاتالوگ‌ها و اسناد اصالت گوهران پارس اروند</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight">
                <span className="text-white block">آرشیو کاتالوگ‌ها،</span>
                <span className="text-gold-champagne block mt-1">گزارش‌های گوهرشناسی و لوک‌بوک کلکسیون‌ها</span>
              </h1>
              <p className="text-xs sm:text-sm text-white/80">
                دریافت مستقیم کاتالوگ‌های فصلی گوهرسنگ‌ها و جواهرات، نمونه گزارش‌های آزمایشگاهی (GIA / GRS / GPA) و دفترچه کلکسیون‌های ایرانی (PDF).
              </p>
            </div>
          </div>
        </section>

        <section className="relative z-20 -mt-10 max-w-[1400px] mx-auto px-4 sm:px-8">
          <div className="bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#E9E6E0] p-5 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-bold text-[#0E1724] tabular-nums">
              فیلتر بر اساس نوع کاتالوگ یا گزارش ({filteredDocs.length} فایل):
            </span>
            <select
              value={docTypeFilter}
              onChange={(e) => setDocTypeFilter(e.target.value)}
              className="bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-4 py-2.5 text-xs font-bold text-[#0E1724] outline-none"
            >
              <option value="all">همه کاتالوگ‌ها و اسناد ({documents.length})</option>
              <option value="کاتالوگ PDF">کاتالوگ PDF</option>
              <option value="گزارش گوهرشناسی (GIA/GRS/GPA)">گزارش گوهرشناسی (GIA/GRS/GPA)</option>
              <option value="راهنمای درجه‌بندی و اصالت">راهنمای درجه‌بندی و اصالت</option>
              <option value="دفترچه کلکسیون (Lookbook)">دفترچه کلکسیون (Lookbook)</option>
            </select>
          </div>
        </section>

        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-8">
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] divide-y divide-[#E9E6E0] overflow-hidden shadow-xs">
            {filteredDocs.map((doc) => {
              const relatedProd = products.find((p) => p.id === doc.productId);
              return (
                <div
                  key={doc.id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#F6F5F2]/60 transition-colors"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A626E] mb-1">
                      <span className="font-mono-index font-bold text-[#B88746]">{doc.format}</span>
                      <span>·</span>
                      <span className="font-bold text-[#0E1724]">{doc.documentType}</span>
                      <span>·</span>
                      <span>حجم {doc.fileSize}</span>
                      <span>·</span>
                      <span>نسخه {doc.version}</span>
                      {relatedProd && (
                        <>
                          <span>·</span>
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate({ page: 'product-detail', slug: relatedProd.slug })
                            }
                            className="underline font-bold text-[#B88746] hover:text-[#0E1724] cursor-pointer"
                          >
                            کالای مرتبط: {relatedProd.name}
                          </button>
                        </>
                      )}
                    </div>
                    <h3 className="text-sm font-black text-[#0E1724]">{doc.title}</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDownloadedId(doc.id)}
                    className="btn-gold-gradient px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 self-start md:self-auto cursor-pointer"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>{downloadedId === doc.id ? 'آماده دریافت شد' : 'دریافت فایل PDF'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ۲. نتایج جست‌وجو
  if (mode === 'search') {
    const q = normalizePersianSearch(searchQuery);
    const matchedProducts = products.filter(
      (p) =>
        p.status === 'published' &&
        normalizePersianSearch(
          `${p.name} ${p.productCode} ${p.shortDescription} ${p.synonyms.join(' ')}`
        ).includes(q)
    );
    const matchedCategories = categories.filter((c) =>
      normalizePersianSearch(`${c.name} ${c.latinLabel} ${c.shortDescription}`).includes(q)
    );
    const matchedBrands = brands.filter((b) =>
      normalizePersianSearch(`${b.name} ${b.latinName} ${b.description}`).includes(q)
    );
    const matchedArticles = articles.filter((a) =>
      normalizePersianSearch(`${a.title} ${a.summary}`).includes(q)
    );

    const totalCount =
      matchedProducts.length +
      matchedCategories.length +
      matchedBrands.length +
      matchedArticles.length;

    return (
      <div className="pb-16 bg-[#FAF9F6]">
        <section className="relative bg-[#08111C] text-white overflow-hidden pt-10 pb-20 lg:pt-12 lg:pb-24">
          <div className="absolute inset-0 hero-diagonal-overlay" />
          <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-8 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
              <span className="w-0.5 h-3.5 bg-[#DDB47B] inline-block" />
              <span>جست‌وجوی سراسری در کاتالوگ و مستندات</span>
            </div>
            <h1 className="text-2xl lg:text-4xl font-black text-white tabular-nums">
              نتایج جست‌وجو برای «<span className="text-[#DDB47B]">{searchQuery}</span>» (
              {totalCount} مورد)
            </h1>
          </div>
        </section>

        <section className="relative z-20 -mt-10 max-w-[1400px] mx-auto px-4 sm:px-8">
          <div className="bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#E9E6E0] p-4 flex flex-wrap gap-2">
            {[
              { id: 'all', label: `همه (${totalCount})` },
              { id: 'products', label: `محصولات (${matchedProducts.length})` },
              { id: 'categories', label: `دسته‌ها (${matchedCategories.length})` },
              { id: 'brands', label: `برندها (${matchedBrands.length})` },
              { id: 'articles', label: `مقالات و راهنماها (${matchedArticles.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() =>
                  setSearchTab(
                    t.id as 'all' | 'products' | 'categories' | 'brands' | 'articles'
                  )
                }
                className={`px-4 py-2 text-xs font-bold rounded-xl cursor-pointer ${
                  searchTab === t.id
                    ? 'bg-[#08111C] text-[#DDB47B]'
                    : 'text-[#0E1724] hover:bg-[#F6F5F2]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </section>

        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-8">
          {totalCount === 0 ? (
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] p-12 text-center space-y-4">
              <h3 className="text-lg font-black text-[#0E1724]">
                نتیجه‌ای برای عبارت «{searchQuery}» یافت نشد
              </h3>
              <p className="text-xs text-[#5A626E] max-w-md mx-auto">
                عبارت را کوتاه‌تر کنید، در دسته‌های اصلی جست‌وجو نمایید یا درخواست راهنمایی فنی ثبت کنید.
              </p>
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'products' })}
                  className="px-5 py-2.5 border border-[#0E1724] text-xs font-bold rounded-xl cursor-pointer"
                >
                  مشاهده دسته‌ها و کاتالوگ
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'inquiry', initialType: 'technical' })}
                  className="btn-gold-gradient px-5 py-2.5 text-xs font-bold rounded-xl cursor-pointer"
                >
                  ارسال درخواست راهنمایی
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-10">
              {(searchTab === 'all' || searchTab === 'products') &&
                matchedProducts.length > 0 && (
                  <div>
                    <h2 className="text-lg font-black text-[#0E1724] mb-4">
                      محصولات ({matchedProducts.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {matchedProducts.map((prod) => (
                        <StandardProductCard
                          key={prod.id}
                          product={prod}
                          categories={categories}
                          brands={brands}
                          supplyOffers={supplyOffers}
                          isInInquiryList={inquiryProductIds.includes(prod.id)}
                          isInCompareList={compareProductIds.includes(prod.id)}
                          onNavigate={onNavigate}
                          onToggleInquiryItem={onToggleInquiryItem}
                          onToggleCompareItem={onToggleCompareItem}
                        />
                      ))}
                    </div>
                  </div>
                )}

              {(searchTab === 'all' || searchTab === 'categories') &&
                matchedCategories.length > 0 && (
                  <div className="pt-6 border-t border-[#E2DFD9]">
                    <h2 className="text-base font-black text-[#0E1724] mb-4">
                      دسته‌ها ({matchedCategories.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {matchedCategories.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onNavigate({ page: 'category-landing', slug: c.slug })}
                          className="text-right p-4 rounded-xl bg-[#FFFFFF] border border-[#E9E6E0] hover:border-[#CFA368] cursor-pointer"
                        >
                          <div className="text-sm font-black text-[#0E1724]">{c.name}</div>
                          <div className="text-xs text-[#5A626E] mt-1">{c.shortDescription}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              {(searchTab === 'all' || searchTab === 'brands') && matchedBrands.length > 0 && (
                <div className="pt-6 border-t border-[#E2DFD9]">
                  <h2 className="text-base font-black text-[#0E1724] mb-4">
                    برندها ({matchedBrands.length})
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {matchedBrands.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => onNavigate({ page: 'brands', slug: b.slug })}
                        className="text-right p-4 rounded-xl bg-[#FFFFFF] border border-[#E9E6E0] hover:border-[#CFA368] cursor-pointer"
                      >
                        <div className="text-sm font-black text-[#0E1724]">{b.name}</div>
                        <div className="text-xs text-[#5A626E] mt-1">{b.relationshipLabel}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ۳. مرکز دانش (Knowledge Center)
  const activeArticle = selectedArticleSlug
    ? articles.find((a) => a.slug === selectedArticleSlug)
    : undefined;

  if (activeArticle) {
    const relatedProducts = products.filter((p) =>
      activeArticle.relatedProductIds.includes(p.id)
    );

    return (
      <div className="pb-16 bg-[#FAF9F6]">
        <section className="relative bg-[#08111C] text-white overflow-hidden pt-10 pb-24 lg:pt-14 lg:pb-28">
          <div className="absolute inset-0 z-0 overflow-hidden">
            <div key={activeArticle.slug} className="w-full h-full animate-ken-burns">
              <ResilientImage
                src={activeArticle.image}
                alt={activeArticle.title}
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="absolute inset-0 hero-diagonal-overlay" />
            <div className="absolute inset-0 hero-diagonal-beam pointer-events-none" />
          </div>

          <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-8 space-y-4">
            <nav className="flex items-center gap-2 text-xs text-white/70">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'home' })}
                className="hover:text-[#DDB47B] cursor-pointer"
              >
                خانه
              </button>
              <span>/</span>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'knowledge' })}
                className="hover:text-[#DDB47B] cursor-pointer"
              >
                مرکز دانش
              </button>
              <span>/</span>
              <span className="font-bold text-[#DDB47B]">{activeArticle.title}</span>
            </nav>

            <div className="max-w-3xl space-y-3">
              <div className="text-xs text-[#DDB47B] font-bold">
                {activeArticle.category} · زمان مطالعه: {activeArticle.readingTime} ·{' '}
                {activeArticle.publishedAt}
              </div>
              <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">
                {activeArticle.title}
              </h1>
            </div>
          </div>
        </section>

        <section className="relative z-20 -mt-14 max-w-[1100px] mx-auto px-4 sm:px-8">
          <article className="bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#E9E6E0] p-6 lg:p-12 space-y-8">
            <p className="text-sm sm:text-base font-semibold text-[#0E1724] leading-relaxed pb-6 border-b border-[#E9E6E0]">
              {activeArticle.summary}
            </p>
            <div className="space-y-8">
              {activeArticle.contentSections.map((sec, i) => (
                <div key={i} className="space-y-2">
                  <h2 className="text-lg font-black text-[#0E1724]">
                    <span className="text-sm text-[#B88746] ml-2 tabular-nums">
                      {PERSIAN_DIGITS[i] || `۰${i + 1}`}.
                    </span>
                    {sec.heading}
                  </h2>
                  <p className="text-sm text-[#5A626E] leading-loose">{sec.body}</p>
                </div>
              ))}
            </div>
          </article>
        </section>

        {relatedProducts.length > 0 && (
          <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-12">
            <h2 className="text-xl font-black text-[#0E1724] pb-4 mb-6 border-b border-[#E2DFD9]">
              کالاهای مرتبط با این مقاله تخصصی
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProducts.map((prod) => (
                <StandardProductCard
                  key={prod.id}
                  product={prod}
                  categories={categories}
                  brands={brands}
                  supplyOffers={supplyOffers}
                  isInInquiryList={inquiryProductIds.includes(prod.id)}
                  isInCompareList={compareProductIds.includes(prod.id)}
                  onNavigate={onNavigate}
                  onToggleInquiryItem={onToggleInquiryItem}
                  onToggleCompareItem={onToggleCompareItem}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const featuredArticle = articles[0];
  const secondaryArticles = articles.slice(1);

  return (
    <div className="pb-16 bg-[#FAF9F6]">
      <section className="relative bg-[#08111C] text-white overflow-hidden pt-10 pb-24 lg:pt-14 lg:pb-28">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div key="knowledge-hero" className="w-full h-full animate-ken-burns">
            <ResilientImage
              src={STUDIO_IMAGES.airCargo}
              alt={tr('مرکز دانش و آموزش گوهرشناسی', 'Gemological Education & Knowledge Center')}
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
              {tr('خانه', 'Home')}
            </button>
            <span>/</span>
            <span className="font-bold text-[#DDB47B]">
              {tr('آموزش و مرکز دانش', 'Education & Knowledge Center')}
            </span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
                <span className="w-0.5 h-3.5 bg-[#DDB47B] inline-block" />
                <span>
                  {tr(
                    'آموزش گوهرشناسی، یادداشت‌های بازار و راهنماهای استاندارد فنی',
                    'Gemological Education, Market Insights & Technical Standards'
                  )}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight">
                <span className="text-white block">
                  {tr('آموزش و مرکز دانش،', 'Education & Knowledge Center,')}
                </span>
                <span className="text-gold-champagne block mt-1">
                  {tr(
                    'مقالات تخصصی گوهرشناسی و راهنماهای خرید',
                    'Gemological Guides & Trade Intelligence'
                  )}
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-white/80">
                {tr(
                  'تحلیل‌های کاربردی متصل به گوهرسنگ‌ها، کلکسیون‌ها و استانداردهای گوهرشناسی برای تصمیم‌گیری دقیق‌تر در خرید.',
                  'Practical insights on gemstone grading, origin verification, and international gemological standards for informed collecting.'
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate({ page: 'downloads' })}
              className="btn-gold-gradient self-start lg:self-auto px-6 py-3 rounded-xl text-xs font-bold cursor-pointer"
            >
              {tr('آرشیو کاتالوگ‌های PDF ←', 'PDF Catalog Archive →')}
            </button>
          </div>
        </div>
      </section>

      <section className="relative z-20 -mt-14 max-w-[1400px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {featuredArticle && (
            <article
              onClick={() => onNavigate({ page: 'knowledge', slug: featuredArticle.slug })}
              className="lg:col-span-7 bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#E9E6E0] hover:border-[#CFA368] p-6 lg:p-8 cursor-pointer flex flex-col justify-between group transition-all"
            >
              <div>
                <div className="aspect-[16/9] bg-[#0B1726] rounded-xl mb-6 overflow-hidden border border-[#E9E6E0]">
                  <ResilientImage
                    src={featuredArticle.image}
                    alt={featuredArticle.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="text-xs text-[#5A626E] mb-2">
                  <span className="text-[#B88746] font-bold">
                    {tr('۰۱ · یادداشت برگزیده', '01 · Featured Guide')}
                  </span>
                  <span> · </span>
                  <span>{featuredArticle.category}</span>
                  <span> · </span>
                  <span>{featuredArticle.readingTime}</span>
                </div>
                <h2 className="text-xl lg:text-2xl font-black text-[#0E1724] group-hover:text-[#B88746] transition-colors mb-3">
                  {featuredArticle.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#5A626E] leading-relaxed">
                  {featuredArticle.summary}
                </p>
              </div>

              <div className="pt-5 mt-6 border-t border-[#E9E6E0] flex items-center justify-between text-xs font-bold text-[#0E1724]">
                <span>{tr('مطالعه یادداشت کامل', 'Read Full Article')}</span>
                <ArrowLeft className={`w-4 h-4 text-[#B88746] ${isDocumentEn() ? 'rotate-180' : ''}`} />
              </div>
            </article>
          )}

          <div className="lg:col-span-5 flex flex-col gap-6">
            {secondaryArticles.map((art, idx) => (
              <article
                key={art.id}
                onClick={() => onNavigate({ page: 'knowledge', slug: art.slug })}
                className="bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#E9E6E0] hover:border-[#CFA368] p-6 cursor-pointer flex-1 flex flex-col justify-between group transition-all"
              >
                <div>
                  <div className="text-xs text-[#5A626E] mb-2">
                    <span className="text-[#B88746] font-bold tabular-nums">
                      {idxDigit(idx + 1)}
                    </span>
                    <span> · </span>
                    <span>{art.category}</span>
                    <span> · </span>
                    <span>{art.readingTime}</span>
                  </div>
                  <h3 className="text-lg font-black text-[#0E1724] group-hover:text-[#B88746] transition-colors mb-2">
                    {art.title}
                  </h3>
                  <p className="text-xs text-[#5A626E] leading-relaxed line-clamp-3">
                    {art.summary}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-[#E9E6E0] flex items-center justify-between text-xs font-bold text-[#0E1724]">
                  <span>{tr('مطالعه راهنما', 'Read Guide')}</span>
                  <ArrowLeft className={`w-3.5 h-3.5 text-[#B88746] ${isDocumentEn() ? 'rotate-180' : ''}`} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
