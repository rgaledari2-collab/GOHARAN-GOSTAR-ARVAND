import React, { useState, useMemo } from 'react';
import {
  SHOWCASE_PRODUCTS,
  ShowcaseProductItem,
  Product3DShowcaseType,
} from '../data/tradingData';
import { ResilientImage } from './ResilientImage';
import {
  PackageCheck,
  Ship,
  Factory,
  Box,
  FileSpreadsheet,
  FlaskConical,
  ArrowUpLeft,
  ShieldCheck,
  MapPin,
  Scale,
  CheckCircle2,
} from 'lucide-react';

interface ProductShowroomWindowProps {
  onInspectIn3DStage: (modelType: Product3DShowcaseType, product: ShowcaseProductItem) => void;
  onOpenProformaForProduct: (catalogId: string) => void;
  onRequestSampleOrOrder: (product: ShowcaseProductItem, mode: 'sample' | 'bulk-order') => void;
}

const STOCK_FILTERS: {
  id: 'all' | ShowcaseProductItem['stockStatus'];
  label: string;
  sublabel: string;
}[] = [
  { id: 'all', label: 'همه کالاهای عرضه‌شده', sublabel: '۶ ردیف استراتژیک' },
  {
    id: 'ready-warehouse',
    label: 'موجود در انبار (تحویل فوری)',
    sublabel: 'انبار تهران و بندرعباس',
  },
  {
    id: 'on-water',
    label: 'محموله‌های روی آب (در حال حمل)',
    sublabel: 'واگذاری پشت گمرک / بارنامه',
  },
  {
    id: 'factory-order',
    label: 'تامین مستقیم از کارخانه مبدا',
    sublabel: 'سفارش‌گذاری اختصاصی OEM',
  },
];

const CATEGORY_FILTERS: {
  id: 'all' | ShowcaseProductItem['category'];
  label: string;
}[] = [
  { id: 'all', label: 'همه دپارتمان‌ها' },
  { id: 'metals', label: 'فلزات و استنلس استیل' },
  { id: 'petrochemical', label: 'پلیمر و مواد شیمیایی' },
  { id: 'electronics', label: 'ابزار دقیق و اتوماسیون' },
  { id: 'machinery', label: 'ماشین‌آلات خطوط تولید' },
];

export const ProductShowroomWindow: React.FC<ProductShowroomWindowProps> = ({
  onInspectIn3DStage,
  onOpenProformaForProduct,
  onRequestSampleOrOrder,
}) => {
  const [stockFilter, setStockFilter] = useState<'all' | ShowcaseProductItem['stockStatus']>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ShowcaseProductItem['category']>('all');
  const [selectedProductId, setSelectedProductId] = useState<string>(SHOWCASE_PRODUCTS[0].id);

  const filteredProducts = useMemo(() => {
    return SHOWCASE_PRODUCTS.filter((item) => {
      const matchStock = stockFilter === 'all' || item.stockStatus === stockFilter;
      const matchCat = categoryFilter === 'all' || item.category === categoryFilter;
      return matchStock && matchCat;
    });
  }, [stockFilter, categoryFilter]);

  const activeProduct = useMemo(() => {
    const found = filteredProducts.find((p) => p.id === selectedProductId);
    return found || filteredProducts[0] || SHOWCASE_PRODUCTS[0];
  }, [filteredProducts, selectedProductId]);

  const renderStockStatusBadge = (status: ShowcaseProductItem['stockStatus'], text: string) => {
    if (status === 'ready-warehouse') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold">
          <PackageCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>{text}</span>
        </span>
      );
    }
    if (status === 'on-water') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#090F1D] text-[#D4AF37] border border-[#D4AF37]/50 text-[11px] font-bold">
          <Ship className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
          <span>{text}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 text-slate-200 border border-slate-600 text-[11px] font-bold">
        <Factory className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
        <span>{text}</span>
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Top Filter Architecture: Supply Readiness + Commodity Sector */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3.5 border-b border-slate-200">
          <div>
            <span className="text-[11px] font-mono-tabular font-bold text-[#9A7209] block">
              MOLA COMMODITY & PRODUCT SHOWROOM · ویترین رسمی عرضه کالای بازرگانی
            </span>
            <h3 className="font-heading-doran text-base sm:text-lg font-extrabold text-[#090F1D] mt-0.5">
              کلکسیون کالاهای آماده تحویل در انبار، محموله‌های روی آب و تامین مستقیم کارخانه
            </h3>
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {CATEGORY_FILTERS.map((cat) => {
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#090F1D] text-[#D4AF37]'
                      : 'bg-[#F6F5F2] text-slate-700 hover:bg-slate-200/70'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 Supply Readiness Modes (The ultimate B2B trading differentiator) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {STOCK_FILTERS.map((sf) => {
            const isSelected = stockFilter === sf.id;
            return (
              <button
                key={sf.id}
                type="button"
                onClick={() => setStockFilter(sf.id)}
                className={`text-right p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  isSelected
                    ? 'bg-[#090F1D] text-white border-[#090F1D] shadow-sm'
                    : 'bg-[#FFFFFF] text-[#090F1D] border-slate-200/90 hover:border-[#C59B27]'
                }`}
              >
                <div>
                  <div className="text-xs font-extrabold">{sf.label}</div>
                  <div
                    className={`text-[11px] mt-0.5 ${
                      isSelected ? 'text-[#D4AF37]' : 'text-slate-500'
                    }`}
                  >
                    {sf.sublabel}
                  </div>
                </div>
                <div
                  className={`w-2.5 h-2.5 rounded-full ${
                    isSelected ? 'bg-[#D4AF37]' : 'bg-slate-300'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split View: Right = Product Cards Grid (5 cols), Left = Deep Commercial Passport & Spec Sheet (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Right Column (5 cols in RTL): Selectable B2B Product Cards */}
        <div className="lg:col-span-5 space-y-3">
          {filteredProducts.map((prod) => {
            const isSelected = prod.id === activeProduct.id;
            return (
              <button
                key={prod.id}
                type="button"
                onClick={() => setSelectedProductId(prod.id)}
                className={`w-full text-right p-4 rounded-2xl border transition-all cursor-pointer block ${
                  isSelected
                    ? 'bg-[#090F1D] text-white border-2 border-[#D4AF37] shadow-lg'
                    : 'bg-white text-[#090F1D] border-slate-200/90 hover:border-[#C59B27]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`text-[10px] font-mono-tabular font-bold px-2 py-0.5 rounded ${
                      isSelected
                        ? 'bg-[#D4AF37] text-[#090F1D]'
                        : 'bg-[#F6F5F2] text-[#9A7209]'
                    }`}
                  >
                    {prod.code} · {prod.categoryLabel}
                  </span>
                  <span
                    className={`text-[11px] font-mono-tabular font-bold ${
                      isSelected ? 'text-[#D4AF37]' : 'text-slate-600'
                    }`}
                  >
                    {prod.priceIndication}
                  </span>
                </div>

                <h4 className="font-heading-doran text-sm sm:text-base font-extrabold leading-snug mb-1.5">
                  {prod.title}
                </h4>

                <div
                  className={`text-[11px] font-mono-tabular truncate mb-3 ${
                    isSelected ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {prod.latinGrade}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-current/10 text-[11px]">
                  <span
                    className={
                      prod.stockStatus === 'ready-warehouse'
                        ? isSelected
                          ? 'text-emerald-300 font-bold'
                          : 'text-emerald-700 font-bold'
                        : isSelected
                        ? 'text-[#D4AF37] font-semibold'
                        : 'text-[#9A7209] font-semibold'
                    }
                  >
                    ● {prod.stockBadgeText}
                  </span>
                  <span className={isSelected ? 'text-slate-300' : 'text-slate-500'}>
                    {prod.availableLotQty.split('(')[0]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Left Column (7 cols in RTL): Detailed B2B Product Vault & Commercial Passport */}
        <div className="lg:col-span-7 bg-white border-2 border-[#090F1D] rounded-2xl overflow-hidden shadow-md">
          {/* Top Visual Banner with Stock Badge & Origin */}
          <div className="relative h-52 sm:h-60 w-full bg-[#090F1D] overflow-hidden">
            <ResilientImage
              src={activeProduct.image}
              alt={activeProduct.title}
              className="w-full h-full object-cover opacity-65"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090F1D] via-[#090F1D]/55 to-transparent" />

            <div className="absolute top-4 right-4 left-4 flex flex-wrap items-center justify-between gap-2">
              {renderStockStatusBadge(activeProduct.stockStatus, activeProduct.stockBadgeText)}
              <span className="px-3 py-1 rounded-md bg-[#090F1D]/90 text-[#D4AF37] border border-[#D4AF37]/40 text-xs font-mono-tabular font-bold">
                {activeProduct.code}
              </span>
            </div>

            <div className="absolute bottom-4 right-5 left-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <div className="text-xs font-mono-tabular text-[#D4AF37] mb-0.5">
                  {activeProduct.latinGrade}
                </div>
                <h3 className="font-heading-doran text-lg sm:text-xl font-extrabold text-white leading-snug">
                  {activeProduct.title}
                </h3>
              </div>
              <div className="bg-[#FFFFFF] text-[#090F1D] px-3.5 py-2 rounded-xl border border-[#D4AF37] shrink-0 text-left">
                <span className="text-[10px] font-bold text-slate-500 block">
                  بازه قیمت پایه بازرگانی
                </span>
                <span className="text-sm font-mono-tabular font-extrabold text-[#9A7209]">
                  {activeProduct.priceIndication}
                </span>
              </div>
            </div>
          </div>

          {/* Commercial & Warehouse Passport Body */}
          <div className="p-5 sm:p-6 space-y-5">
            {/* 4 Key Commercial Supply Boxes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FFFFFF] border border-[#C59B27]/35 rounded-xl p-4">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#9A7209] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[11px] font-bold text-slate-500 block">
                    محل موجودی و تحویل کالا:
                  </span>
                  <span className="text-xs font-extrabold text-[#090F1D]">
                    {activeProduct.availableLotQty}
                  </span>
                  <span className="text-[11px] text-slate-600 block mt-0.5">
                    {activeProduct.warehouseLocation}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#9A7209] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[11px] font-bold text-slate-500 block">
                    برند و کشور سازنده (Origin):
                  </span>
                  <span className="text-xs font-extrabold text-[#090F1D]">
                    {activeProduct.brandAndOrigin}
                  </span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {activeProduct.certificates.map((cert) => (
                      <span
                        key={cert}
                        className="px-1.5 py-0.5 rounded bg-[#090F1D] text-[#D4AF37] text-[10px] font-mono-tabular font-semibold"
                      >
                        {cert}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 pt-2 border-t border-slate-200/80">
                <Box className="w-4 h-4 text-[#9A7209] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[11px] font-bold text-slate-500 block">
                    استاندارد بسته‌بندی بازرگانی:
                  </span>
                  <span className="text-xs font-semibold text-[#090F1D]">
                    {activeProduct.packagingSpec}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 pt-2 border-t border-slate-200/80">
                <Scale className="w-4 h-4 text-[#9A7209] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[11px] font-bold text-slate-500 block">
                    حداقل سفارش (MOQ) و شرایط پرداخت:
                  </span>
                  <span className="text-xs font-extrabold text-[#090F1D] block">
                    {activeProduct.moq}
                  </span>
                  <span className="text-[11px] text-slate-600 block mt-0.5">
                    {activeProduct.paymentTerms}
                  </span>
                </div>
              </div>
            </div>

            {/* Technical Spec Table */}
            <div>
              <h4 className="font-heading-doran text-xs font-extrabold text-[#090F1D] mb-2.5 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#9A7209]" />
                <span>جدول مشخصات فنی و گریدهای قابل عرضه (Technical Datasheet):</span>
              </h4>
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
                {activeProduct.technicalSpecs.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 px-4 py-2.5 text-xs bg-white hover:bg-slate-50/80"
                  >
                    <span className="sm:col-span-4 font-bold text-slate-600">
                      {spec.label}:
                    </span>
                    <span className="sm:col-span-8 font-semibold text-[#090F1D]">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sample & Lab Analysis Policy Banner */}
            <div className="bg-[#090F1D] text-white rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border border-[#D4AF37]/40">
              <div className="flex items-center gap-2.5">
                <FlaskConical className="w-5 h-5 text-[#D4AF37] shrink-0" />
                <div>
                  <span className="text-[11px] font-bold text-[#D4AF37] block">
                    سیاست ارسال نمونه و آنالیز آزمایشگاهی (Sample & COA Desk)
                  </span>
                  <span className="text-xs text-slate-200">
                    {activeProduct.samplePolicy}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onRequestSampleOrOrder(activeProduct, 'sample')}
                className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-[#D4AF37] border border-[#D4AF37]/40 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                درخواست نمونه و برگه آنالیز
              </button>
            </div>

            {/* 3 Primary B2B Product Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onInspectIn3DStage(activeProduct.model3DType, activeProduct)}
                className="py-3 px-4 rounded-xl bg-[#FFFFFF] hover:bg-[#F2F0EC] text-[#090F1D] border-2 border-[#090F1D] font-extrabold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Box className="w-4 h-4 text-[#9A7209] shrink-0" />
                <span>نمایش ماکت ۳بعدی کالا در تالار</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenProformaForProduct(activeProduct.catalogId)}
                className="py-3 px-4 rounded-xl bg-[#090F1D] hover:bg-[#162038] text-[#D4AF37] border border-[#D4AF37]/50 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 shrink-0" />
                <span>صدور آنی پیش‌فاکتور (PI)</span>
              </button>

              <button
                type="button"
                onClick={() => onRequestSampleOrOrder(activeProduct, 'bulk-order')}
                className="py-3 px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#090F1D] font-extrabold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm"
              >
                <span>رزرو موجودی و ثبت سفارش خرید</span>
                <ArrowUpLeft className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
