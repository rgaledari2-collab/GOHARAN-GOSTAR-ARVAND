import React, { useState, useEffect } from 'react';
import {
  ProductItem,
  ProductDocumentItem,
  CategoryItem,
  BrandItem,
  SupplierItem,
  SupplyOfferItem,
  AttributeDefinition,
  InquiryLineItem,
  InquiryTypeCode,
  INQUIRY_TYPE_META,
  InquirySubmissionRecord,
  InquiryWorkflowStatus,
  INQUIRY_STATUS_LABELS,
  STUDIO_IMAGES,
} from '../data/tradeHouseData';
import type { SiteConfig, SiteLanguage } from '../config/siteConfig';
import { TradeHouseRoute } from './TradeHouseHeader';
import { ResilientImage } from './ResilientImage';
import { VaultEmptyState } from './VaultEmptyState';
import { ClientHandoverChecklist } from './ClientHandoverChecklist';
import { tr, isDocumentEn } from '../utils/i18nCatalog';
import { ACF_GEMOLOGY_FIELD_GROUP_JSON } from '../utils/wpWooAndAcfMapper';
import {
  ClipboardList,
  Trash2,
  CheckCircle2,
  X,
  Phone,
  Mail,
  MapPin,
  AlertCircle,
  Send,
  ArrowLeft,
  ArrowRight,
  History,
  Shield,
} from 'lucide-react';

const getInquiryShortCode = (code: InquiryTypeCode): string => {
  const map: Record<InquiryTypeCode, [string, string]> = {
    product_info: ['۰۱ · استعلام مشخصات کالا', '01 · Product & Gem Specifications'],
    supply_quote: ['۰۲ · استعلام شرایط عرضه', '02 · Supply Terms & Commercial Quote'],
    technical: ['۰۳ · مشاوره فنی و گوهرشناسی', '03 · Gemological & Technical Consultation'],
    partnership: ['۰۴ · همکاری تجاری مستمر', '04 · Long-Term B2B Partnership'],
    supplier_registration: ['۰۵ · ثبت در شبکه تأمین', '05 · Supplier Network Registration'],
    general: ['۰۶ · ارتباط با واحد بازرگانی', '06 · Direct Commercial Desk Contact'],
  };
  return isDocumentEn() ? map[code][1] : map[code][0];
};

const getInquiryMetaText = (code: InquiryTypeCode): { title: string; purpose: string } => {
  if (!isDocumentEn()) return INQUIRY_TYPE_META[code];
  const enMap: Record<InquiryTypeCode, { title: string; purpose: string }> = {
    product_info: {
      title: 'Product & Gem Specifications',
      purpose: 'Request technical datasheets, gemological certificates, or origin details.',
    },
    supply_quote: {
      title: 'Supply Terms & B2B Quote',
      purpose: 'Inquire about availability, MOQ, packaging, and delivery lead time.',
    },
    technical: {
      title: 'Gemological & Technical Advisory',
      purpose: 'Consult with our gemologists and materials engineers on grading or selection.',
    },
    partnership: {
      title: 'Corporate & Gallery Partnership',
      purpose: 'Establish recurring supply contracts for galleries, jewelers, or factories.',
    },
    supplier_registration: {
      title: 'Partner Supplier Onboarding',
      purpose: 'Submit your mining, lapidary, or manufacturing capabilities to join GPA network.',
    },
    general: {
      title: 'General Commercial Inquiry',
      purpose: 'Schedule an executive meeting or contact the GPA Commercial Desk directly.',
    },
  };
  return enMap[code];
};

/* ========================================================================== */
/* ۱. Trade Shortlist — فهرست استعلام من / دفتر درخواست (هماهنگ با صفحه اصلی) */
/* ========================================================================== */
interface InquiryListViewProps {
  mode: 'drawer' | 'page';
  isOpen?: boolean;
  onClose?: () => void;
  items: InquiryLineItem[];
  products: ProductItem[];
  onUpdateItem: (productId: string, patch: Partial<InquiryLineItem>) => void;
  onRemoveItem: (productId: string) => void;
  onClearList: () => void;
  onSubmitInquiryRecord: (
    record: Omit<
      InquirySubmissionRecord,
      'id' | 'inquiryCode' | 'createdAt' | 'status' | 'assignedUnit'
    >
  ) => string;
  onNavigate: (route: TradeHouseRoute) => void;
}

export const InquiryListView: React.FC<InquiryListViewProps> = ({
  mode,
  isOpen = false,
  onClose,
  items,
  products,
  onUpdateItem,
  onRemoveItem,
  onClearList,
  onSubmitInquiryRecord,
  onNavigate,
}) => {
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [province, setProvince] = useState(() => (isDocumentEn() ? 'Tehran' : 'تهران'));
  const [city, setCity] = useState('');
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedTrackingCode, setSubmittedTrackingCode] = useState<string | null>(null);

  useEffect(() => {
    if (mode !== 'drawer' || !isOpen || !onClose) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, isOpen, onClose]);

  if (mode === 'drawer' && !isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      setErrorMessage(
        tr(
          'فهرست استعلام خالی است. ابتدا حداقل یک کالا از کاتالوگ انتخاب کنید.',
          'Your inquiry shortlist is empty. Please add at least one item from the catalog.'
        )
      );
      return;
    }
    if (!companyName.trim() || !contactName.trim() || !phone.trim()) {
      setErrorMessage(
        tr(
          'تکمیل نام شرکت، نام تماس و شماره تلفن الزامی است.',
          'Please complete Company Name, Contact Person, and Phone Number.'
        )
      );
      return;
    }
    setErrorMessage(null);
    const code = onSubmitInquiryRecord({
      inquiryType: 'supply_quote',
      companyName,
      contactName,
      jobTitle: jobTitle || tr('مدیر خرید / بازرگانی', 'Procurement / Commercial Manager'),
      phone,
      email,
      province,
      city: city || province,
      message:
        message ||
        tr(
          'استعلام شرایط عرضه برای اقلام ثبت‌شده در دفتر درخواست.',
          'Supply terms inquiry for shortlisted catalog items.'
        ),
      items: [...items],
    });
    setSubmittedTrackingCode(code);
    onClearList();
  };

  const renderShortlistBody = () => (
    <div className="space-y-6">
      {submittedTrackingCode ? (
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#CFA368] p-8 text-center space-y-4 shadow-lg">
          <CheckCircle2 className="w-11 h-11 text-[#B88746] mx-auto" />
          <div className="text-xs font-bold text-[#B88746]">
            {tr(
              'ثبت درخواست بازرگانی و صدور کد پیگیری',
              'Commercial Inquiry Registered & Tracking Code Issued'
            )}
          </div>
          <h3 className="text-xl font-black text-[#0E1724]">
            {tr(
              'فهرست درخواست شما ثبت شد و به واحد بازرگانی ارجاع گردید',
              'Your inquiry shortlist has been submitted to the GPA Commercial Desk'
            )}
          </h3>
          <p className="text-xs text-[#5A626E] max-w-md mx-auto leading-relaxed">
            {tr(
              'واحد بازرگانی پس از بررسی مسیرهای عرضه مستقیم و شبکه همکاران، شرایط تحویل را به شما اعلام خواهد کرد.',
              'Our commercial specialists will review direct vault inventory and partner network channels and contact you shortly.'
            )}
          </p>
          <div className="bg-[#08111C] text-white rounded-xl px-6 py-3.5 inline-block border border-[#DDB47B]/40">
            <span className="block text-[11px] text-white/70 mb-0.5">
              {tr('کد پیگیری درخواست:', 'Tracking Code:')}
            </span>
            <span className="font-mono-index text-base font-bold text-[#DDB47B]">
              {submittedTrackingCode}
            </span>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setSubmittedTrackingCode(null);
                if (onClose) onClose();
                onNavigate({ page: 'products' });
              }}
              className="btn-gold-gradient px-6 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
            >
              {tr('بازگشت به کاتالوگ کالاها', 'Return to Product Catalog')}
            </button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <VaultEmptyState
          variant="inquiry"
          compact={mode === 'drawer'}
          eyebrow={tr('دفتر استعلام بازرگانی', 'Commercial Shortlist')}
          title={tr(
            'فهرست استعلام شما در حال حاضر خالی است',
            'Your Inquiry Shortlist is Currently Empty'
          )}
          description={tr(
            'می‌توانید چند گوهرسنگ، جواهر یا کلکسیون را از کاتالوگ انتخاب کرده و همه را در یک درخواست یکپارچه برای واحد بازرگانی ارسال کنید.',
            'Select gemstones, fine jewelry pieces, or collections from the catalog to submit a single consolidated inquiry to our desk.'
          )}
          actions={[
            {
              label: tr('مرور کاتالوگ آثار', 'Browse Vault Catalog'),
              onClick: () => {
                if (onClose) onClose();
                onNavigate({ page: 'products' });
              },
              variant: 'primary',
              icon: 'arrow',
            },
            {
              label: tr('استعلام مستقیم بدون انتخاب کالا', 'Direct General Inquiry'),
              onClick: () => {
                if (onClose) onClose();
                onNavigate({ page: 'inquiry', initialType: 'general' });
              },
              variant: 'secondary',
            },
          ]}
        />
      ) : (
        <div className="space-y-6">
          {/* اقلام انتخاب‌شده */}
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] divide-y divide-[#E9E6E0] overflow-hidden shadow-xs">
            <div className="p-4 bg-[#08111C] text-white flex items-center justify-between text-xs">
              <span className="font-bold text-[#DDB47B]">
                {tr(
                  `اقلام داخل دفتر درخواست (${items.length} کالا)`,
                  `Shortlisted Items (${items.length} Items)`
                )}
              </span>
              <button
                type="button"
                onClick={onClearList}
                className="text-white/75 hover:text-[#DDB47B] underline font-medium cursor-pointer"
              >
                {tr('حذف همه', 'Clear All')}
              </button>
            </div>

            {items.map((item, idx) => {
              const matchedProduct = products.find((p) => p.id === item.productId);
              return (
                <div key={item.productId} className="p-3.5 sm:p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2.5 sm:gap-3">
                    <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
                      {matchedProduct && (
                        <button
                          type="button"
                          onClick={() => {
                            if (mode === 'drawer' && onClose) onClose();
                            onNavigate({ page: 'product-detail', slug: matchedProduct.slug });
                          }}
                          className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-[#F5F2EB] border border-[#E9E6E0] shrink-0 cursor-pointer"
                          title={item.productName}
                        >
                          <ResilientImage
                            src={matchedProduct.media[0]?.url || STUDIO_IMAGES.heroFacetedGems}
                            alt={item.productName}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      )}
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[#B88746]">
                          {tr('ردیف', 'Item')}{' '}
                          {isDocumentEn()
                            ? `0${idx + 1}`
                            : ['۰۱', '۰۲', '۰۳', '۰۴', '۰۵', '۰۶', '۰۷', '۰۸', '۰۹'][idx] ||
                              idx + 1}{' '}
                          · <span className="font-mono-index">{item.productCode}</span>
                        </div>
                        <h4
                          onClick={() => {
                            if (!matchedProduct) return;
                            if (mode === 'drawer' && onClose) onClose();
                            onNavigate({ page: 'product-detail', slug: matchedProduct.slug });
                          }}
                          className={`text-xs sm:text-sm font-black text-[#0E1724] leading-snug break-words ${
                            matchedProduct ? 'hover:text-[#B08246] cursor-pointer' : ''
                          }`}
                        >
                          {item.productName}
                        </h4>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId)}
                      className="text-[#5A626E] hover:text-red-600 p-2 -m-1 rounded-lg hover:bg-red-50/70 transition-colors shrink-0 cursor-pointer"
                      title={tr('حذف کالا', 'Remove Item')}
                      aria-label={tr('حذف کالا', 'Remove Item')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-[#5A626E] mb-1">
                        {tr('مقدار موردنیاز:', 'Quantity:')}
                      </label>
                      <input
                        type="text"
                        value={item.requestedQuantity}
                        onChange={(e) =>
                          onUpdateItem(item.productId, { requestedQuantity: e.target.value })
                        }
                        className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-lg px-2.5 py-2 text-xs text-[#0E1724] outline-none focus:border-[#CFA368]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-[#5A626E] mb-1">
                        {tr('واحد:', 'Unit:')}
                      </label>
                      <input
                        type="text"
                        value={item.unit}
                        onChange={(e) => onUpdateItem(item.productId, { unit: e.target.value })}
                        className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-lg px-2.5 py-2 text-xs text-[#0E1724] outline-none focus:border-[#CFA368]"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-[10px] font-semibold text-[#5A626E] mb-1">
                        {tr('مسیر عرضه:', 'Supply Channel:')}
                      </label>
                      <select
                        value={item.requestedSupplyChannel}
                        onChange={(e) =>
                          onUpdateItem(item.productId, {
                            requestedSupplyChannel: e.target.value as 'any' | 'direct' | 'partner',
                          })
                        }
                        className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-lg px-2.5 py-2 text-xs text-[#0E1724] outline-none focus:border-[#CFA368]"
                      >
                        <option value="any">
                          {tr('مستقیم یا شبکه همکار', 'Direct or Partner Network')}
                        </option>
                        <option value="direct">{tr('فقط عرضه مستقیم', 'Direct Supply Only')}</option>
                        <option value="partner">{tr('شبکه همکار', 'Partner Network')}</option>
                      </select>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={item.itemNote}
                    onChange={(e) => onUpdateItem(item.productId, { itemNote: e.target.value })}
                    placeholder={tr(
                      'توضیح فنی این ردیف (گرید، ابعاد یا شرایط خاص)...',
                      'Item specifications (cut, carat, grade, or packaging notes)...'
                    )}
                    className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-lg px-2.5 py-2 text-xs text-[#0E1724] outline-none focus:border-[#CFA368]"
                  />
                </div>
              );
            })}
          </div>

          {/* فرم مشخصات سازمان */}
          <form
            onSubmit={handleSubmit}
            className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] p-4 sm:p-6 space-y-4 shadow-xs"
          >
            <div className="flex items-center gap-2 text-[11px] font-bold text-[#B88746]">
              <span className="w-0.5 h-3.5 bg-[#B88746]" />
              <span>{tr('اطلاعات واحد درخواست‌کننده', 'Requester Organization Details')}</span>
            </div>
            <h3 className="text-sm font-black text-[#0E1724] pb-2 border-b border-[#E9E6E0]">
              {tr(
                'مشخصات سازمان و ارسال درخواست واحد',
                'Organization Details & Consolidated Submission'
              )}
            </h3>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-amber-50 border border-[#CFA368] text-xs text-[#0E1724] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#B88746] shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#0E1724] mb-1">
                  {tr('نام شرکت / گالری / سازمان *', 'Company / Gallery / Organization *')}
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#CFA368]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0E1724] mb-1">
                  {tr('نام تماس (درخواست‌کننده) *', 'Contact Name *')}
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#CFA368]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0E1724] mb-1">
                  {tr('شماره تلفن مستقیم / همراه *', 'Direct Phone / Mobile *')}
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#CFA368] dir-ltr text-start"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0E1724] mb-1">
                  {tr('استان / شهر مقصد', 'Destination City / Country')}
                </label>
                <input
                  type="text"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#CFA368]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0E1724] mb-1">
                {tr('شرح درخواست و زمان موردنیاز', 'Inquiry Notes & Required Delivery Timeline')}
              </label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl p-3 text-xs outline-none focus:border-[#CFA368]"
              />
            </div>

            <button
              type="submit"
              className="btn-gold-gradient w-full py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>
                {tr(
                  'ثبت درخواست واحد و دریافت کد پیگیری',
                  'Submit Consolidated Inquiry & Get Tracking Code'
                )}
              </span>
            </button>
          </form>
        </div>
      )}
    </div>
  );

  if (mode === 'drawer') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => {
          if (e.target === e.currentTarget && onClose) onClose();
        }}
        className="fixed inset-0 z-50 flex justify-end bg-[#08111C]/70 backdrop-blur-md"
      >
        <div className="w-full sm:max-w-xl bg-[#FAF9F6] h-[100dvh] flex flex-col border-s border-[#E9E6E0] shadow-2xl overflow-hidden">
          <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#E2DFD9] gpa-liquid-glass-ivory">
            <div className="min-w-0">
              <span className="text-[10px] sm:text-[11px] font-bold text-[#B88746] block truncate">
                {tr('دفتر درخواست چندکالایی', 'Multi-Item Trade Shortlist')}
              </span>
              <h2 className="text-sm sm:text-base font-black text-[#0E1724] truncate">
                {tr(
                  `فهرست استعلام من · ${items.length} کالا`,
                  `My Inquiry List · ${items.length} Items`
                )}
              </h2>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (onClose) onClose();
                  onNavigate({ page: 'inquiry-list' });
                }}
                className="text-[11px] sm:text-xs font-bold text-[#B88746] hover:underline px-2 py-1.5 cursor-pointer"
              >
                {tr('صفحه کامل', 'Full Page')}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label={tr('بستن فهرست استعلام', 'Close Inquiry Drawer')}
                className="h-9 w-9 bg-[#FFFFFF] border border-[#E9E6E0] hover:border-[#CFA368] flex items-center justify-center rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 text-[#0E1724]" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain gpa-scroll-light px-4 py-4 sm:p-6 pb-8">
            {renderShortlistBody()}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-16 bg-[#FAF9F6]">
      <section className="relative bg-[#08111C] text-white overflow-hidden pt-10 pb-24 lg:pt-14 lg:pb-28">
        <div className="absolute inset-0 hero-diagonal-overlay" />
        <div className="relative z-10 max-w-[1100px] mx-auto px-4 sm:px-8 space-y-4">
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
              {tr('فهرست استعلام من', 'My Inquiry List')}
            </span>
          </nav>

          <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
            <span className="w-0.5 h-3.5 bg-[#DDB47B]" />
            <span>
              {tr('دفتر درخواست و استعلام یکپارچه', 'Consolidated B2B Inquiry Shortlist')}
            </span>
          </div>
          <h1 className="text-2xl lg:text-4xl font-black text-white">
            {tr(
              'دفتر درخواست و فهرست استعلام چندکالایی',
              'Multi-Item Trade Shortlist & Quote Request'
            )}
          </h1>
          <p className="text-xs sm:text-sm text-white/80">
            {tr(
              'اقلام انتخابی شما در یک درخواست تجاری واحد برای بررسی شرایط عرضه ثبت می‌شوند.',
              'Your selected items are submitted together in a single commercial inquiry for supply verification.'
            )}
          </p>
        </div>
      </section>

      <div className="relative z-20 -mt-12 max-w-[1100px] mx-auto px-4 sm:px-8">
        {renderShortlistBody()}
      </div>
    </div>
  );
};

/* ========================================================================== */
/* ۲. صفحه درخواست تجاری ۴ مرحله‌ای — BUSINESS INQUIRY STEPPER (مشابه صفحه اصلی) */
/* ========================================================================== */
interface BusinessInquiryPageViewProps {
  initialType?: string;
  preselectedProductId?: string;
  products: ProductItem[];
  onSubmitInquiryRecord: (
    record: Omit<
      InquirySubmissionRecord,
      'id' | 'inquiryCode' | 'createdAt' | 'status' | 'assignedUnit'
    >
  ) => string;
  onNavigate: (route: TradeHouseRoute) => void;
}

export const BusinessInquiryPageView: React.FC<BusinessInquiryPageViewProps> = ({
  initialType,
  preselectedProductId,
  products,
  onSubmitInquiryRecord,
  onNavigate,
}) => {
  const validInitialType = (
    initialType && initialType in INQUIRY_TYPE_META ? initialType : 'supply_quote'
  ) as InquiryTypeCode;

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedType, setSelectedType] = useState<InquiryTypeCode>(validInitialType);
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [province, setProvince] = useState(() => (isDocumentEn() ? 'Tehran' : 'تهران'));
  const [city, setCity] = useState(() => (isDocumentEn() ? 'Tehran' : 'تهران'));
  const [selectedProductId, setSelectedProductId] = useState<string>(
    preselectedProductId || ''
  );
  const [requestedQuantity, setRequestedQuantity] = useState(() => (isDocumentEn() ? '1' : '۱'));
  const [requestedUnit, setRequestedUnit] = useState(() =>
    isDocumentEn() ? 'Carat (ct)' : 'قیراط (ct)'
  );
  const [requiredTimeframe, setRequiredTimeframe] = useState(() =>
    isDocumentEn() ? 'Within 2 business weeks' : 'طی ۲ هفته کاری'
  );
  const [message, setMessage] = useState('');
  const [stepError, setStepError] = useState<string | null>(null);
  const [trackingCode, setTrackingCode] = useState<string | null>(null);

  const selectedProduct = products.find((p) => p.id === selectedProductId);

  const handleNextStep = () => {
    if (step === 2 && (!companyName.trim() || !contactName.trim() || !phone.trim())) {
      setStepError(
        tr(
          'لطفاً نام شرکت، نام تماس و شماره تلفن را تکمیل فرمایید.',
          'Please complete Company Name, Contact Name, and Phone Number before continuing.'
        )
      );
      return;
    }
    setStepError(null);
    if (step < 4) setStep((s) => (s + 1) as 1 | 2 | 3 | 4);
  };

  const handlePrevStep = () => {
    setStepError(null);
    if (step > 1) setStep((s) => (s - 1) as 1 | 2 | 3 | 4);
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const items: InquiryLineItem[] = selectedProduct
      ? [
          {
            productId: selectedProduct.id,
            productName: selectedProduct.name,
            productCode: selectedProduct.productCode,
            requestedQuantity,
            unit: requestedUnit,
            requestedSupplyChannel: 'any',
            itemNote: `${tr('زمان موردنیاز', 'Target timeframe')}: ${requiredTimeframe}${message ? ` — ${message}` : ''}`,
          },
        ]
      : [];

    const code = onSubmitInquiryRecord({
      inquiryType: selectedType,
      companyName: companyName || tr('سازمان ثبت‌شده', 'Registered Organization'),
      contactName: contactName || tr('مدیر بازرگانی', 'Commercial Contact'),
      jobTitle: jobTitle || 'مدیر خرید',
      phone: phone || '02188942100',
      email,
      province,
      city,
      message: `${message} (زمان تحویل موردنیاز: ${requiredTimeframe})`,
      items,
    });
    setTrackingCode(code);
  };

  return (
    <div className="pb-16 bg-[#FAF9F6]">
      {/* ۱. هیرو سرمه‌ای تیره درخواست همکاری */}
      <section className="relative bg-[#08111C] text-white overflow-hidden pt-10 pb-24 lg:pt-14 lg:pb-28">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div key="inquiry-hero" className="w-full h-full animate-ken-burns">
            <ResilientImage
              src={STUDIO_IMAGES.gemLabCertification}
              alt={tr('تماس با ما و استعلام تجاری', 'Contact Us & Commercial Inquiry')}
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
              {tr('تماس با ما و استعلام تجاری', 'Contact Us & Commercial Inquiry')}
            </span>
          </nav>

          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
              <span className="w-0.5 h-3.5 bg-[#DDB47B]" />
              <span>
                {tr(
                  'میز بازرگانی · فرآیند ۴ مرحله‌ای ثبت استعلام',
                  'GPA Commercial Desk · 4-Step B2B Inquiry Process'
                )}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight">
              <span className="text-white block">
                {tr('تماس با ما، ثبت درخواست اطلاعات', 'Contact Us, Request Specifications')}
              </span>
              <span className="text-gold-champagne block mt-1">
                {tr(
                  'استعلام شرایط عرضه و همکاری تجاری',
                  '& Commercial Supply Inquiries'
                )}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-white/80">
              {tr(
                'فرآیند ساده، شفاف و حرفه‌ای در ۴ مرحله همراه با صدور کد پیگیری مستقیم واحد بازرگانی گوهران پارس اروند.',
                'Streamlined 4-step commercial inquiry with instant tracking code issued by the Goharan Pars Arvand Commercial Desk.'
              )}
            </p>
          </div>
        </div>
      </section>

      {/* ۲. نوار شناور ۴ مرحله‌ای روی لبه هیرو */}
      <section className="relative z-20 -mt-14 max-w-[1400px] mx-auto px-4 sm:px-8">
        <div className="bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#E9E6E0] overflow-hidden grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-[#E9E6E0]">
          {[
            {
              num: 1,
              faNum: tr('۰۱', '01'),
              title: tr('نوع درخواست تجاری', 'Inquiry Type'),
              sub: tr('انتخاب موضوع استعلام', 'Select Inquiry Topic'),
            },
            {
              num: 2,
              faNum: tr('۰۲', '02'),
              title: tr('مشخصات سازمان', 'Organization Info'),
              sub: tr('واحد خرید یا گالری', 'Buyer or Gallery Details'),
            },
            {
              num: 3,
              faNum: tr('۰۳', '03'),
              title: tr('جزئیات نیاز و کالا', 'Product & Quantity'),
              sub: tr('مقدار و زمان تحویل', 'Volume & Lead Time'),
            },
            {
              num: 4,
              faNum: tr('۰۴', '04'),
              title: tr('مرور و ثبت نهایی', 'Review & Submit'),
              sub: tr('دریافت کد پیگیری', 'Get Tracking Code'),
            },
          ].map((st) => {
            const isActive = step === st.num;
            const isDone = step > st.num;
            return (
              <button
                key={st.num}
                type="button"
                onClick={() => {
                  if (st.num <= step) setStep(st.num as 1 | 2 | 3 | 4);
                }}
                className={`text-start p-5 transition-all flex items-center gap-3.5 cursor-pointer ${
                  isActive
                    ? 'bg-[#08111C] text-white'
                    : isDone
                      ? 'bg-[#F6F5F2] text-[#0E1724]'
                      : 'bg-[#FFFFFF] text-[#5A626E] hover:bg-[#F6F5F2]/60'
                }`}
              >
                <span
                  className={`text-2xl font-black leading-none shrink-0 ${
                    isActive
                      ? 'text-[#DDB47B]'
                      : isDone
                        ? 'text-[#B88746]'
                        : 'text-[#B88746]/45'
                  }`}
                >
                  {st.faNum}
                </span>
                <div>
                  <span className="text-xs font-black block">{st.title}</span>
                  <span
                    className={`text-[11px] block mt-0.5 ${
                      isActive ? 'text-white/70' : 'text-[#5A626E]'
                    }`}
                  >
                    {st.sub}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ۳. بدنه فرم چندمرحله‌ای */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] p-6 lg:p-10 shadow-xs">
            {trackingCode ? (
              <div className="p-8 bg-[#F6F5F2] rounded-2xl border border-[#CFA368] text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#B88746] mx-auto" />
                <div className="text-xs font-bold text-[#B88746]">
                  {tr(
                    'تأیید دریافت درخواست و ارجاع به واحد بازرگانی',
                    'Inquiry Confirmed & Routed to GPA Commercial Desk'
                  )}
                </div>
                <h2 className="text-2xl font-black text-[#0E1724]">
                  {tr(
                    'درخواست تجاری شما با موفقیت ثبت گردید',
                    'Your Commercial Inquiry Has Been Submitted'
                  )}
                </h2>
                <p className="text-xs sm:text-sm text-[#5A626E] max-w-md mx-auto">
                  {tr(
                    'کد پیگیری زیر را نزد خود نگه دارید. درخواست شما در پنل مدیریت بازرگانی ثبت شد.',
                    'Please retain your tracking code below. Our commercial team will respond promptly.'
                  )}
                </p>
                <div className="bg-[#08111C] text-white rounded-xl border border-[#DDB47B]/40 px-6 py-4 inline-block">
                  <span className="block text-xs text-white/70 mb-1">
                    {tr('کد پیگیری:', 'Tracking Code:')}
                  </span>
                  <span className="font-mono-index text-lg font-bold text-[#DDB47B]">
                    {trackingCode}
                  </span>
                </div>
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setTrackingCode(null);
                      setStep(1);
                    }}
                    className="btn-gold-gradient px-6 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    {tr('ثبت درخواست جدید', 'Submit Another Inquiry')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {stepError && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-[#CFA368] text-xs font-bold text-[#0E1724] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-[#B88746]" />
                    <span>{stepError}</span>
                  </div>
                )}

                {step === 1 && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-black text-[#0E1724]">
                      {tr(
                        'مرحله ۱: نوع درخواست تجاری خود را انتخاب کنید',
                        'Step 1: Select Your Commercial Inquiry Type'
                      )}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(Object.keys(INQUIRY_TYPE_META) as InquiryTypeCode[]).map((key) => {
                        const meta = getInquiryMetaText(key);
                        const isSelected = selectedType === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setSelectedType(key)}
                            className={`text-start p-5 rounded-xl border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#08111C] text-white border-[#08111C] shadow-md'
                                : 'bg-[#F6F5F2] text-[#0E1724] border-[#E9E6E0] hover:border-[#CFA368] hover:bg-white'
                            }`}
                          >
                            <div className="text-[11px] text-[#B88746] font-bold mb-1">
                              {getInquiryShortCode(key)}
                            </div>
                            <div className="text-sm font-black mb-1.5">{meta.title}</div>
                            <p
                              className={`text-xs leading-relaxed ${
                                isSelected ? 'text-white/75' : 'text-[#5A626E]'
                              }`}
                            >
                              {meta.purpose}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-black text-[#0E1724]">
                      {tr(
                        'مرحله ۲: مشخصات سازمان درخواست‌دهنده',
                        'Step 2: Organization & Contact Information'
                      )}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('نام شرکت / گالری / سازمان *', 'Company / Gallery / Organization *')}
                        </label>
                        <input
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder={tr('نام رسمی مجموعه', 'Official company or gallery name')}
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#CFA368]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('نام و نام خانوادگی تماس *', 'Full Contact Name *')}
                        </label>
                        <input
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder={tr('نام کامل', 'Full name')}
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#CFA368]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('سمت سازمانی', 'Job Title / Role')}
                        </label>
                        <input
                          type="text"
                          value={jobTitle}
                          onChange={(e) => setJobTitle(e.target.value)}
                          placeholder={tr(
                            'مدیر خرید / بازرگانی / مدیر گالری',
                            'Procurement Director / Gallery Owner'
                          )}
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#CFA368]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('شماره تلفن *', 'Phone Number *')}
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+98..."
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#CFA368] dir-ltr text-start"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('استان و شهر', 'City & Country')}
                        </label>
                        <input
                          type="text"
                          value={`${province} - ${city}`}
                          onChange={(e) => {
                            const p = e.target.value.split('-');
                            setProvince(p[0]?.trim() || '');
                            setCity(p[1]?.trim() || '');
                          }}
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#CFA368]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('ایمیل سازمانی', 'Corporate Email')}
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="info@company.com"
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#CFA368] dir-ltr text-start"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-black text-[#0E1724]">
                      {tr(
                        'مرحله ۳: جزئیات نیاز، کالا و زمان‌بندی',
                        'Step 3: Product Selection, Quantity & Timeline'
                      )}
                    </h2>
                    <div>
                      <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                        {tr(
                          'محصول مرتبط در کاتالوگ (در صورت مشخص بودن)',
                          'Related Catalog Item (Optional)'
                        )}
                      </label>
                      <select
                        value={selectedProductId}
                        onChange={(e) => setSelectedProductId(e.target.value)}
                        className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3.5 py-2.5 text-xs outline-none"
                      >
                        <option value="">
                          {tr(
                            '— بدون محصول خاص / درخواست کلی —',
                            '— General Inquiry / Custom Specification —'
                          )}
                        </option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            [{p.productCode}] {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('مقدار تخمینی', 'Estimated Quantity')}
                        </label>
                        <input
                          type="text"
                          value={requestedQuantity}
                          onChange={(e) => setRequestedQuantity(e.target.value)}
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('واحد عرضه', 'Unit')}
                        </label>
                        <input
                          type="text"
                          value={requestedUnit}
                          onChange={(e) => setRequestedUnit(e.target.value)}
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('زمان موردنیاز تحویل', 'Target Delivery Timeframe')}
                        </label>
                        <input
                          type="text"
                          value={requiredTimeframe}
                          onChange={(e) => setRequiredTimeframe(e.target.value)}
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3 py-2 text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                        {tr(
                          'شرح کامل درخواست، مشخصات فنی یا شرایط همکاری',
                          'Detailed Inquiry Description, Specifications, or Partnership Terms'
                        )}
                      </label>
                      <textarea
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={tr(
                          'جزئیات قیراط، نوع تراش، شناسنامه گوهرشناسی (GIA/GRS/GPA)، کلکسیون یا مقصد تحویل خود را بنویسید...',
                          'Describe carat/cut requirements, certification (GIA/GRS/GPA), heritage collection, or delivery destination...'
                        )}
                        className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl p-3.5 text-xs outline-none focus:border-[#CFA368]"
                      />
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <form onSubmit={handleFinalSubmit} className="space-y-5">
                    <h2 className="text-lg font-black text-[#0E1724]">
                      {tr(
                        'مرحله ۴: مرور اطلاعات و ارسال نهایی',
                        'Step 4: Review & Final Submission'
                      )}
                    </h2>
                    <div className="bg-[#F6F5F2] rounded-xl border border-[#E9E6E0] p-5 space-y-3 text-xs">
                      <div className="flex justify-between py-1.5 border-b border-[#E9E6E0]">
                        <span className="text-[#5A626E]">
                          {tr('نوع درخواست:', 'Inquiry Type:')}
                        </span>
                        <span className="font-bold text-[#0E1724]">
                          {getInquiryMetaText(selectedType).title} (
                          {getInquiryShortCode(selectedType)})
                        </span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-[#E9E6E0]">
                        <span className="text-[#5A626E]">
                          {tr('نام سازمان و رابط:', 'Organization & Contact:')}
                        </span>
                        <span className="font-bold text-[#0E1724]">
                          {companyName} · {contactName} ({jobTitle || '—'})
                        </span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-[#E9E6E0]">
                        <span className="text-[#5A626E]">
                          {tr('اطلاعات تماس و موقعیت:', 'Phone & Location:')}
                        </span>
                        <span className="font-mono-index font-bold text-[#0E1724]">
                          {phone} · {province}
                        </span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-[#E9E6E0]">
                        <span className="text-[#5A626E]">
                          {tr('کالای انتخابی:', 'Selected Item:')}
                        </span>
                        <span className="font-bold text-[#0E1724]">
                          {selectedProduct
                            ? `${selectedProduct.name} (${requestedQuantity} ${requestedUnit})`
                            : tr(
                                'درخواست عمومی / بدون کالای خاص',
                                'General Inquiry / Custom Item'
                              )}
                        </span>
                      </div>
                      <div className="pt-1">
                        <span className="text-[#5A626E] block mb-1">
                          {tr('شرح درخواست:', 'Inquiry Notes:')}
                        </span>
                        <p className="text-[#0E1724] font-medium">
                          {message ||
                            tr(
                              'بررسی شرایط عرضه و ارسال مستندات',
                              'Requesting supply terms and official documentation'
                            )}
                        </p>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="btn-gold-gradient w-full py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>
                        {tr(
                          'تأیید نهایی و دریافت کد پیگیری',
                          'Confirm & Issue Tracking Code'
                        )}
                      </span>
                    </button>
                  </form>
                )}

                <div className="pt-6 border-t border-[#E9E6E0] flex items-center justify-between">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      className="px-5 py-2.5 bg-[#F6F5F2] border border-[#E9E6E0] text-xs font-bold text-[#0E1724] rounded-xl flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                      <span>{tr('مرحله قبل', 'Previous Step')}</span>
                    </button>
                  ) : (
                    <span />
                  )}

                  {step < 4 && (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="btn-gold-gradient px-6 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>
                        {tr(`ادامه به مرحله ${step + 1}`, `Continue to Step ${step + 1}`)}
                      </span>
                      <ArrowLeft className={`w-3.5 h-3.5 ${isDocumentEn() ? 'rotate-180' : ''}`} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ستون اطلاعات تماس مستقیم */}
          <div className="lg:col-span-4 bg-[#0B1726] text-white rounded-2xl border border-white/10 p-6 lg:p-8 space-y-5 shadow-xl relative overflow-hidden">
            <div className="absolute inset-0 world-dots-bg opacity-35 pointer-events-none" />
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
                <span className="w-0.5 h-3.5 bg-[#DDB47B]" />
                <span>{tr('میز بازرگانی و ارتباط مستقیم', 'GPA Commercial Desk')}</span>
              </div>
              <h3 className="text-lg font-black text-white">
                {tr('مسیرهای ارتباط مستقیم', 'Direct Contact Channels')}
              </h3>
              <p className="text-xs text-white/75 leading-relaxed">
                {tr(
                  'کلیه درخواست‌های ثبت‌شده پس از دریافت کد پیگیری، توسط مدیر بازرگانی همان گروه کالایی بررسی می‌شوند.',
                  'All registered inquiries receive an immediate tracking code and are reviewed by the dedicated division director.'
                )}
              </p>
              <div className="space-y-3.5 pt-3 border-t border-white/10 text-xs">
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#DDB47B]" />
                  <div>
                    <span className="text-white/60 block">
                      {tr('تلفن واحد بازرگانی:', 'Commercial Desk Phone:')}
                    </span>
                    <span className="font-mono-index font-bold text-white dir-ltr inline-block">
                      +98 21 - 8894 2100
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#DDB47B]" />
                  <div>
                    <span className="text-white/60 block">
                      {tr('پست الکترونیک:', 'Official Email:')}
                    </span>
                    <span className="font-mono-index text-white">info@goharanpars.ir</span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[#DDB47B]" />
                  <div>
                    <span className="text-white/60 block">
                      {tr('دفتر مرکزی گوهران پارس اروند:', 'Goharan Pars Arvand HQ:')}
                    </span>
                    <span>
                      {tr(
                        'تهران، خیابان شهید بهشتی، پلاک ۲۴۰',
                        'No. 240, Beheshti Ave., Tehran & Arvand Free Zone, Iran'
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================== */
/* ۳. برگه مقایسه — Compare Sheet (هماهنگ با تم سرمه‌ای و طلایی)               */
/* ========================================================================== */
interface ProductComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  compareProductIds: string[];
  products: ProductItem[];
  brands: BrandItem[];
  attributes: AttributeDefinition[];
  supplyOffers: SupplyOfferItem[];
  onRemoveFromCompare: (productId: string) => void;
  onToggleInquiryItem: (product: ProductItem) => void;
  inquiryProductIds: string[];
  onNavigate: (route: TradeHouseRoute) => void;
}

export const ProductComparisonModal: React.FC<ProductComparisonModalProps> = ({
  isOpen,
  onClose,
  compareProductIds,
  products,
  brands,
  attributes,
  supplyOffers,
  onRemoveFromCompare,
  onToggleInquiryItem,
  inquiryProductIds,
  onNavigate,
}) => {
  const [differencesOnly, setDifferencesOnly] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const comparedProducts = products.filter((p) => compareProductIds.includes(p.id));
  const naLabel = tr('اعلام نشده', 'N/A');

  interface ComparisonRowData {
    id: string;
    label: string;
    isMono?: boolean;
    values: Array<{ productId: string; text: string; lines?: string[] }>;
    hasDifference: boolean;
  }

  const allRows: ComparisonRowData[] = [];

  if (comparedProducts.length > 0) {
    const brandValues = comparedProducts.map((prod) => {
      const b = brands.find((br) => br.id === prod.brandId);
      return {
        productId: prod.id,
        text: b ? `${b.name} (${b.relationshipLabel})` : naLabel,
      };
    });
    allRows.push({
      id: '__brand__',
      label: tr('برند و رابطه', 'Brand & Relationship'),
      values: brandValues,
      hasDifference: new Set(brandValues.map((v) => v.text)).size > 1,
    });

    const offerValues = comparedProducts.map((prod) => {
      const offers = supplyOffers.filter((o) => o.productId === prod.id && o.isPublic);
      const lines =
        offers.length > 0
          ? offers.map((o) => `${o.supplyChannelLabel}: ${o.minimumQuantity} ${o.quantityUnit}`)
          : [naLabel];
      return {
        productId: prod.id,
        text: lines.join(' | '),
        lines,
      };
    });
    allRows.push({
      id: '__supply__',
      label: tr('مسیر عرضه و حداقل سفارش', 'Supply Channel & MOQ'),
      values: offerValues,
      hasDifference: new Set(offerValues.map((v) => v.text)).size > 1,
    });

    attributes.forEach((attr) => {
      const attrValues = comparedProducts.map((prod) => ({
        productId: prod.id,
        text: prod.attributes[attr.id] || naLabel,
      }));
      allRows.push({
        id: attr.id,
        label: attr.name,
        isMono: true,
        values: attrValues,
        hasDifference: new Set(attrValues.map((v) => v.text)).size > 1,
      });
    });
  }

  const visibleRows =
    differencesOnly && comparedProducts.length > 1
      ? allRows.filter((row) => row.hasDifference)
      : allRows;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#08111C]/72 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="bg-[#FFFFFF] w-full max-w-6xl h-[100dvh] sm:h-auto sm:max-h-[90vh] rounded-none sm:rounded-2xl border-0 sm:border sm:border-[#E9E6E0] flex flex-col overflow-hidden shadow-2xl">
        {/* Pinned Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-5 border-b border-[#E9E6E0] gpa-liquid-glass-ivory">
          <div className="min-w-0">
            <span className="text-[11px] sm:text-xs font-bold text-[#B88746] block mb-0.5 truncate">
              {tr(
                'جدول تطبیقی مشخصات فنی و شرایط عرضه',
                'Comparative Technical Specifications & Supply Terms'
              )}
            </span>
            <h2 className="text-sm sm:text-lg font-black text-[#0E1724] truncate">
              {tr(
                `برگه مقایسه مشخصات فنی (${comparedProducts.length} از ۴ کالا)`,
                `Technical Comparison Sheet (${comparedProducts.length} of 4 Items)`
              )}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {comparedProducts.length > 1 && (
              <button
                type="button"
                onClick={() => setDifferencesOnly((prev) => !prev)}
                className={`px-2.5 sm:px-3 py-2 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                  differencesOnly
                    ? 'bg-[#08111C] text-[#DDB47B] border-[#08111C]'
                    : 'bg-[#FAF9F6] text-[#47505E] border-[#E5E2DC] hover:border-[#CFA368]'
                }`}
              >
                {tr('فقط تفاوت‌ها', 'Differences Only')}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={tr('بستن برگه مقایسه', 'Close Comparison Sheet')}
              className="h-9 w-9 bg-[#F6F5F2] border border-[#E9E6E0] hover:border-[#CFA368] flex items-center justify-center rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-4 h-4 text-[#0E1724]" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain gpa-scroll-light p-4 sm:p-6 lg:p-8 bg-[#FAF9F6] sm:bg-[#FFFFFF]">
          {comparedProducts.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#5A626E]">
              {tr('کالایی در برگه مقایسه قرار ندارد.', 'No items in the comparison sheet.')}
            </div>
          ) : (
            <>
              {/* Mobile View: Specimen Strip + Stacked Attribute Cards */}
              <div className="md:hidden space-y-4 pb-6">
                <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory -mx-1 px-1">
                  {comparedProducts.map((prod) => {
                    const isInInquiry = inquiryProductIds.includes(prod.id);
                    return (
                      <div
                        key={prod.id}
                        className="min-w-[215px] w-[72vw] max-w-[260px] shrink-0 snap-start bg-[#08111C] text-white rounded-xl p-3.5 border border-[#1E2E42] flex flex-col justify-between gap-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#121F30] border border-white/10 shrink-0">
                            <ResilientImage
                              src={prod.media[0]?.url || STUDIO_IMAGES.heroFacetedGems}
                              alt={prod.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-mono-index text-[10px] text-[#DDB47B] truncate">
                                {prod.productCode}
                              </span>
                              <button
                                type="button"
                                onClick={() => onRemoveFromCompare(prod.id)}
                                className="text-[10px] text-white/60 hover:text-[#DDB47B] cursor-pointer shrink-0"
                              >
                                {tr('حذف', 'Remove')}
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onNavigate({ page: 'product-detail', slug: prod.slug });
                              }}
                              className="text-start text-xs font-bold text-white hover:text-[#DDB47B] leading-snug line-clamp-2 mt-0.5 cursor-pointer"
                            >
                              {prod.name}
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleInquiryItem(prod)}
                          className="btn-gold-gradient w-full py-2 rounded-lg text-[11px] font-bold cursor-pointer"
                        >
                          {isInInquiry
                            ? tr('✓ در فهرست استعلام', '✓ In Inquiry List')
                            : tr('+ فهرست استعلام', '+ Add to Inquiry')}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {visibleRows.length === 0 ? (
                  <div className="bg-[#FFFFFF] border border-[#E9E6E0] rounded-xl p-6 text-center space-y-2.5">
                    <p className="text-xs text-[#5A626E]">
                      {tr(
                        'همه مشخصات فنی این کالاها یکسان است.',
                        'All specifications match across the compared items.'
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => setDifferencesOnly(false)}
                      className="text-xs font-bold text-[#B88746] hover:underline cursor-pointer"
                    >
                      {tr('نمایش همه مشخصات', 'Show All Specifications')}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {visibleRows.map((row) => (
                      <div
                        key={row.id}
                        className="bg-[#FFFFFF] border border-[#E9E6E0] rounded-xl overflow-hidden"
                      >
                        <div className="px-3.5 py-2.5 bg-[#F6F5F2] border-b border-[#EFECE6] flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {comparedProducts.length > 1 && row.hasDifference && (
                              <span className="w-1 h-3.5 bg-[#B88746] shrink-0" />
                            )}
                            <span className="text-xs font-bold text-[#0E1724] truncate">
                              {row.label}
                            </span>
                          </div>
                          {comparedProducts.length > 1 && row.hasDifference && (
                            <span className="text-[10px] font-semibold text-[#B08246] shrink-0">
                              {tr('متفاوت', 'Differs')}
                            </span>
                          )}
                        </div>
                        <div className="divide-y divide-[#F3F0EA]">
                          {comparedProducts.map((prod) => {
                            const valObj = row.values.find((v) => v.productId === prod.id);
                            const isMissing = !valObj || valObj.text === naLabel;
                            return (
                              <div
                                key={prod.id}
                                className="px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs"
                              >
                                <div className="min-w-0 max-w-[44%]">
                                  <span className="font-mono-index text-[10px] text-[#B88746] block">
                                    {prod.productCode}
                                  </span>
                                  <span className="text-[11px] font-semibold text-[#47505E] line-clamp-1">
                                    {prod.name}
                                  </span>
                                </div>
                                <div
                                  className={`text-end flex-1 break-words ${
                                    isMissing
                                      ? 'text-[#5A626E]'
                                      : row.isMono
                                        ? 'font-mono-index text-[#0E1724] font-semibold'
                                        : 'text-[#0E1724] font-medium'
                                  }`}
                                >
                                  {valObj?.lines ? (
                                    <div className="space-y-0.5">
                                      {valObj.lines.map((line, i) => (
                                        <div key={i}>{line}</div>
                                      ))}
                                    </div>
                                  ) : (
                                    valObj?.text || naLabel
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Desktop View: Full Matrix Table with Sticky First Column */}
              <div className="hidden md:block">
                {visibleRows.length === 0 ? (
                  <div className="p-10 text-center border border-[#E9E6E0] rounded-xl space-y-2.5">
                    <p className="text-xs text-[#5A626E]">
                      {tr(
                        'همه مشخصات فنی این کالاها یکسان است.',
                        'All specifications match across the compared items.'
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => setDifferencesOnly(false)}
                      className="text-xs font-bold text-[#B88746] hover:underline cursor-pointer"
                    >
                      {tr('نمایش همه مشخصات', 'Show All Specifications')}
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-[#E9E6E0]">
                    <table className="w-full border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#08111C] text-white">
                          <th className="sticky start-0 z-10 bg-[#08111C] border-e border-white/10 p-4 text-start font-bold text-[#DDB47B] min-w-[180px]">
                            {tr('ویژگی / مشخصه', 'Specification / Attribute')}
                          </th>
                          {comparedProducts.map((prod) => (
                            <th
                              key={prod.id}
                              className="border-e border-white/10 p-4 text-start min-w-[230px] align-top"
                            >
                              <div className="flex items-start gap-2.5 mb-3">
                                <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#121F30] border border-white/10 shrink-0">
                                  <ResilientImage
                                    src={prod.media[0]?.url || STUDIO_IMAGES.heroFacetedGems}
                                    alt={prod.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-2 mb-0.5">
                                    <span className="font-mono-index text-[11px] text-[#DDB47B]">
                                      {prod.productCode}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => onRemoveFromCompare(prod.id)}
                                      className="text-[11px] text-white/60 hover:text-[#DDB47B] font-normal cursor-pointer"
                                    >
                                      {tr('حذف', 'Remove')}
                                    </button>
                                  </div>
                                  <div
                                    onClick={() => {
                                      onClose();
                                      onNavigate({ page: 'product-detail', slug: prod.slug });
                                    }}
                                    className="text-sm font-bold text-white hover:text-[#DDB47B] cursor-pointer leading-snug"
                                  >
                                    {prod.name}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => onToggleInquiryItem(prod)}
                                className="btn-gold-gradient w-full py-1.5 rounded-lg text-[11px] font-bold cursor-pointer"
                              >
                                {inquiryProductIds.includes(prod.id)
                                  ? tr('✓ در فهرست استعلام', '✓ In Inquiry List')
                                  : tr('+ فهرست استعلام', '+ Add to Inquiry')}
                              </button>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E9E6E0]">
                        {visibleRows.map((row) => (
                          <tr
                            key={row.id}
                            className={
                              comparedProducts.length > 1 && row.hasDifference
                                ? 'bg-[#FDFBF7]'
                                : 'bg-[#FFFFFF]'
                            }
                          >
                            <td className="sticky start-0 z-10 border-e border-[#E9E6E0] p-3.5 font-bold bg-[#F6F5F2] text-[#0E1724]">
                              <div className="flex items-center gap-2">
                                {comparedProducts.length > 1 && row.hasDifference && (
                                  <span className="w-0.5 h-3.5 bg-[#B88746] shrink-0" />
                                )}
                                <span>{row.label}</span>
                              </div>
                            </td>
                            {comparedProducts.map((prod) => {
                              const valObj = row.values.find((v) => v.productId === prod.id);
                              const isMissing = !valObj || valObj.text === naLabel;
                              return (
                                <td
                                  key={prod.id}
                                  className={`border-e border-[#E9E6E0] p-3.5 ${
                                    isMissing
                                      ? 'text-[#5A626E]'
                                      : row.isMono
                                        ? 'font-mono-index text-[#0E1724]'
                                        : 'text-[#0E1724]'
                                  }`}
                                >
                                  {valObj?.lines ? (
                                    <div className="space-y-1">
                                      {valObj.lines.map((line, i) => (
                                        <div key={i}>{line}</div>
                                      ))}
                                    </div>
                                  ) : (
                                    valObj?.text || naLabel
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* ========================================================================== */
/* ۴. پنل مدیریت و گردش کار ۵ مرحله‌ای افزودن محصول (هماهنگ با تم اصلی)         */
/* ========================================================================== */
interface AdminCMSWorkflowViewProps {
  products: ProductItem[];
  categories: CategoryItem[];
  brands: BrandItem[];
  suppliers: SupplierItem[];
  supplyOffers: SupplyOfferItem[];
  documents?: ProductDocumentItem[];
  inquiries: InquirySubmissionRecord[];
  siteConfig?: SiteConfig;
  language?: SiteLanguage;
  onUpdateInquiryStatus: (inquiryId: string, newStatus: InquiryWorkflowStatus) => void;
  onVerifySupplyOfferDate: (offerId: string) => void;
  onAddNewProduct: (newProd: ProductItem, newOffer: SupplyOfferItem) => void;
  onNavigate: (route: TradeHouseRoute) => void;
}

export const AdminCMSWorkflowView: React.FC<AdminCMSWorkflowViewProps> = ({
  products,
  categories,
  brands,
  suppliers,
  supplyOffers,
  documents = [],
  inquiries,
  siteConfig,
  language,
  onUpdateInquiryStatus,
  onVerifySupplyOfferDate,
  onAddNewProduct,
  onNavigate,
}) => {
  const isEn = language ? language === 'en' : isDocumentEn();
  const [activeTab, setActiveTab] = useState<
    'handover' | 'dashboard' | 'inquiries' | 'add_product' | 'supply_audit' | 'audit_logs' | 'wp_woo_acf'
  >('handover');
  const [activeRole, setActiveRole] = useState<string>('مدیر ارشد سامانه');
  const [copiedWpSnippet, setCopiedWpSnippet] = useState<string | null>(null);

  const handleDownloadAcfJson = () => {
    const jsonStr = JSON.stringify(ACF_GEMOLOGY_FIELD_GROUP_JSON, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'acf-gemology-fields.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCode, setNewProdCode] = useState('GPA-GEM-502');
  const [newProdCategory, setNewProdCategory] = useState(categories[0]?.id || '');
  const [newProdBrand, setNewProdBrand] = useState(brands[0]?.id || '');
  const [newProdShortDesc, setNewProdShortDesc] = useState('');
  const [newProdGrade, setNewProdGrade] = useState('Natural / Unheated (VVS)');
  const [newProdForm, setNewProdForm] = useState('تراش‌خورده (Faceted)');
  const [newProdSupplier, setNewProdSupplier] = useState(suppliers[0]?.id || '');
  const [newProdChannel, setNewProdChannel] = useState<'direct' | 'partner'>('direct');
  const [newProdMoq, setNewProdMoq] = useState('۱');
  const [publishWorkflowStage, setPublishWorkflowStage] = useState<
    'Draft' | 'Content Review' | 'Trade Verification' | 'Approved' | 'Published'
  >('Published');
  const [auditLogs, setAuditLogs] = useState<
    { id: string; actor: string; action: string; timestamp: string }[]
  >([
    {
      id: 'log-1',
      actor: 'مدیر خزانه گوهرسنگ‌ها',
      action: 'تأیید و به‌روزرسانی شناسنامه دمانتوئید گارنت کرمان (GPA-GEM-101)',
      timestamp: '۱۴۰۴/۰۸/۱۴ - ۱۶:۲۰',
    },
    {
      id: 'log-2',
      actor: 'مدیر کاتالوگ و آزمایشگاه GPA',
      action: 'اتصال گزارش گوهرشناسی GPA نسخه 2.4 به فیروزه عجمی نیشابور',
      timestamp: '۱۴۰۴/۰۸/۱۳ - ۱۱:۰۵',
    },
    {
      id: 'log-3',
      actor: 'مسئول پیگیری استعلام',
      action: 'تغییر وضعیت پرونده استعلام GPA-INQ-1404-891 به «در جریان بررسی گوهرشناسی»',
      timestamp: '۱۴۰۴/۰۸/۱۳ - ۱۰:۴۰',
    },
  ]);
  const [createdNotice, setCreatedNotice] = useState<string | null>(null);

  const handleCreateProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return;
    const id = `prod-${Date.now()}`;
    const prod: ProductItem = {
      id,
      name: newProdName,
      slug: `item-${Date.now()}`,
      productCode: newProdCode,
      primaryCategoryId: newProdCategory,
      secondaryCategoryIds: [],
      brandId: newProdBrand,
      industryIds: ['ind-jewelry-houses'],
      shortDescription:
        newProdShortDesc || 'اثر ثبت‌شده از طریق ویزارد ۵ مرحله‌ای پنل مدیریت کاتالوگ.',
      description:
        newProdShortDesc ||
        'این اثر پس از طی مراحل بررسی اصالت و تأیید گوهرشناسی در کاتالوگ منتشر شده است.',
      keyFeatures: ['ثبت‌شده با مشخصات دقیق گوهرشناسی', 'دارای اصالت‌سنجی و تاریخ تأیید'],
      applications: ['جواهرسازی فاخر و کلکسیون‌های خصوصی'],
      originInfo: 'مطابق با شناسنامه گوهرشناسی و گواهی مبدأ',
      packagingSummary: 'جعبه مخمل کلکسیونی با پلمپ اصالت',
      status: publishWorkflowStage === 'Published' ? 'published' : 'draft',
      isFeatured: true,
      updatedAt: '۱۴۰۴/۰۸/۱۵',
      media: [
        {
          id: `m-${Date.now()}`,
          url: STUDIO_IMAGES.gemEmeraldDemantoid,
          altText: newProdName,
          caption: 'A. Object Portrait — پرتره اثر',
          usageType: 'packshot',
        },
      ],
      attributes: {
        'attr-grade': newProdGrade,
        'attr-form': newProdForm,
        'attr-inspection': 'گزارش رسمی GIA / IGI / GRS / GPA',
      },
      synonyms: [newProdName, newProdCode],
    };

    const offer: SupplyOfferItem = {
      id: `off-${Date.now()}`,
      productId: id,
      supplierId: newProdSupplier,
      supplyChannel: newProdChannel,
      supplyChannelLabel:
        newProdChannel === 'direct' ? 'تأمین مستقیم مجموعه' : 'تأمین از شبکه همکاران',
      availabilityStatus: 'available',
      minimumQuantity: newProdMoq,
      quantityUnit: 'قیراط (ct)',
      packaging: 'جعبه مخمل کلکسیونی با پلمپ اصالت',
      deliveryRegions: 'تهران، سراسر ایران و ارسال بین‌المللی بیمه‌شده',
      estimatedLeadTime: '۲ تا ۴ روز کاری',
      publicNote: 'تأییدشده در آزمایشگاه گوهرشناسی GPA',
      lastVerifiedAt: '۱۴۰۴/۰۸/۱۵',
      isPublic: true,
    };

    onAddNewProduct(prod, offer);
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        actor: activeRole,
        action: `ثبت محصول جدید «${newProdName}» (${newProdCode}) با وضعیت ${publishWorkflowStage}`,
        timestamp: '۱۴۰۴/۰۸/۱۵ - اکنون',
      },
      ...prev,
    ]);
    setCreatedNotice(`محصول «${newProdName}» با موفقیت ثبت شد.`);
    setNewProdName('');
    setWizardStep(1);
  };

  return (
    <div className="pb-16 bg-[#FAF9F6]">
      {/* هدر سرمه‌ای تیره پنل مدیریت */}
      <section className="relative bg-[#08111C] text-white overflow-hidden pt-10 pb-24 lg:pt-12 lg:pb-28">
        <div className="absolute inset-0 hero-diagonal-overlay" />
        <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B] mb-1.5">
              <span className="w-0.5 h-3.5 bg-[#DDB47B]" />
              <span>
                {isEn
                  ? 'UNIFIED CATALOG & COMMERCIAL MANAGEMENT'
                  : 'مدیریت یکپارچه کاتالوگ و بازرگانی'}
              </span>
            </div>
            <h1 className="text-2xl lg:text-4xl font-black text-white">
              {isEn
                ? 'GPA Vault CMS, Commercial Workflow & Client Handover'
                : 'پنل مدیریت کاتالوگ، درخواست‌های تجاری و آماده‌سازی تحویل'}
            </h1>
            <p className="text-xs text-white/75 mt-1">
              {isEn
                ? 'Publishing governance: Draft → Content Review → Gemological Verification → Approved → Published'
                : 'چهارچوب نظارت و انتشار: پیش‌نویس ← بررسی محتوا ← تأیید بازرگانی ← تصویب نهایی ← انتشار در کاتالوگ'}
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 border border-white/15 p-3 rounded-xl">
            <Shield className="w-4 h-4 text-[#DDB47B]" />
            <span className="text-xs text-white/80">
              {isEn ? 'Active Role:' : 'سطح دسترسی فعال:'}
            </span>
            <select
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value)}
              className="bg-[#08111C] text-[#DDB47B] border border-white/20 rounded-lg px-2.5 py-1 text-xs font-bold"
            >
              <option value="مدیر ارشد سامانه">
                {isEn ? 'System Administrator' : 'مدیر ارشد سامانه'}
              </option>
              <option value="مدیر کاتالوگ کالا">
                {isEn ? 'Catalog Manager' : 'مدیر کاتالوگ کالا'}
              </option>
              <option value="مدیر بازرگانی و تأمین">
                {isEn ? 'Commercial & Vault Manager' : 'مدیر بازرگانی و تأمین'}
              </option>
              <option value="مدیر برندها و شرکا">
                {isEn ? 'Partnerships Manager' : 'مدیر برندها و شرکا'}
              </option>
              <option value="ویراستار فنی">
                {isEn ? 'Gemological Editor' : 'ویراستار فنی'}
              </option>
              <option value="مسئول پیگیری استعلام">
                {isEn ? 'Inquiry Specialist' : 'مسئول پیگیری استعلام'}
              </option>
            </select>
          </div>
        </div>
      </section>

      {/* منوی تب‌های شناور */}
      <section className="relative z-20 -mt-14 max-w-[1400px] mx-auto px-4 sm:px-8">
        <div className="bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#E9E6E0] p-4 flex flex-wrap gap-2">
          {[
            {
              id: 'handover',
              label: isEn ? '01. Client Handover Checklist' : '۰۱. جمع‌بندی تحویل به مشتری',
            },
            {
              id: 'dashboard',
              label: isEn ? '02. Executive Dashboard' : '۰۲. داشبورد مدیریتی',
            },
            {
              id: 'inquiries',
              label: isEn
                ? `03. Commercial Inquiries (${inquiries.length})`
                : `۰۳. درخواست‌های تجاری (${inquiries.length})`,
            },
            {
              id: 'add_product',
              label: isEn ? '04. Add Piece (5 Steps)' : '۰۴. افزودن محصول (۵ مرحله)',
            },
            {
              id: 'supply_audit',
              label: isEn
                ? `05. Supply Channels (${supplyOffers.length})`
                : `۰۵. مسیرهای عرضه و تاریخ تأیید (${supplyOffers.length})`,
            },
            {
              id: 'audit_logs',
              label: isEn ? '06. Activity Log' : '۰۶. کارنامه ثبت تغییرات',
            },
            {
              id: 'wp_woo_acf',
              label: isEn
                ? '07. WordPress, WooCommerce & ACF'
                : '۰۷. قالب وردپرس، ووکامرس و فیلدهای ACF',
            },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() =>
                setActiveTab(
                  t.id as
                    | 'handover'
                    | 'dashboard'
                    | 'inquiries'
                    | 'add_product'
                    | 'supply_audit'
                    | 'audit_logs'
                    | 'wp_woo_acf'
                )
              }
              className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#08111C] text-[#DDB47B] shadow-sm'
                  : 'bg-[#F6F5F2] text-[#0E1724] border border-[#E9E6E0] hover:border-[#CFA368]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-8">
        {activeTab === 'handover' && (
          <ClientHandoverChecklist
            products={products}
            categories={categories}
            supplyOffers={supplyOffers}
            documents={documents}
            inquiries={inquiries}
            siteConfig={siteConfig}
            language={language}
            onNavigate={onNavigate}
            onJumpToTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-[#E9E6E0]">
              <div className="p-6">
                <span className="text-xs font-bold text-[#B88746] block mb-1">
                  {isEn ? '01 · ACTIVE CATALOG' : '۰۱ · کاتالوگ فعال'}
                </span>
                <div className="font-mono-index text-3xl font-black text-[#0E1724] my-1">
                  {products.filter((p) => p.status === 'published').length}
                </div>
                <span className="text-xs text-[#5A626E]">
                  {isEn ? 'Published vault pieces' : 'محصولات منتشرشده در کاتالوگ'}
                </span>
              </div>

              <div className="p-6 bg-[#08111C] text-white">
                <span className="text-xs font-bold text-[#DDB47B] block mb-1">
                  {isEn ? '02 · OPEN INQUIRIES' : '۰۲ · پرونده‌های استعلام باز'}
                </span>
                <div className="font-mono-index text-3xl font-black text-white my-1">
                  {inquiries.filter((i) => i.status !== 'closed').length}
                </div>
                <span className="text-xs text-white/70">
                  {isEn ? 'New & in-review cases' : 'درخواست‌های جدید و در جریان'}
                </span>
              </div>

              <div className="p-6">
                <span className="text-xs font-bold text-[#B88746] block mb-1">
                  {isEn ? '03 · VERIFIED SUPPLY' : '۰۳ · مسیرهای عرضه معتبر'}
                </span>
                <div className="font-mono-index text-3xl font-black text-[#0E1724] my-1">
                  {supplyOffers.length}
                </div>
                <span className="text-xs text-[#5A626E]">
                  {isEn ? 'Channels with verification date' : 'مسیرهای عرضه دارای تاریخ تأیید'}
                </span>
              </div>

              <div className="p-6">
                <span className="text-xs font-bold text-[#B88746] block mb-1">
                  ۰۴ · شبکه برندها و تأمین
                </span>
                <div className="font-mono-index text-3xl font-black text-[#0E1724] my-1">
                  {brands.length} / {suppliers.length}
                </div>
                <span className="text-xs text-[#5A626E]">برندهای مستقل / تأمین‌کنندگان</span>
              </div>
            </div>

            <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] p-6">
              <h3 className="text-sm font-black text-[#0E1724] pb-3 mb-4 border-b border-[#E9E6E0]">
                اطلاعات محرمانه تأمین‌کنندگان (غیرقابل نمایش در صفحات عمومی)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {suppliers.map((sup) => (
                  <div
                    key={sup.id}
                    className="p-4 rounded-xl bg-[#F6F5F2] border border-[#E9E6E0] text-xs space-y-1.5"
                  >
                    <div className="font-black text-[#0E1724]">{sup.name}</div>
                    <div className="text-[#5A626E]">وضعیت عمومی: {sup.publicContact}</div>
                    <div className="text-[#B88746] font-bold pt-1">
                      یادداشت قرارداد محرمانه: {sup.privateContactNote}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'inquiries' && (
          <div className="space-y-4">
            {inquiries.map((inq) => (
              <div
                key={inq.id}
                className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#E9E6E0]">
                  <div>
                    <span className="font-mono-index text-xs font-bold text-[#B88746] ml-3">
                      {inq.inquiryCode}
                    </span>
                    <span className="text-xs font-bold text-[#0E1724]">
                      {INQUIRY_TYPE_META[inq.inquiryType]?.title}
                    </span>
                    <span className="text-xs text-[#5A626E] mr-3">· {inq.createdAt}</span>
                  </div>

                  <select
                    value={inq.status}
                    onChange={(e) => {
                      const nextSt = e.target.value as InquiryWorkflowStatus;
                      onUpdateInquiryStatus(inq.id, nextSt);
                      setAuditLogs((prev) => [
                        {
                          id: `log-${Date.now()}`,
                          actor: activeRole,
                          action: `تغییر وضعیت درخواست ${inq.inquiryCode} به «${INQUIRY_STATUS_LABELS[nextSt]}»`,
                          timestamp: '۱۴۰۴/۰۸/۱۵ - اکنون',
                        },
                        ...prev,
                      ]);
                    }}
                    className="bg-[#08111C] text-[#DDB47B] rounded-xl px-3 py-1.5 text-xs font-bold"
                  >
                    {(Object.keys(INQUIRY_STATUS_LABELS) as InquiryWorkflowStatus[]).map((st) => (
                      <option key={st} value={st}>
                        {INQUIRY_STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="text-xs text-[#0E1724]">
                  <strong>سازمان:</strong> {inq.companyName} · <strong>تماس:</strong>{' '}
                  {inq.contactName} ({inq.phone}) · <strong>موقعیت:</strong> {inq.province}
                </div>
                <p className="text-xs text-[#5A626E] bg-[#F6F5F2] p-3.5 rounded-xl border border-[#E9E6E0]">
                  {inq.message}
                </p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'add_product' && (
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] p-6 lg:p-10 space-y-6">
            <div className="pb-4 border-b border-[#E9E6E0]">
              <h2 className="text-lg font-black text-[#0E1724] mb-3">
                فرم ۵ مرحله‌ای افزودن محصول به کاتالوگ
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { s: 1, t: '۱. اطلاعات پایه' },
                  { s: 2, t: '۲. مشخصات فنی' },
                  { s: 3, t: '۳. تصاویر و اسناد' },
                  { s: 4, t: '۴. مسیر عرضه' },
                  { s: 5, t: '۵. انتشار و گردش کار' },
                ].map((st) => (
                  <button
                    key={st.s}
                    type="button"
                    onClick={() => setWizardStep(st.s as 1 | 2 | 3 | 4 | 5)}
                    className={`p-2.5 rounded-xl text-xs font-bold border text-right cursor-pointer ${
                      wizardStep === st.s
                        ? 'bg-[#08111C] text-[#DDB47B] border-[#08111C]'
                        : 'bg-[#F6F5F2] text-[#0E1724] border-[#E9E6E0]'
                    }`}
                  >
                    {st.t}
                  </button>
                ))}
              </div>
            </div>

            {createdNotice && (
              <div className="p-3.5 rounded-xl bg-[#08111C] text-[#DDB47B] text-xs font-bold">
                {createdNotice}
              </div>
            )}

            <form onSubmit={handleCreateProductSubmit} className="space-y-5 max-w-2xl">
              {wizardStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0E1724] mb-1">
                      نام کامل محصول *
                    </label>
                    <input
                      type="text"
                      required
                      value={newProdName}
                      onChange={(e) => setNewProdName(e.target.value)}
                      placeholder="مثلاً: دمانتوئید گارنت کرمان تراش بیضی ۲.۵ قیراط"
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3.5 py-2.5 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#0E1724] mb-1">کد SKU</label>
                      <input
                        type="text"
                        value={newProdCode}
                        onChange={(e) => setNewProdCode(e.target.value)}
                        className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3.5 py-2.5 text-xs font-mono-index"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0E1724] mb-1">
                        دسته اصلی
                      </label>
                      <select
                        value={newProdCategory}
                        onChange={(e) => setNewProdCategory(e.target.value)}
                        className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3.5 py-2.5 text-xs"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0E1724] mb-1">
                      برند مستقل
                    </label>
                    <select
                      value={newProdBrand}
                      onChange={(e) => setNewProdBrand(e.target.value)}
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3.5 py-2.5 text-xs"
                    >
                      {brands.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} ({b.relationshipLabel})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {wizardStep === 2 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0E1724] mb-1">
                      گرید / استاندارد مرجع
                    </label>
                    <input
                      type="text"
                      value={newProdGrade}
                      onChange={(e) => setNewProdGrade(e.target.value)}
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3.5 py-2.5 text-xs font-mono-index"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0E1724] mb-1">
                      فرم تحویل
                    </label>
                    <input
                      type="text"
                      value={newProdForm}
                      onChange={(e) => setNewProdForm(e.target.value)}
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3.5 py-2.5 text-xs"
                    />
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="space-y-3 text-xs text-[#5A626E]">
                  <p>
                    تصویر اصلی با زاویه <strong className="text-[#0E1724]">Object Portrait</strong>{' '}
                    و برچسب Alt استاندارد به این مدخل متصل می‌شود.
                  </p>
                  <textarea
                    rows={2}
                    value={newProdShortDesc}
                    onChange={(e) => setNewProdShortDesc(e.target.value)}
                    placeholder="معرفی کوتاه محصول برای نمایش در کارت و بالای صفحه..."
                    className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl p-3 text-xs text-[#0E1724]"
                  />
                </div>
              )}

              {wizardStep === 4 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0E1724] mb-1">
                      تأمین‌کننده
                    </label>
                    <select
                      value={newProdSupplier}
                      onChange={(e) => setNewProdSupplier(e.target.value)}
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3 py-2.5 text-xs"
                    >
                      {suppliers.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0E1724] mb-1">
                      کانال عرضه
                    </label>
                    <select
                      value={newProdChannel}
                      onChange={(e) => setNewProdChannel(e.target.value as 'direct' | 'partner')}
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3 py-2.5 text-xs"
                    >
                      <option value="direct">عرضه مستقیم</option>
                      <option value="partner">شبکه همکار</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0E1724] mb-1">
                      حداقل مقدار
                    </label>
                    <input
                      type="text"
                      value={newProdMoq}
                      onChange={(e) => setNewProdMoq(e.target.value)}
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3.5 py-2.5 text-xs"
                    />
                  </div>
                </div>
              )}

              {wizardStep === 5 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0E1724] mb-1">
                      مرحله گردش کار انتشار
                    </label>
                    <select
                      value={publishWorkflowStage}
                      onChange={(e) =>
                        setPublishWorkflowStage(
                          e.target.value as
                            | 'Draft'
                            | 'Content Review'
                            | 'Trade Verification'
                            | 'Approved'
                            | 'Published'
                        )
                      }
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0] rounded-xl px-3.5 py-2.5 text-xs font-mono-index"
                    >
                      <option value="Draft">Draft (پیش‌نویس)</option>
                      <option value="Content Review">Content Review (بررسی محتوا)</option>
                      <option value="Trade Verification">Trade Verification (تأیید بازرگانی)</option>
                      <option value="Approved">Approved (تأیید نهایی)</option>
                      <option value="Published">Published (انتشار در کاتالوگ)</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="btn-gold-gradient px-6 py-3 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    ثبت نهایی مدخل در کاتالوگ کالا
                  </button>
                </div>
              )}

              <div className="pt-4 border-t border-[#E9E6E0] flex justify-between">
                {wizardStep > 1 ? (
                  <button
                    type="button"
                    onClick={() => setWizardStep((s) => (s - 1) as 1 | 2 | 3 | 4 | 5)}
                    className="px-4 py-2 bg-[#F6F5F2] border border-[#E9E6E0] text-xs font-bold rounded-xl cursor-pointer"
                  >
                    مرحله قبل
                  </button>
                ) : (
                  <span />
                )}
                {wizardStep < 5 && (
                  <button
                    type="button"
                    onClick={() => setWizardStep((s) => (s + 1) as 1 | 2 | 3 | 4 | 5)}
                    className="btn-gold-gradient px-5 py-2 text-xs font-bold rounded-xl cursor-pointer"
                  >
                    مرحله بعد ←
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {activeTab === 'supply_audit' && (
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] divide-y divide-[#E9E6E0] overflow-hidden">
            {supplyOffers.map((offer) => {
              const prod = products.find((p) => p.id === offer.productId);
              const sup = suppliers.find((s) => s.id === offer.supplierId);
              return (
                <div
                  key={offer.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-xs font-black text-[#0E1724]">
                      {prod?.name} · {offer.supplyChannelLabel}
                    </div>
                    <div className="text-xs text-[#5A626E] mt-0.5">
                      تأمین‌کننده: {sup?.name} · آخرین بررسی: {offer.lastVerifiedAt}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onVerifySupplyOfferDate(offer.id);
                      setAuditLogs((prev) => [
                        {
                          id: `log-${Date.now()}`,
                          actor: activeRole,
                          action: `تأیید مجدد شرایط عرضه ${prod?.productCode} در تاریخ ۱۴۰۴/۰۸/۱۵`,
                          timestamp: '۱۴۰۴/۰۸/۱۵ - اکنون',
                        },
                        ...prev,
                      ]);
                    }}
                    className="px-4 py-2 bg-[#F6F5F2] hover:bg-[#08111C] hover:text-[#DDB47B] border border-[#E9E6E0] text-xs font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    تأیید تاریخ امروز (۱۴۰۴/۰۸/۱۵)
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'audit_logs' && (
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] divide-y divide-[#E9E6E0] overflow-hidden">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <History className="w-4 h-4 text-[#B88746]" />
                  <span className="font-mono-index font-bold text-[#0E1724]">[{log.actor}]</span>
                  <span className="text-[#0E1724]">{log.action}</span>
                </div>
                <span className="text-[#5A626E] shrink-0">{log.timestamp}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'wp_woo_acf' && (
          <div className="space-y-6">
            {/* خلاصه وضعیت فایل‌های قالب وردپرس، ووکامرس و ACF */}
            <div className="bg-[#08111C] text-white rounded-2xl border border-[#DDB47B]/40 p-6 lg:p-8 shadow-xl">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-white/15">
                <div>
                  <span className="text-xs font-bold text-[#DDB47B] block mb-1">
                    WORDPRESS + WOOCOMMERCE + ACF GEMOLOGY SUITE
                  </span>
                  <h2 className="text-xl lg:text-2xl font-black text-white">
                    پکیج رسمی قالب وردپرس، پل ووکامرس و فیلدهای گوهرشناسی ACF
                  </h2>
                  <p className="text-xs text-white/75 mt-1.5 max-w-3xl leading-relaxed">
                    تمامی فایل‌های PHP پوسته وردپرس در پوشه{' '}
                    <code className="font-mono-index text-[#DDB47B] dir-ltr">/wordpress-theme/</code>{' '}
                    تولید شده‌اند و فرانت‌اند به‌صورت خودکار به اندپوینت‌های ووکامرس و فیلدهای اختصاصی گوهرشناسی ACF متصل است.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadAcfJson}
                    className="btn-gold-gradient px-5 py-3 rounded-xl text-xs font-bold shadow-md cursor-pointer"
                  >
                    دانلود فایل JSON فیلدهای گوهرشناسی ACF
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 text-xs">
                <div className="bg-white/5 border border-white/15 rounded-xl p-4 space-y-2">
                  <div className="font-mono-index text-[#DDB47B] font-bold dir-ltr">
                    1. /wordpress-theme/functions.php
                  </div>
                  <div className="font-bold text-white">هسته PHP قالب وردپرس و REST API</div>
                  <p className="text-white/70 leading-relaxed">
                    ثبت خودکار پست‌تایپ‌های <code className="dir-ltr">tsi_product</code> و{' '}
                    <code className="dir-ltr">gpa_inquiry</code>، تزریق{' '}
                    <code className="dir-ltr">window.__WP_INITIAL_DATA__</code> و بارگذاری باندل Vite.
                  </p>
                </div>

                <div className="bg-white/5 border border-white/15 rounded-xl p-4 space-y-2">
                  <div className="font-mono-index text-[#DDB47B] font-bold dir-ltr">
                    2. ACF Gemology Field Group
                  </div>
                  <div className="font-bold text-white">۱۰ فیلد تخصصی گوهرشناسی و بازرگانی</div>
                  <p className="text-white/70 leading-relaxed">
                    وزن قیراط، نوع تراش، درجه پاکی (VVS1/Loupe-Clean)، طیف رنگ، منشأ معدن، وضعیت بهسازی، مرجع گواهی (GIA/IGI/IR-LAB) و شماره گزارش.
                  </p>
                </div>

                <div className="bg-white/5 border border-white/15 rounded-xl p-4 space-y-2">
                  <div className="font-mono-index text-[#DDB47B] font-bold dir-ltr">
                    3. WooCommerce REST & Store Bridge
                  </div>
                  <div className="font-bold text-white">همگام‌سازی خودکار با محصولات ووکامرس</div>
                  <p className="text-white/70 leading-relaxed">
                    خواندن مستقیم <code className="dir-ltr">wc_get_products()</code> و{' '}
                    <code className="dir-ltr">/wp-json/wc/store/v1/products</code> به همراه قیمت، موجودی انبار، کد SKU و سبد خرید.
                  </p>
                </div>
              </div>
            </div>

            {/* جدول فیلدهای ثبت‌شده در ACF برای گوهرشناسی */}
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-[#E9E6E0]">
                <div>
                  <h3 className="text-sm font-black text-[#0E1724]">
                    جدول کلیدهای فیلدهای اختصاصی گوهرشناسی در ACF (فعال روی پست‌تایپ ووکامرس `product` و `tsi_product`)
                  </h3>
                  <p className="text-xs text-[#5A626E] mt-1">
                    این فیلدها در فایل <code className="font-mono-index dir-ltr">functions.php</code> به‌صورت خودکار ثبت شده‌اند و فایل JSON آن نیز برای درون‌ریزی در پیشخوان وردپرس آماده است.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      JSON.stringify(ACF_GEMOLOGY_FIELD_GROUP_JSON, null, 2)
                    );
                    setCopiedWpSnippet('acf-json');
                    window.setTimeout(() => setCopiedWpSnippet(null), 2200);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#08111C] text-[#DDB47B] text-xs font-bold cursor-pointer"
                >
                  {copiedWpSnippet === 'acf-json'
                    ? 'کد JSON در کلیپ‌بورد کپی شد ✓'
                    : 'کپی کد JSON فیلدهای ACF'}
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-right border-collapse">
                  <thead>
                    <tr className="bg-[#F6F5F2] text-[#0E1724] border-b border-[#E9E6E0]">
                      <th className="p-3 font-bold">عنوان فیلد در پیشخوان وردپرس</th>
                      <th className="p-3 font-bold font-mono-index dir-ltr text-left">ACF Field Name</th>
                      <th className="p-3 font-bold">نوع فیلد</th>
                      <th className="p-3 font-bold">نگاشت در فرانت‌اند GPA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9E6E0]">
                    {ACF_GEMOLOGY_FIELD_GROUP_JSON[0].fields.map((f) => (
                      <tr key={f.key} className="hover:bg-[#F6F5F2]/60">
                        <td className="p-3 font-bold text-[#0E1724]">{f.label}</td>
                        <td className="p-3 font-mono-index text-[#B88746] dir-ltr text-left font-bold">
                          {f.name}
                        </td>
                        <td className="p-3 font-mono-index text-[#5A626E]">{f.type}</td>
                        <td className="p-3 text-[#0E1724]">
                          متصل به شناسنامه محصول، فیلتر کاتالوگ و جدول مشخصات فنی
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
