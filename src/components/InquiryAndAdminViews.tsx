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
import { getCatalogImageFocalClass, type SiteConfig, type SiteLanguage } from '../config/siteConfig';
import { TradeHouseRoute } from './TradeHouseHeader';
import { ResilientImage } from './ResilientImage';
import { VaultEmptyState } from './VaultEmptyState';
import { ClientHandoverChecklist } from './ClientHandoverChecklist';
import { tr, isDocumentLtr, getDocumentLang } from '../utils/i18nCatalog';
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

const getInquiryShortCode = (code: InquiryTypeCode, lang?: SiteLanguage): string => {
  const active = lang ?? getDocumentLang();
  const map: Record<InquiryTypeCode, [string, string, string]> = {
    product_info: [
      '۰۱ · استعلام مشخصات کالا',
      '01 · Product & Gem Specifications',
      '01 · Spécifications produit & gemme',
    ],
    supply_quote: [
      '۰۲ · استعلام شرایط عرضه',
      '02 · Supply Terms & Commercial Quote',
      '02 · Conditions d’offre & Devis B2B',
    ],
    technical: [
      '۰۳ · مشاوره فنی و گوهرشناسی',
      '03 · Gemological & Technical Consultation',
      '03 · Conseil technique & gemmologique',
    ],
    partnership: [
      '۰۴ · همکاری تجاری مستمر',
      '04 · Long-Term B2B Partnership',
      '04 · Partenariat commercial durable',
    ],
    supplier_registration: [
      '۰۵ · ثبت در شبکه تأمین',
      '05 · Supplier Network Registration',
      '05 · Référencement fournisseur',
    ],
    general: [
      '۰۶ · ارتباط با واحد بازرگانی',
      '06 · Direct Commercial Desk Contact',
      '06 · Contact direct pôle commercial',
    ],
  };
  return active === 'en' ? map[code][1] : active === 'fr' ? map[code][2] : map[code][0];
};

const getInquiryMetaText = (
  code: InquiryTypeCode,
  lang?: SiteLanguage
): { title: string; purpose: string } => {
  const active = lang ?? getDocumentLang();
  if (active === 'fa') return INQUIRY_TYPE_META[code];
  if (active === 'fr') {
    const frMap: Record<InquiryTypeCode, { title: string; purpose: string }> = {
      product_info: {
        title: 'Spécifications produit & gemme',
        purpose: 'Demander fiches techniques, certificats gemmologiques ou détails d’origine.',
      },
      supply_quote: {
        title: 'Conditions d’offre & Devis B2B',
        purpose: 'Consulter disponibilité, MOQ, conditionnement et délais de livraison.',
      },
      technical: {
        title: 'Conseil gemmologique & technique',
        purpose: 'Échanger avec nos gemmologues sur la classification ou le choix des lots.',
      },
      partnership: {
        title: 'Partenariat maisons & galeries',
        purpose: 'Mettre en place un approvisionnement récurrent pour galeries, joailliers ou ateliers.',
      },
      supplier_registration: {
        title: 'Intégration réseau partenaires',
        purpose: 'Présenter vos capacités minières, lapidaires ou joaillières au réseau GPA.',
      },
      general: {
        title: 'Demande commerciale générale',
        purpose: 'Planifier un entretien exécutif ou contacter directement le pôle commercial GPA.',
      },
    };
    return frMap[code];
  }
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

const getInquiryStatusLabel = (status: InquiryWorkflowStatus, lang: SiteLanguage): string => {
  if (lang === 'fa') return INQUIRY_STATUS_LABELS[status];
  if (lang === 'fr') {
    const frStatus: Record<InquiryWorkflowStatus, string> = {
      new: 'Nouveau (en attente)',
      reviewing: 'Examen gemmologique',
      need_more_info: 'Infos complémentaires requises',
      in_progress: 'Préparation au coffre',
      answered: 'Répondu',
      closed: 'Clôturé',
    };
    return frStatus[status] || INQUIRY_STATUS_LABELS[status];
  }
  const enStatus: Record<InquiryWorkflowStatus, string> = {
    new: 'New (Pending Review)',
    reviewing: 'Gemologist Reviewing',
    need_more_info: 'Needs Additional Info',
    in_progress: 'Preparing from Vault',
    answered: 'Answered',
    closed: 'Closed',
  };
  return enStatus[status] || INQUIRY_STATUS_LABELS[status];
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
  const isLtr = isDocumentLtr();
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [province, setProvince] = useState(() => tr('تهران', 'Tehran', 'Téhéran'));
  const [city, setCity] = useState('');
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedTrackingCode, setSubmittedTrackingCode] = useState<string | null>(null);

  const [shouldRenderDrawer, setShouldRenderDrawer] = useState(
    () => mode === 'drawer' && Boolean(isOpen)
  );
  const [isDrawerEntered, setIsDrawerEntered] = useState(false);
  const [drawerBadgeKey, setDrawerBadgeKey] = useState(0);
  const prevItemCountRef = React.useRef(items.length);

  useEffect(() => {
    if (items.length > prevItemCountRef.current) {
      setDrawerBadgeKey((k) => k + 1);
    }
    prevItemCountRef.current = items.length;
  }, [items.length]);

  useEffect(() => {
    if (mode !== 'drawer') return;
    if (isOpen) {
      setShouldRenderDrawer(true);
      let innerRaf = 0;
      const outerRaf = window.requestAnimationFrame(() => {
        innerRaf = window.requestAnimationFrame(() => {
          setIsDrawerEntered(true);
        });
      });
      return () => {
        window.cancelAnimationFrame(outerRaf);
        if (innerRaf) window.cancelAnimationFrame(innerRaf);
      };
    }

    setIsDrawerEntered(false);
    const timer = window.setTimeout(() => {
      setShouldRenderDrawer(false);
    }, 340);
    return () => window.clearTimeout(timer);
  }, [mode, isOpen]);

  useEffect(() => {
    if (mode !== 'drawer' || !isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mode, isOpen, onClose]);

  if (mode === 'drawer' && !shouldRenderDrawer) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      setErrorMessage(
        tr(
          'فهرست استعلام خالی است. ابتدا حداقل یک کالا از کاتالوگ انتخاب کنید.',
          'Your inquiry shortlist is empty. Please add at least one item from the catalog.',
          'Votre sélection de demande est vide. Veuillez ajouter au moins une pièce depuis le catalogue.'
        )
      );
      return;
    }
    if (!companyName.trim() || !contactName.trim() || !phone.trim()) {
      setErrorMessage(
        tr(
          'تکمیل نام شرکت، نام تماس و شماره تلفن الزامی است.',
          'Please complete Company Name, Contact Person, and Phone Number.',
          'Veuillez renseigner la société, le nom du contact et le téléphone.'
        )
      );
      return;
    }
    setErrorMessage(null);
    const code = onSubmitInquiryRecord({
      inquiryType: 'supply_quote',
      companyName,
      contactName,
      jobTitle: jobTitle || tr('مدیر خرید / بازرگانی', 'Procurement / Commercial Manager', 'Directeur achats / commercial'),
      phone,
      email,
      province,
      city: city || province,
      message:
        message ||
        tr(
          'استعلام شرایط عرضه برای اقلام ثبت‌شده در دفتر درخواست.',
          'Supply terms inquiry for shortlisted catalog items.',
          'Demande de conditions d’offre pour les pièces sélectionnées.'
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
              'Commercial Inquiry Registered & Tracking Code Issued',
              'Demande commerciale enregistrée & Code de suivi émis'
            )}
          </div>
          <h3 className="font-heading-doran text-xl font-black text-[#0E1724]">
            {tr(
              'فهرست درخواست شما ثبت شد و به واحد بازرگانی ارجاع گردید',
              'Your inquiry shortlist has been submitted to the GPA Commercial Desk',
              'Votre sélection a été transmise au pôle commercial GPA'
            )}
          </h3>
          <p className="text-xs text-[#5A626E] max-w-md mx-auto leading-relaxed">
            {tr(
              'واحد بازرگانی پس از بررسی مسیرهای عرضه مستقیم و شبکه همکاران، شرایط تحویل را به شما اعلام خواهد کرد.',
              'Our commercial specialists will review direct vault inventory and partner network channels and contact you shortly.',
              'Nos spécialistes commerciaux vérifient l’inventaire du coffre et le réseau partenaire et vous contacteront rapidement.'
            )}
          </p>
          <div className="bg-[#08111C] text-white rounded-xl px-6 py-3.5 inline-block border border-[#DDB47B]/40">
            <span className="block text-[11px] text-white/70 mb-0.5">
              {tr('کد پیگیری درخواست:', 'Tracking Code:', 'Code de suivi :')}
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
              {tr('بازگشت به کاتالوگ کالاها', 'Return to Product Catalog', 'Retour au catalogue')}
            </button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <VaultEmptyState
          variant="inquiry"
          compact={mode === 'drawer'}
          eyebrow={tr('دفتر استعلام بازرگانی', 'Commercial Shortlist', 'Sélection B2B')}
          title={tr(
            'فهرست استعلام شما در حال حاضر خالی است',
            'Your Inquiry Shortlist is Currently Empty',
            'Votre sélection de demande est actuellement vide'
          )}
          description={tr(
            'می‌توانید چند گوهرسنگ، جواهر یا کلکسیون را از کاتالوگ انتخاب کرده و همه را در یک درخواست یکپارچه برای واحد بازرگانی ارسال کنید.',
            'Select gemstones, fine jewelry pieces, or collections from the catalog to submit a single consolidated inquiry to our desk.',
            'Sélectionnez des gemmes, pièces de joaillerie ou collections du catalogue pour soumettre une demande consolidée.'
          )}
          actions={[
            {
              label: tr('مرور کاتالوگ آثار', 'Browse Vault Catalog', 'Parcourir le catalogue'),
              onClick: () => {
                if (onClose) onClose();
                onNavigate({ page: 'products' });
              },
              variant: 'primary',
              icon: 'arrow',
            },
            {
              label: tr('استعلام مستقیم بدون انتخاب کالا', 'Direct General Inquiry', 'Demande directe générale'),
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
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0]/90 divide-y divide-[#E9E6E0]/90 overflow-hidden shadow-xs">
            <div className="p-4 bg-[#08111C] text-white flex items-center justify-between text-xs">
              <span className="font-bold text-[#DDB47B]">
                {tr(
                  `اقلام داخل دفتر درخواست (${items.length} کالا)`,
                  `Shortlisted Items (${items.length} Items)`,
                  `Pièces sélectionnées (${items.length})`
                )}
              </span>
              <button
                type="button"
                onClick={onClearList}
                className="text-white/75 hover:text-[#DDB47B] underline font-medium cursor-pointer"
              >
                {tr('حذف همه', 'Clear All', 'Tout effacer')}
              </button>
            </div>

            {items.map((item, idx) => {
              const matchedProduct = products.find((p) => p.id === item.productId);
              return (
                <div
                  key={item.productId}
                  className="p-3.5 sm:p-4 space-y-3 gpa-shortlist-item-enter"
                >
                  <div className="flex items-start justify-between gap-2.5 sm:gap-3">
                    <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
                      {matchedProduct && (
                        <button
                          type="button"
                          onClick={() => {
                            if (mode === 'drawer' && onClose) onClose();
                            onNavigate({ page: 'product-detail', slug: matchedProduct.slug });
                          }}
                          className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-[#F5F2EB] border border-[#E9E6E0]/90 shrink-0 cursor-pointer"
                          title={item.productName}
                        >
                          <ResilientImage
                            src={matchedProduct.media[0]?.url || STUDIO_IMAGES.realDemantoidFaceted}
                            alt={item.productName}
                            width={112}
                            height={112}
                            className={`w-full h-full object-cover ${getCatalogImageFocalClass(matchedProduct.media[0]?.url)}`}
                          />
                        </button>
                      )}
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[#B88746]">
                          {tr('ردیف', 'Item', 'Article')}{' '}
                          {isLtr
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
                          className={`font-heading-doran text-xs sm:text-sm font-black text-[#0E1724] leading-snug break-words ${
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
                      title={tr('حذف کالا', 'Remove Item', 'Retirer l’article')}
                      aria-label={tr('حذف کالا', 'Remove Item', 'Retirer l’article')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-[#5A626E] mb-1">
                        {tr('مقدار موردنیاز:', 'Quantity:', 'Quantité :')}
                      </label>
                      <input
                        type="text"
                        value={item.requestedQuantity}
                        onChange={(e) =>
                          onUpdateItem(item.productId, { requestedQuantity: e.target.value })
                        }
                        className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-lg px-2.5 py-2 text-xs text-[#0E1724] outline-none focus:border-[#CFA368]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-[#5A626E] mb-1">
                        {tr('واحد:', 'Unit:', 'Unité :')}
                      </label>
                      <input
                        type="text"
                        value={item.unit}
                        onChange={(e) => onUpdateItem(item.productId, { unit: e.target.value })}
                        className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-lg px-2.5 py-2 text-xs text-[#0E1724] outline-none focus:border-[#CFA368]"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-[10px] font-semibold text-[#5A626E] mb-1">
                        {tr('مسیر عرضه:', 'Supply Channel:', 'Canal d’offre :')}
                      </label>
                      <select
                        value={item.requestedSupplyChannel}
                        onChange={(e) =>
                          onUpdateItem(item.productId, {
                            requestedSupplyChannel: e.target.value as 'any' | 'direct' | 'partner',
                          })
                        }
                        className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-lg px-2.5 py-2 text-xs text-[#0E1724] outline-none focus:border-[#CFA368]"
                      >
                        <option value="any">
                          {tr('مستقیم یا شبکه همکار', 'Direct or Partner Network', 'Direct ou réseau partenaire')}
                        </option>
                        <option value="direct">{tr('فقط عرضه مستقیم', 'Direct Supply Only', 'Offre directe uniquement')}</option>
                        <option value="partner">{tr('شبکه همکار', 'Partner Network', 'Réseau partenaire')}</option>
                      </select>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={item.itemNote}
                    onChange={(e) => onUpdateItem(item.productId, { itemNote: e.target.value })}
                    placeholder={tr(
                      'توضیح فنی این ردیف (گرید، ابعاد یا شرایط خاص)...',
                      'Item specifications (cut, carat, grade, or packaging notes)...',
                      'Précisions techniques (taille, carat, pureté ou conditionnement)...'
                    )}
                    className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-lg px-2.5 py-2 text-xs text-[#0E1724] outline-none focus:border-[#CFA368]"
                  />
                </div>
              );
            })}
          </div>

          {/* فرم مشخصات سازمان */}
          <form
            onSubmit={handleSubmit}
            className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0]/90 p-4 sm:p-6 space-y-4 shadow-xs"
          >
            <div className="flex items-center gap-2 text-[11px] font-bold text-[#B88746]">
              <span className="w-0.5 h-3.5 bg-[#B88746]" />
              <span>{tr('اطلاعات واحد درخواست‌کننده', 'Requester Organization Details', 'Coordonnées du demandeur')}</span>
            </div>
            <h3 className="font-heading-doran text-sm font-black text-[#0E1724] pb-2 border-b border-[#E9E6E0]/90">
              {tr(
                'مشخصات سازمان و ارسال درخواست واحد',
                'Organization Details & Consolidated Submission',
                'Informations société & Envoi groupé'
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
                  {tr('نام شرکت / گالری / سازمان *', 'Company / Gallery / Organization *', 'Société / Galerie / Maison *')}
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#CFA368]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0E1724] mb-1">
                  {tr('نام تماس (درخواست‌کننده) *', 'Contact Name *', 'Nom du contact *')}
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#CFA368]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0E1724] mb-1">
                  {tr('شماره تلفن مستقیم / همراه *', 'Direct Phone / Mobile *', 'Téléphone direct / Mobile *')}
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#CFA368] dir-ltr text-start"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0E1724] mb-1">
                  {tr('استان / شهر مقصد', 'Destination City / Country', 'Ville / Pays de destination')}
                </label>
                <input
                  type="text"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#CFA368]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0E1724] mb-1">
                {tr('شرح درخواست و زمان موردنیاز', 'Inquiry Notes & Required Delivery Timeline', 'Détails et délai souhaité')}
              </label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl p-3 text-xs outline-none focus:border-[#CFA368]"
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
                  'Submit Consolidated Inquiry & Get Tracking Code',
                  'Envoyer la demande et obtenir un code de suivi'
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
        aria-hidden={!isDrawerEntered}
        onClick={(e) => {
          if (e.target === e.currentTarget && onClose) onClose();
        }}
        className={`fixed inset-0 z-50 flex justify-end bg-[#08111C]/70 backdrop-blur-md gpa-drawer-backdrop ${
          isDrawerEntered ? 'gpa-drawer-backdrop-open' : ''
        }`}
      >
        <div
          className={`w-full sm:max-w-xl bg-[#FAF9F6] h-[100dvh] flex flex-col border-s border-[#E9E6E0]/90 shadow-2xl overflow-hidden gpa-drawer-panel ${
            isDrawerEntered ? 'gpa-drawer-panel-open' : ''
          }`}
        >
          <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#E2DFD9] gpa-liquid-glass-ivory">
            <div className="min-w-0">
              <span className="text-[10px] sm:text-[11px] font-bold text-[#B88746] block truncate">
                {tr('دفتر درخواست چندکالایی', 'Multi-Item Trade Shortlist', 'Sélection B2B multi-pièces')}
              </span>
              <h2 className="font-heading-doran text-sm sm:text-base font-black text-[#0E1724] flex items-center gap-2">
                <span className="truncate">
                  {tr('فهرست استعلام من', 'My Inquiry List', 'Ma sélection')}
                </span>
                <span
                  key={drawerBadgeKey}
                  className={`inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full text-[11px] font-mono-index font-bold tabular-nums shrink-0 ${
                    items.length > 0
                      ? 'bg-[#DDB47B] text-[#08111C]'
                      : 'bg-[#E9E6E0] text-[#5A626E]'
                  } ${drawerBadgeKey > 0 ? 'gpa-badge-bounce' : ''}`}
                >
                  {items.length}
                </span>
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
                {tr('صفحه کامل', 'Full Page', 'Pleine page')}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label={tr('بستن فهرست استعلام', 'Close Inquiry Drawer', 'Fermer le tiroir')}
                className="h-9 w-9 bg-[#FFFFFF] border border-[#E9E6E0]/90 hover:border-[#CFA368] flex items-center justify-center rounded-xl transition-colors cursor-pointer"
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
              {tr('خانه', 'Home', 'Accueil')}
            </button>
            <span>/</span>
            <span className="font-bold text-[#DDB47B]">
              {tr('فهرست استعلام من', 'My Inquiry List', 'Ma liste de demande')}
            </span>
          </nav>

          <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
            <span className="w-0.5 h-3.5 bg-[#DDB47B]" />
            <span>
              {tr('دفتر درخواست و استعلام یکپارچه', 'Consolidated B2B Inquiry Shortlist', 'Demande B2B consolidée')}
            </span>
          </div>
          <h1 className="font-heading-doran text-2xl lg:text-4xl font-black text-white">
            {tr(
              'دفتر درخواست و فهرست استعلام چندکالایی',
              'Multi-Item Trade Shortlist & Quote Request',
              'Sélection multi-pièces & Demande de devis'
            )}
          </h1>
          <p className="text-xs sm:text-sm text-white/80">
            {tr(
              'اقلام انتخابی شما در یک درخواست تجاری واحد برای بررسی شرایط عرضه ثبت می‌شوند.',
              'Your selected items are submitted together in a single commercial inquiry for supply verification.',
              'Vos pièces sélectionnées sont regroupées en une seule demande commerciale.'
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
  const isLtr = isDocumentLtr();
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
  const [province, setProvince] = useState(() => tr('تهران', 'Tehran', 'Téhéran'));
  const [city, setCity] = useState(() => tr('تهران', 'Tehran', 'Téhéran'));
  const [selectedProductId, setSelectedProductId] = useState<string>(
    preselectedProductId || ''
  );
  const [requestedQuantity, setRequestedQuantity] = useState(() => (isLtr ? '1' : '۱'));
  const [requestedUnit, setRequestedUnit] = useState(() =>
    tr('قیراط (ct)', 'Carat (ct)', 'Carat (ct)')
  );
  const [requiredTimeframe, setRequiredTimeframe] = useState(() =>
    tr('طی ۲ هفته کاری', 'Within 2 business weeks', 'Sous 2 semaines ouvrées')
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
          'Please complete Company Name, Contact Name, and Phone Number before continuing.',
          'Veuillez renseigner la société, le contact et le numéro de téléphone.'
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
            itemNote: `${tr('زمان موردنیاز', 'Target timeframe', 'Délai souhaité')}: ${requiredTimeframe}${message ? ` — ${message}` : ''}`,
          },
        ]
      : [];

    const code = onSubmitInquiryRecord({
      inquiryType: selectedType,
      companyName: companyName || tr('سازمان ثبت‌شده', 'Registered Organization', 'Organisation enregistrée'),
      contactName: contactName || tr('مدیر بازرگانی', 'Commercial Contact', 'Contact commercial'),
      jobTitle: jobTitle || tr('مدیر خرید', 'Procurement Director', 'Directeur achats'),
      phone: phone || '',
      email,
      province,
      city,
      message: `${message} (${tr('زمان تحویل موردنیاز', 'Target delivery', 'Délai souhaité')}: ${requiredTimeframe})`,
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
              src={STUDIO_IMAGES.realOpalPearlJewelry}
              alt={tr('تماس با ما و استعلام تجاری', 'Contact Us & Commercial Inquiry', 'Contact & Demande commerciale')}
              priority
              fetchPriority="high"
              width={1600}
              height={900}
              className={`w-full h-full object-cover ${getCatalogImageFocalClass(STUDIO_IMAGES.realOpalPearlJewelry)} brightness-[1.03] contrast-[1.04] saturate-[1.04]`}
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
            <span className="font-bold text-[#DDB47B]">
              {tr('تماس با ما و استعلام تجاری', 'Contact Us & Commercial Inquiry', 'Contact & Demande B2B')}
            </span>
          </nav>

          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B]">
              <span className="w-0.5 h-3.5 bg-[#DDB47B]" />
              <span>
                {tr(
                  'میز بازرگانی · فرآیند ۴ مرحله‌ای ثبت استعلام',
                  'GPA Commercial Desk · 4-Step B2B Inquiry Process',
                  'Pôle commercial GPA · Processus B2B en 4 étapes'
                )}
              </span>
            </div>
            <h1 className="font-heading-doran text-3xl sm:text-4xl lg:text-5xl font-black leading-tight">
              <span className="text-white block">
                {tr('تماس با ما، ثبت درخواست اطلاعات', 'Contact Us, Request Specifications', 'Contactez-nous, demandez les fiches')}
              </span>
              <span className="text-gold-champagne block mt-1">
                {tr(
                  'استعلام شرایط عرضه و همکاری تجاری',
                  '& Commercial Supply Inquiries',
                  '& Conditions d’approvisionnement B2B'
                )}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-white/80">
              {tr(
                'فرآیند ساده، شفاف و حرفه‌ای در ۴ مرحله همراه با صدور کد پیگیری مستقیم واحد بازرگانی گوهران پارس اروند.',
                'Streamlined 4-step commercial inquiry with instant tracking code issued by the Goharan Pars Arvand Commercial Desk.',
                'Demande commerciale structurée en 4 étapes avec code de suivi immédiat émis par le pôle GPA.'
              )}
            </p>
          </div>
        </div>
      </section>

      {/* ۲. نوار شناور ۴ مرحله‌ای روی لبه هیرو */}
      <section className="relative z-20 -mt-14 max-w-[1400px] mx-auto px-4 sm:px-8">
        <div
          className={`bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#E9E6E0]/90 overflow-hidden grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x ${
            !isLtr ? 'md:divide-x-reverse' : ''
          } divide-[#E9E6E0]/90`}
        >
          {[
            {
              num: 1,
              faNum: isLtr ? '01' : '۰۱',
              title: tr('نوع درخواست تجاری', 'Inquiry Type', 'Type de demande'),
              sub: tr('انتخاب موضوع استعلام', 'Select Inquiry Topic', 'Choisir le sujet'),
            },
            {
              num: 2,
              faNum: isLtr ? '02' : '۰۲',
              title: tr('مشخصات سازمان', 'Organization Info', 'Coordonnées société'),
              sub: tr('واحد خرید یا گالری', 'Buyer or Gallery Details', 'Acheteur ou galerie'),
            },
            {
              num: 3,
              faNum: isLtr ? '03' : '۰۳',
              title: tr('جزئیات نیاز و کالا', 'Product & Quantity', 'Pièce & Quantité'),
              sub: tr('مقدار و زمان تحویل', 'Volume & Lead Time', 'Volume & Délai'),
            },
            {
              num: 4,
              faNum: isLtr ? '04' : '۰۴',
              title: tr('مرور و ثبت نهایی', 'Review & Submit', 'Vérification & Envoi'),
              sub: tr('دریافت کد پیگیری', 'Get Tracking Code', 'Code de suivi'),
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
                  className={`font-heading-doran text-2xl font-black leading-none shrink-0 ${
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
          <div className="lg:col-span-8 bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0]/90 p-6 lg:p-10 shadow-xs">
            {trackingCode ? (
              <div className="p-8 bg-[#F6F5F2] rounded-2xl border border-[#CFA368] text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#B88746] mx-auto" />
                <div className="text-xs font-bold text-[#B88746]">
                  {tr(
                    'تأیید دریافت درخواست و ارجاع به واحد بازرگانی',
                    'Inquiry Confirmed & Routed to GPA Commercial Desk',
                    'Demande confirmée & transmise au pôle commercial GPA'
                  )}
                </div>
                <h2 className="font-heading-doran text-2xl font-black text-[#0E1724]">
                  {tr(
                    'درخواست تجاری شما با موفقیت ثبت گردید',
                    'Your Commercial Inquiry Has Been Submitted',
                    'Votre demande commerciale a été enregistrée'
                  )}
                </h2>
                <p className="text-xs sm:text-sm text-[#5A626E] max-w-md mx-auto">
                  {tr(
                    'کد پیگیری زیر را نزد خود نگه دارید. درخواست شما در پنل مدیریت بازرگانی ثبت شد.',
                    'Please retain your tracking code below. Our commercial team will respond promptly.',
                    'Conservez votre code de suivi ci-dessous. Notre équipe commerciale vous répondra rapidement.'
                  )}
                </p>
                <div className="bg-[#08111C] text-white rounded-xl border border-[#DDB47B]/40 px-6 py-4 inline-block">
                  <span className="block text-xs text-white/70 mb-1">
                    {tr('کد پیگیری:', 'Tracking Code:', 'Code de suivi :')}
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
                    {tr('ثبت درخواست جدید', 'Submit Another Inquiry', 'Nouvelle demande')}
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
                    <h2 className="font-heading-doran text-lg font-black text-[#0E1724]">
                      {tr(
                        'مرحله ۱: نوع درخواست تجاری خود را انتخاب کنید',
                        'Step 1: Select Your Commercial Inquiry Type',
                        'Étape 1 : Sélectionnez le type de demande'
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
                                : 'bg-[#F6F5F2] text-[#0E1724] border-[#E9E6E0]/90 hover:border-[#CFA368] hover:bg-white'
                            }`}
                          >
                            <div className="text-[11px] text-[#B88746] font-bold mb-1">
                              {getInquiryShortCode(key)}
                            </div>
                            <div className="font-heading-doran text-sm font-black mb-1.5">{meta.title}</div>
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
                    <h2 className="font-heading-doran text-lg font-black text-[#0E1724]">
                      {tr(
                        'مرحله ۲: مشخصات سازمان درخواست‌دهنده',
                        'Step 2: Organization & Contact Information',
                        'Étape 2 : Coordonnées de la société et du contact'
                      )}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('نام شرکت / گالری / سازمان *', 'Company / Gallery / Organization *', 'Société / Galerie / Maison *')}
                        </label>
                        <input
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder={tr('نام رسمی مجموعه', 'Official company or gallery name', 'Raison sociale officielle')}
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#CFA368]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('نام و نام خانوادگی تماس *', 'Full Contact Name *', 'Nom complet du contact *')}
                        </label>
                        <input
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder={tr('نام کامل', 'Full name', 'Nom et prénom')}
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#CFA368]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('سمت سازمانی', 'Job Title / Role', 'Fonction / Poste')}
                        </label>
                        <input
                          type="text"
                          value={jobTitle}
                          onChange={(e) => setJobTitle(e.target.value)}
                          placeholder={tr(
                            'مدیر خرید / بازرگانی / مدیر گالری',
                            'Procurement Director / Gallery Owner',
                            'Directeur achats / Direction galerie'
                          )}
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#CFA368]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('شماره تلفن *', 'Phone Number *', 'Téléphone *')}
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+98..."
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#CFA368] dir-ltr text-start"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('استان و شهر', 'City & Country', 'Ville & Pays')}
                        </label>
                        <input
                          type="text"
                          value={`${province} - ${city}`}
                          onChange={(e) => {
                            const p = e.target.value.split('-');
                            setProvince(p[0]?.trim() || '');
                            setCity(p[1]?.trim() || '');
                          }}
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#CFA368]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('ایمیل سازمانی', 'Corporate Email', 'E-mail professionnel')}
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="info@company.com"
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#CFA368] dir-ltr text-start"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-4">
                    <h2 className="font-heading-doran text-lg font-black text-[#0E1724]">
                      {tr(
                        'مرحله ۳: جزئیات نیاز، کالا و زمان‌بندی',
                        'Step 3: Product Selection, Quantity & Timeline',
                        'Étape 3 : Sélection produit, quantité & délais'
                      )}
                    </h2>
                    <div>
                      <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                        {tr(
                          'محصول مرتبط در کاتالوگ (در صورت مشخص بودن)',
                          'Related Catalog Item (Optional)',
                          'Pièce du catalogue concernée (optionnel)'
                        )}
                      </label>
                      <select
                        value={selectedProductId}
                        onChange={(e) => setSelectedProductId(e.target.value)}
                        className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3.5 py-2.5 text-xs outline-none"
                      >
                        <option value="">
                          {tr(
                            '— بدون محصول خاص / درخواست کلی —',
                            '— General Inquiry / Custom Specification —',
                            '— Demande générale / Spécification sur mesure —'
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
                          {tr('مقدار تخمینی', 'Estimated Quantity', 'Quantité estimée')}
                        </label>
                        <input
                          type="text"
                          value={requestedQuantity}
                          onChange={(e) => setRequestedQuantity(e.target.value)}
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('واحد عرضه', 'Unit', 'Unité')}
                        </label>
                        <input
                          type="text"
                          value={requestedUnit}
                          onChange={(e) => setRequestedUnit(e.target.value)}
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                          {tr('زمان موردنیاز تحویل', 'Target Delivery Timeframe', 'Délai souhaité')}
                        </label>
                        <input
                          type="text"
                          value={requiredTimeframe}
                          onChange={(e) => setRequiredTimeframe(e.target.value)}
                          className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3 py-2 text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0E1724] mb-1.5">
                        {tr(
                          'شرح کامل درخواست، مشخصات فنی یا شرایط همکاری',
                          'Detailed Inquiry Description, Specifications, or Partnership Terms',
                          'Description détaillée, spécifications ou conditions souhaitées'
                        )}
                      </label>
                      <textarea
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={tr(
                          'جزئیات قیراط، نوع تراش، شناسنامه گوهرشناسی (GIA/GRS/GPA)، کلکسیون یا مقصد تحویل خود را بنویسید...',
                          'Describe carat/cut requirements, certification (GIA/GRS/GPA), heritage collection, or delivery destination...',
                          'Précisez vos critères de caratage, taille, certification (GIA/GRS/GPA), collection ou destination...'
                        )}
                        className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl p-3.5 text-xs outline-none focus:border-[#CFA368]"
                      />
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <form onSubmit={handleFinalSubmit} className="space-y-5">
                    <h2 className="font-heading-doran text-lg font-black text-[#0E1724]">
                      {tr(
                        'مرحله ۴: مرور اطلاعات و ارسال نهایی',
                        'Step 4: Review & Final Submission',
                        'Étape 4 : Vérification & Envoi final'
                      )}
                    </h2>
                    <div className="bg-[#F6F5F2] rounded-xl border border-[#E9E6E0]/90 p-5 space-y-3 text-xs">
                      <div className="flex justify-between py-1.5 border-b border-[#E9E6E0]/90">
                        <span className="text-[#5A626E]">
                          {tr('نوع درخواست:', 'Inquiry Type:', 'Type de demande :')}
                        </span>
                        <span className="font-bold text-[#0E1724]">
                          {getInquiryMetaText(selectedType).title} (
                          {getInquiryShortCode(selectedType)})
                        </span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-[#E9E6E0]/90">
                        <span className="text-[#5A626E]">
                          {tr('نام سازمان و رابط:', 'Organization & Contact:', 'Société & Contact :')}
                        </span>
                        <span className="font-bold text-[#0E1724]">
                          {companyName} · {contactName} ({jobTitle || '—'})
                        </span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-[#E9E6E0]/90">
                        <span className="text-[#5A626E]">
                          {tr('اطلاعات تماس و موقعیت:', 'Phone & Location:', 'Téléphone & Localisation :')}
                        </span>
                        <span className="font-mono-index font-bold text-[#0E1724]">
                          {phone} · {province}
                        </span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-[#E9E6E0]/90">
                        <span className="text-[#5A626E]">
                          {tr('کالای انتخابی:', 'Selected Item:', 'Pièce sélectionnée :')}
                        </span>
                        <span className="font-bold text-[#0E1724]">
                          {selectedProduct
                            ? `${selectedProduct.name} (${requestedQuantity} ${requestedUnit})`
                            : tr(
                                'درخواست عمومی / بدون کالای خاص',
                                'General Inquiry / Custom Item',
                                'Demande générale / Sur mesure'
                              )}
                        </span>
                      </div>
                      <div className="pt-1">
                        <span className="text-[#5A626E] block mb-1">
                          {tr('شرح درخواست:', 'Inquiry Notes:', 'Notes de demande :')}
                        </span>
                        <p className="text-[#0E1724] font-medium">
                          {message ||
                            tr(
                              'بررسی شرایط عرضه و ارسال مستندات',
                              'Requesting supply terms and official documentation',
                              'Demande de conditions d’offre et documentation officielle'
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
                          'Confirm & Issue Tracking Code',
                          'Confirmer & Obtenir le code de suivi'
                        )}
                      </span>
                    </button>
                  </form>
                )}

                <div className="pt-6 border-t border-[#E9E6E0]/90 flex items-center justify-between">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      className="px-5 py-2.5 bg-[#F6F5F2] border border-[#E9E6E0]/90 text-xs font-bold text-[#0E1724] rounded-xl flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowRight className={`w-3.5 h-3.5 ${isLtr ? 'rotate-180' : ''}`} />
                      <span>{tr('مرحله قبل', 'Previous Step', 'Étape précédente')}</span>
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
                        {tr(
                          `ادامه به مرحله ${step + 1}`,
                          `Continue to Step ${step + 1}`,
                          `Continuer vers l’étape ${step + 1}`
                        )}
                      </span>
                      <ArrowLeft className={`w-3.5 h-3.5 ${isLtr ? 'rotate-180' : ''}`} />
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
                <span>{tr('میز بازرگانی و ارتباط مستقیم', 'GPA Commercial Desk', 'Pôle commercial GPA')}</span>
              </div>
              <h3 className="font-heading-doran text-lg font-black text-white">
                {tr('مسیرهای ارتباط مستقیم', 'Direct Contact Channels', 'Canaux de contact direct')}
              </h3>
              <p className="text-xs text-white/75 leading-relaxed">
                {tr(
                  'کلیه درخواست‌های ثبت‌شده پس از دریافت کد پیگیری، توسط مدیر بازرگانی همان گروه کالایی بررسی می‌شوند.',
                  'All registered inquiries receive an immediate tracking code and are reviewed by the dedicated division director.',
                  'Chaque demande reçoit un code de suivi immédiat et est traitée par le directeur de division dédié.'
                )}
              </p>
              <div className="space-y-3.5 pt-3 border-t border-white/10 text-xs">
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#DDB47B]" />
                  <div>
                    <span className="text-white/60 block">
                      {tr('تلفن واحد بازرگانی:', 'Commercial Desk Phone:', 'Téléphone commercial :')}
                    </span>
                    <span className="font-medium text-white/80 inline-block">
                      {tr('متعاقباً اعلام خواهد شد', 'To be announced', 'À communiquer')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#DDB47B]" />
                  <div>
                    <span className="text-white/60 block">
                      {tr('پست الکترونیک:', 'Official Email:', 'E-mail officiel :')}
                    </span>
                    <span className="font-mono-index text-white">info@gpauniverse.com</span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[#DDB47B]" />
                  <div>
                    <span className="text-white/60 block">
                      {tr('دفتر مرکزی تجارتخانه گوهران پارس اروند:', 'Goharan Pars Arvand HQ:', 'Siège Goharan Pars Arvand :')}
                    </span>
                    <span className="text-white/80">
                      {tr(
                        'متعاقباً اعلام خواهد شد',
                        'To be announced',
                        'À communiquer'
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
  const naLabel = tr('اعلام نشده', 'N/A', 'Non précisé');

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
      label: tr('برند و رابطه', 'Brand & Relationship', 'Maison & Relation'),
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
      label: tr('مسیر عرضه و حداقل سفارش', 'Supply Channel & MOQ', 'Canal d’offre & MOQ'),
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
      <div className="bg-[#FFFFFF] w-full max-w-6xl h-[100dvh] sm:h-auto sm:max-h-[90vh] rounded-none sm:rounded-2xl border-0 sm:border sm:border-[#E9E6E0]/90 flex flex-col overflow-hidden shadow-2xl">
        {/* Pinned Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-5 border-b border-[#E9E6E0]/90 gpa-liquid-glass-ivory">
          <div className="min-w-0">
            <span className="text-[11px] sm:text-xs font-bold text-[#B88746] block mb-0.5 truncate">
              {tr(
                'جدول تطبیقی مشخصات فنی و شرایط عرضه',
                'Comparative Technical Specifications & Supply Terms',
                'Tableau comparatif technique & conditions d’offre'
              )}
            </span>
            <h2 className="font-heading-doran text-sm sm:text-lg font-black text-[#0E1724] truncate">
              {tr(
                `برگه مقایسه مشخصات فنی (${comparedProducts.length} از ۴ کالا)`,
                `Technical Comparison Sheet (${comparedProducts.length} of 4 Items)`,
                `Fiche comparative technique (${comparedProducts.length} sur 4)`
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
                {tr('فقط تفاوت‌ها', 'Differences Only', 'Différences uniquement')}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={tr('بستن برگه مقایسه', 'Close Comparison Sheet', 'Fermer le comparateur')}
              className="h-9 w-9 bg-[#F6F5F2] border border-[#E9E6E0]/90 hover:border-[#CFA368] flex items-center justify-center rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-4 h-4 text-[#0E1724]" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain gpa-scroll-light p-4 sm:p-6 lg:p-8 bg-[#FAF9F6] sm:bg-[#FFFFFF]">
          {comparedProducts.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#5A626E]">
              {tr('کالایی در برگه مقایسه قرار ندارد.', 'No items in the comparison sheet.', 'Aucune pièce dans le comparateur.')}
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
                              src={prod.media[0]?.url || STUDIO_IMAGES.realDemantoidFaceted}
                              alt={prod.name}
                              width={88}
                              height={88}
                              className={`w-full h-full object-cover ${getCatalogImageFocalClass(prod.media[0]?.url)}`}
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
                                {tr('حذف', 'Remove', 'Retirer')}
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
                            ? tr('✓ در فهرست استعلام', '✓ In Inquiry List', '✓ Dans la demande')
                            : tr('+ فهرست استعلام', '+ Add to Inquiry', '+ Ajouter à la demande')}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {visibleRows.length === 0 ? (
                  <div className="bg-[#FFFFFF] border border-[#E9E6E0]/90 rounded-xl p-6 text-center space-y-2.5">
                    <p className="text-xs text-[#5A626E]">
                      {tr(
                        'همه مشخصات فنی این کالاها یکسان است.',
                        'All specifications match across the compared items.',
                        'Toutes les spécifications des pièces comparées sont identiques.'
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => setDifferencesOnly(false)}
                      className="text-xs font-bold text-[#B88746] hover:underline cursor-pointer"
                    >
                      {tr('نمایش همه مشخصات', 'Show All Specifications', 'Afficher toutes les caractéristiques')}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {visibleRows.map((row) => (
                      <div
                        key={row.id}
                        className="bg-[#FFFFFF] border border-[#E9E6E0]/90 rounded-xl overflow-hidden"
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
                              {tr('متفاوت', 'Differs', 'Différent')}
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
                  <div className="p-10 text-center border border-[#E9E6E0]/90 rounded-xl space-y-2.5">
                    <p className="text-xs text-[#5A626E]">
                      {tr(
                        'همه مشخصات فنی این کالاها یکسان است.',
                        'All specifications match across the compared items.',
                        'Toutes les spécifications des pièces comparées sont identiques.'
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => setDifferencesOnly(false)}
                      className="text-xs font-bold text-[#B88746] hover:underline cursor-pointer"
                    >
                      {tr('نمایش همه مشخصات', 'Show All Specifications', 'Afficher toutes les caractéristiques')}
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-[#E9E6E0]/90">
                    <table className="w-full border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#08111C] text-white">
                          <th className="sticky start-0 z-10 bg-[#08111C] border-e border-white/10 p-4 text-start font-bold text-[#DDB47B] min-w-[180px]">
                            {tr('ویژگی / مشخصه', 'Specification / Attribute', 'Caractéristique / Critère')}
                          </th>
                          {comparedProducts.map((prod) => (
                            <th
                              key={prod.id}
                              className="border-e border-white/10 p-4 text-start min-w-[230px] align-top"
                            >
                              <div className="flex items-start gap-2.5 mb-3">
                                <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#121F30] border border-white/10 shrink-0">
                                  <ResilientImage
                                    src={prod.media[0]?.url || STUDIO_IMAGES.realDemantoidFaceted}
                                    alt={prod.name}
                                    width={88}
                                    height={88}
                                    className={`w-full h-full object-cover ${getCatalogImageFocalClass(prod.media[0]?.url)}`}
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
                                      {tr('حذف', 'Remove', 'Retirer')}
                                    </button>
                                  </div>
                                  <div
                                    onClick={() => {
                                      onClose();
                                      onNavigate({ page: 'product-detail', slug: prod.slug });
                                    }}
                                    className="font-heading-doran text-sm font-bold text-white hover:text-[#DDB47B] cursor-pointer leading-snug"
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
                                  ? tr('✓ در فهرست استعلام', '✓ In Inquiry List', '✓ Dans la demande')
                                  : tr('+ فهرست استعلام', '+ Add to Inquiry', '+ Ajouter à la demande')}
                              </button>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E9E6E0]/90">
                        {visibleRows.map((row) => (
                          <tr
                            key={row.id}
                            className={
                              comparedProducts.length > 1 && row.hasDifference
                                ? 'bg-[#FDFBF7]'
                                : 'bg-[#FFFFFF]'
                            }
                          >
                            <td className="sticky start-0 z-10 border-e border-[#E9E6E0]/90 p-3.5 font-bold bg-[#F6F5F2] text-[#0E1724]">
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
                                  className={`border-e border-[#E9E6E0]/90 p-3.5 ${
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
  const activeLang: SiteLanguage = language ?? getDocumentLang();
  const isLtr = activeLang !== 'fa';
  const t = (fa: string, en: string, fr: string) => tr(fa, en, fr, activeLang);

  const [activeTab, setActiveTab] = useState<
    'handover' | 'dashboard' | 'inquiries' | 'add_product' | 'supply_audit' | 'audit_logs' | 'wp_woo_acf'
  >('handover');
  const [activeRoleKey, setActiveRoleKey] = useState<string>('sys_admin');
  const [copiedWpSnippet, setCopiedWpSnippet] = useState<string | null>(null);

  const roleLabels: Record<string, string> = {
    sys_admin: t('مدیر ارشد سامانه', 'System Administrator', 'Administrateur Système'),
    catalog_mgr: t('مدیر کاتالوگ کالا', 'Catalog Manager', 'Responsable Catalogue'),
    commercial_mgr: t('مدیر بازرگانی و تأمین', 'Commercial & Vault Manager', 'Directeur Commercial & Coffre'),
    partner_mgr: t('مدیر برندها و شرکا', 'Partnerships Manager', 'Responsable Partenariats'),
    gem_editor: t('ویراستار فنی', 'Gemological Editor', 'Éditeur Gemmologique'),
    inquiry_spec: t('مسئول پیگیری استعلام', 'Inquiry Specialist', 'Spécialiste Demandes'),
  };
  const activeRole = roleLabels[activeRoleKey] || roleLabels.sys_admin;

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
  const [newProdForm, setNewProdForm] = useState(
    t('تراش فست (Faceted)', 'Faceted', 'Taillée (Facettes)')
  );
  const [newProdSupplier, setNewProdSupplier] = useState(suppliers[0]?.id || '');
  const [newProdChannel, setNewProdChannel] = useState<'direct' | 'partner'>('direct');
  const [newProdMoq, setNewProdMoq] = useState(isLtr ? '1' : '۱');
  const [publishWorkflowStage, setPublishWorkflowStage] = useState<
    'Draft' | 'Content Review' | 'Trade Verification' | 'Approved' | 'Published'
  >('Published');
  const [auditLogs, setAuditLogs] = useState<
    { id: string; actor: string; action: string; timestamp: string }[]
  >(() => [
    {
      id: 'log-1',
      actor: t('مدیر خزانه گوهرسنگ‌ها', 'Vault Director', 'Directeur du Coffre'),
      action: t(
        'تأیید و به‌روزرسانی شناسنامه دمانتوئید گارنت کرمان (GPA-GEM-101)',
        'Verified & updated dossier for Kerman Demantoid Garnet (GPA-GEM-101)',
        'Dossier vérifié et mis à jour pour Grenat Démantoïde de Kerman (GPA-GEM-101)'
      ),
      timestamp: t('۱۴۰۴/۰۸/۱۴ - ۱۶:۲۰', '2025-11-05 · 16:20', '05/11/2025 · 16:20'),
    },
    {
      id: 'log-2',
      actor: t('مدیر کاتالوگ تجارتخانه GPA', 'Catalog Manager', 'Responsable Catalogue'),
      action: t(
        'اتصال گزارش معتبر آزمایشگاه به فیروزه عجمی نیشابور',
        'Linked accredited lab report to Nishapur Ajami Turquoise',
        'Rapport de laboratoire accrédité associé à la Turquoise Ajami de Nishapur'
      ),
      timestamp: t('۱۴۰۴/۰۸/۱۳ - ۱۱:۰۵', '2025-11-04 · 11:05', '04/11/2025 · 11:05'),
    },
    {
      id: 'log-3',
      actor: t('مسئول پیگیری استعلام', 'Inquiry Specialist', 'Spécialiste Demandes'),
      action: t(
        'تغییر وضعیت پرونده استعلام GPA-INQ-1404-891 به «در جریان بررسی گوهرشناسی»',
        'Updated inquiry GPA-INQ-1404-891 status to "Under Gemological Review"',
        'Statut de la demande GPA-INQ-1404-891 passé à « En cours d’examen »'
      ),
      timestamp: t('۱۴۰۴/۰۸/۱۳ - ۱۰:۴۰', '2025-11-04 · 10:40', '04/11/2025 · 10:40'),
    },
  ]);
  const [createdNotice, setCreatedNotice] = useState<string | null>(null);

  const handleCreateProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return;
    const id = `prod-${Date.now()}`;
    const todayDate = t('۱۴۰۴/۰۸/۱۵', '2025-11-06', '06/11/2025');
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
        newProdShortDesc ||
        t(
          'اثر ثبت‌شده از طریق ویزارد ۵ مرحله‌ای پنل مدیریت کاتالوگ.',
          'Piece registered via the 5-step catalog management wizard.',
          'Pièce enregistrée via l’assistant de gestion du catalogue en 5 étapes.'
        ),
      description:
        newProdShortDesc ||
        t(
          'این اثر پس از طی مراحل بررسی اصالت و تأیید گوهرشناسی در کاتالوگ منتشر شده است.',
          'This piece has been published in the catalog following authenticity verification and gemological approval.',
          'Cette pièce a été publiée au catalogue après vérification d’authenticité et validation gemmologique.'
        ),
      keyFeatures: [
        t(
          'ثبت‌شده با مشخصات دقیق گوهرشناسی',
          'Registered with exact gemological specifications',
          'Enregistrée avec spécifications gemmologiques exactes'
        ),
        t(
          'دارای اصالت‌سنجی و تاریخ تأیید',
          'Includes authenticity verification & date stamp',
          'Inclut authentification et date de validation'
        ),
      ],
      applications: [
        t(
          'جواهرسازی فاخر و کلکسیون‌های خصوصی',
          'Haute joaillerie & private collections',
          'Haute joaillerie & collections privées'
        ),
      ],
      originInfo: t(
        'مطابق با شناسنامه گوهرشناسی و گواهی مبدأ',
        'Matches gemological dossier and certificate of origin',
        'Conforme au dossier gemmologique et certificat d’origine'
      ),
      packagingSummary: t(
        'جعبه مخمل کلکسیونی با پلمپ اصالت',
        'Collector velvet box with authenticity seal',
        'Coffret velours collectionneur avec sceau d’authenticité'
      ),
      status: publishWorkflowStage === 'Published' ? 'published' : 'draft',
      isFeatured: true,
      updatedAt: todayDate,
      media: [
        {
          id: `m-${Date.now()}`,
          url: STUDIO_IMAGES.gemEmeraldDemantoid,
          altText: newProdName,
          caption: t(
            'A. Object Portrait — پرتره اثر',
            'A. Object Portrait',
            'A. Portrait de la pièce'
          ),
          usageType: 'packshot',
        },
      ],
      attributes: {
        'attr-grade': newProdGrade,
        'attr-form': newProdForm,
        'attr-inspection': t(
          'گزارش رسمی GIA / IGI / GRS / HRD / AGSI',
          'Official GIA / IGI / GRS / HRD / AGSI Report',
          'Rapport officiel GIA / IGI / GRS / HRD / AGSI'
        ),
      },
      synonyms: [newProdName, newProdCode],
    };

    const offer: SupplyOfferItem = {
      id: `off-${Date.now()}`,
      productId: id,
      supplierId: newProdSupplier,
      supplyChannel: newProdChannel,
      supplyChannelLabel:
        newProdChannel === 'direct'
          ? t('تأمین مستقیم مجموعه', 'Direct Vault Supply', 'Fourniture Directe Coffre')
          : t('تأمین از شبکه همکاران', 'Partner Network Supply', 'Réseau Partenaires'),
      availabilityStatus: 'available',
      minimumQuantity: newProdMoq,
      quantityUnit: t('قیراط (ct)', 'Carats (ct)', 'Carats (ct)'),
      packaging: t(
        'جعبه مخمل کلکسیونی با پلمپ اصالت',
        'Collector velvet box with authenticity seal',
        'Coffret velours collectionneur avec sceau d’authenticité'
      ),
      deliveryRegions: t(
        'تهران، سراسر ایران و ارسال بین‌المللی بیمه‌شده',
        'Tehran, Nationwide & Insured Global Shipping',
        'Téhéran, National & Expédition Internationale Assurée'
      ),
      estimatedLeadTime: t('۲ تا ۴ روز کاری', '2 to 4 business days', '2 à 4 jours ouvrés'),
      publicNote: t(
        'تأییدشده در آزمایشگاه گوهرشناسی GPA',
        'Verified at GPA Gemological Laboratory',
        'Vérifié au Laboratoire Gemmologique GPA'
      ),
      lastVerifiedAt: todayDate,
      isPublic: true,
    };

    onAddNewProduct(prod, offer);
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        actor: activeRole,
        action: t(
          `ثبت محصول جدید «${newProdName}» (${newProdCode}) با وضعیت ${publishWorkflowStage}`,
          `Created piece "${newProdName}" (${newProdCode}) with status ${publishWorkflowStage}`,
          `Pièce créée « ${newProdName} » (${newProdCode}) — statut ${publishWorkflowStage}`
        ),
        timestamp: t('۱۴۰۴/۰۸/۱۵ - اکنون', '2025-11-06 · Now', '06/11/2025 · Maintenant'),
      },
      ...prev,
    ]);
    setCreatedNotice(
      t(
        `محصول «${newProdName}» با موفقیت ثبت شد.`,
        `Piece "${newProdName}" successfully added to catalog.`,
        `La pièce « ${newProdName} » a été ajoutée avec succès.`
      )
    );
    setNewProdName('');
    setWizardStep(1);
  };

  const workflowStages: ('Draft' | 'Content Review' | 'Trade Verification' | 'Approved' | 'Published')[] = [
    'Draft',
    'Content Review',
    'Trade Verification',
    'Approved',
    'Published',
  ];

  const getStageLabel = (stage: string) => {
    switch (stage) {
      case 'Draft':
        return t('Draft (پیش‌نویس)', 'Draft', 'Brouillon (Draft)');
      case 'Content Review':
        return t('Content Review (بررسی محتوا)', 'Content Review', 'Révision contenu');
      case 'Trade Verification':
        return t('Trade Verification (تأیید بازرگانی)', 'Trade Verification', 'Validation commerciale');
      case 'Approved':
        return t('Approved (تأیید نهایی)', 'Approved', 'Approuvé');
      default:
        return t('Published (انتشار در کاتالوگ)', 'Published', 'Publié');
    }
  };

  return (
    <div className="pb-16 bg-[#FAF9F6]">
      {/* Dark Navy Executive Portal Header */}
      <section className="relative bg-[#08111C] text-white overflow-hidden pt-10 pb-24 lg:pt-12 lg:pb-28">
        <div className="absolute inset-0 hero-diagonal-overlay" />
        <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#DDB47B] mb-1.5">
              <span className="w-0.5 h-3.5 bg-[#DDB47B]" />
              <span className={isLtr ? 'uppercase tracking-wider' : ''}>
                {t(
                  'مدیریت یکپارچه کاتالوگ و بازرگانی',
                  'UNIFIED CATALOG & COMMERCIAL MANAGEMENT',
                  'GESTION UNIFIÉE CATALOGUE & COMMERCE'
                )}
              </span>
            </div>
            <h1 className="font-heading-doran text-2xl lg:text-4xl font-black text-white">
              {t(
                'پنل مدیریت کاتالوگ، درخواست‌های تجاری و آماده‌سازی تحویل',
                'GPA Vault CMS, Commercial Workflow & Client Handover',
                'CMS Coffre GPA, Flux Commercial & Remise Client'
              )}
            </h1>
            <p className="text-xs text-white/75 mt-1.5">
              {t(
                'چهارچوب نظارت و انتشار: پیش‌نویس ← بررسی محتوا ← تأیید بازرگانی ← تصویب نهایی ← انتشار در کاتالوگ',
                'Publishing governance: Draft → Content Review → Gemological Verification → Approved → Published',
                'Gouvernance éditoriale : Brouillon → Révision → Validation Gemmologique → Approuvé → Publié'
              )}
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 border border-white/15 p-3 rounded-xl">
            <Shield className="w-4 h-4 text-[#DDB47B] shrink-0" />
            <span className="text-xs text-white/80">
              {t('سطح دسترسی فعال:', 'Active Role:', 'Rôle actif :')}
            </span>
            <select
              value={activeRoleKey}
              onChange={(e) => setActiveRoleKey(e.target.value)}
              className="bg-[#08111C] text-[#DDB47B] border border-white/20 rounded-lg px-2.5 py-1 text-xs font-bold"
            >
              <option value="sys_admin">{roleLabels.sys_admin}</option>
              <option value="catalog_mgr">{roleLabels.catalog_mgr}</option>
              <option value="commercial_mgr">{roleLabels.commercial_mgr}</option>
              <option value="partner_mgr">{roleLabels.partner_mgr}</option>
              <option value="gem_editor">{roleLabels.gem_editor}</option>
              <option value="inquiry_spec">{roleLabels.inquiry_spec}</option>
            </select>
          </div>
        </div>
      </section>

      {/* Floating Tab Bar */}
      <section className="relative z-20 -mt-14 max-w-[1400px] mx-auto px-4 sm:px-8">
        <div className="bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#E9E6E0]/90 p-4 flex flex-wrap gap-2">
          {[
            {
              id: 'handover',
              label: t(
                '۰۱. جمع‌بندی تحویل به مشتری',
                '01. Client Handover Checklist',
                '01. Liste de Remise Client'
              ),
            },
            {
              id: 'dashboard',
              label: t(
                '۰۲. داشبورد مدیریتی',
                '02. Executive Dashboard',
                '02. Tableau de Bord Exécutif'
              ),
            },
            {
              id: 'inquiries',
              label: t(
                `۰۳. درخواست‌های تجاری (${inquiries.length})`,
                `03. Commercial Inquiries (${inquiries.length})`,
                `03. Demandes Commerciales (${inquiries.length})`
              ),
            },
            {
              id: 'add_product',
              label: t(
                '۰۴. افزودن محصول (۵ مرحله)',
                '04. Add Piece (5 Steps)',
                '04. Ajouter une Pièce (5 Étapes)'
              ),
            },
            {
              id: 'supply_audit',
              label: t(
                `۰۵. مسیرهای عرضه و تاریخ تأیید (${supplyOffers.length})`,
                `05. Supply Channels (${supplyOffers.length})`,
                `05. Canaux d’Approvisionnement (${supplyOffers.length})`
              ),
            },
            {
              id: 'audit_logs',
              label: t(
                '۰۶. کارنامه ثبت تغییرات',
                '06. Activity Log',
                '06. Journal d’Activité'
              ),
            },
            {
              id: 'wp_woo_acf',
              label: t(
                '۰۷. قالب وردپرس، ووکامرس و فیلدهای ACF',
                '07. WordPress, WooCommerce & ACF',
                '07. WordPress, WooCommerce & ACF'
              ),
            },
          ].map((tabItem) => (
            <button
              key={tabItem.id}
              type="button"
              onClick={() =>
                setActiveTab(
                  tabItem.id as
                    | 'handover'
                    | 'dashboard'
                    | 'inquiries'
                    | 'add_product'
                    | 'supply_audit'
                    | 'audit_logs'
                    | 'wp_woo_acf'
                )
              }
              className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer tabular-nums ${
                activeTab === tabItem.id
                  ? 'bg-[#08111C] text-[#DDB47B] shadow-sm'
                  : 'bg-[#F6F5F2] text-[#0E1724] border border-[#E9E6E0]/90 hover:border-[#CFA368]/60'
              }`}
            >
              {tabItem.label}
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
            language={activeLang}
            onNavigate={onNavigate}
            onJumpToTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div
              className={`bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0]/90 overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x ${
                !isLtr ? 'sm:divide-x-reverse' : ''
              } divide-[#E9E6E0]/90`}
            >
              <div className="p-6">
                <span className="text-xs font-bold text-[#B88746] block mb-1">
                  {t('۰۱ · کاتالوگ فعال', '01 · ACTIVE CATALOG', '01 · CATALOGUE ACTIF')}
                </span>
                <div className="font-heading-doran tabular-nums text-3xl font-black text-[#0E1724] my-1">
                  {products.filter((p) => p.status === 'published').length}
                </div>
                <span className="text-xs text-[#5A626E]">
                  {t(
                    'محصولات منتشرشده در کاتالوگ',
                    'Published vault pieces',
                    'Pièces publiées au catalogue'
                  )}
                </span>
              </div>

              <div className="p-6 bg-[#08111C] text-white">
                <span className="text-xs font-bold text-[#DDB47B] block mb-1">
                  {t('۰۲ · پرونده‌های استعلام باز', '02 · OPEN INQUIRIES', '02 · DEMANDES OUVERTES')}
                </span>
                <div className="font-heading-doran tabular-nums text-3xl font-black text-white my-1">
                  {inquiries.filter((i) => i.status !== 'closed').length}
                </div>
                <span className="text-xs text-white/70">
                  {t(
                    'درخواست‌های جدید و در جریان',
                    'New & in-review cases',
                    'Dossiers nouveaux & en examen'
                  )}
                </span>
              </div>

              <div className="p-6">
                <span className="text-xs font-bold text-[#B88746] block mb-1">
                  {t('۰۳ · مسیرهای عرضه معتبر', '03 · VERIFIED SUPPLY', '03 · APPROVISIONNEMENT VÉRIFIÉ')}
                </span>
                <div className="font-heading-doran tabular-nums text-3xl font-black text-[#0E1724] my-1">
                  {supplyOffers.length}
                </div>
                <span className="text-xs text-[#5A626E]">
                  {t(
                    'مسیرهای عرضه دارای تاریخ تأیید',
                    'Channels with verification date',
                    'Canaux avec date de vérification'
                  )}
                </span>
              </div>

              <div className="p-6">
                <span className="text-xs font-bold text-[#B88746] block mb-1">
                  {t('۰۴ · شبکه برندها و تأمین', '04 · BRANDS & SUPPLIERS', '04 · MAISONS & FOURNISSEURS')}
                </span>
                <div className="font-heading-doran tabular-nums text-3xl font-black text-[#0E1724] my-1">
                  {brands.length} / {suppliers.length}
                </div>
                <span className="text-xs text-[#5A626E]">
                  {t(
                    'برندهای مستقل / تأمین‌کنندگان',
                    'Independent brands / Suppliers',
                    'Maisons indépendantes / Fournisseurs'
                  )}
                </span>
              </div>
            </div>

            <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0]/90 p-6">
              <h3 className="font-heading-doran text-base font-black text-[#0E1724] pb-3 mb-4 border-b border-[#E9E6E0]/90">
                {t(
                  'اطلاعات محرمانه تأمین‌کنندگان (غیرقابل نمایش در صفحات عمومی)',
                  'Confidential Supplier Records (Hidden from Public Pages)',
                  'Dossiers Confidentiels Fournisseurs (Masqués au Public)'
                )}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {suppliers.map((sup) => (
                  <div
                    key={sup.id}
                    className="p-4 rounded-xl bg-[#F6F5F2] border border-[#E9E6E0]/90 hover:border-[#CFA368]/60 transition-colors text-xs space-y-1.5"
                  >
                    <div className="font-heading-doran text-sm font-black text-[#0E1724]">
                      {sup.name}
                    </div>
                    <div className="text-[#5A626E]">
                      {t('وضعیت عمومی:', 'Public Status:', 'Statut public :')} {sup.publicContact}
                    </div>
                    <div className="text-[#B88746] font-bold pt-1">
                      {t('یادداشت قرارداد محرمانه:', 'Confidential Note:', 'Note confidentielle :')}{' '}
                      {sup.privateContactNote}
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
                className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0]/90 hover:border-[#CFA368]/60 transition-colors p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#E9E6E0]/90">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono-index text-xs font-bold text-[#B88746]" dir="ltr">
                      {inq.inquiryCode}
                    </span>
                    <span className="text-xs font-bold text-[#0E1724]">
                      {getInquiryMetaText(inq.inquiryType, activeLang).title}
                    </span>
                    <span className="text-xs text-[#5A626E] tabular-nums">· {inq.createdAt}</span>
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
                          action: t(
                            `تغییر وضعیت درخواست ${inq.inquiryCode} به «${getInquiryStatusLabel(nextSt, activeLang)}»`,
                            `Updated inquiry ${inq.inquiryCode} status to "${getInquiryStatusLabel(nextSt, activeLang)}"`,
                            `Statut de la demande ${inq.inquiryCode} passé à « ${getInquiryStatusLabel(nextSt, activeLang)} »`
                          ),
                          timestamp: t('۱۴۰۴/۰۸/۱۵ - اکنون', '2025-11-06 · Now', '06/11/2025 · Maintenant'),
                        },
                        ...prev,
                      ]);
                    }}
                    className="bg-[#08111C] text-[#DDB47B] rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer"
                  >
                    {(Object.keys(INQUIRY_STATUS_LABELS) as InquiryWorkflowStatus[]).map((st) => (
                      <option key={st} value={st}>
                        {getInquiryStatusLabel(st, activeLang)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="text-xs text-[#0E1724]">
                  <strong>{t('سازمان:', 'Organization:', 'Organisation :')}</strong>{' '}
                  {inq.companyName} · <strong>{t('تماس:', 'Contact:', 'Contact :')}</strong>{' '}
                  {inq.contactName} (<span dir="ltr">{inq.phone}</span>) ·{' '}
                  <strong>{t('موقعیت:', 'Location:', 'Localisation :')}</strong> {inq.province}
                </div>
                <p className="text-xs text-[#5A626E] bg-[#F6F5F2] p-3.5 rounded-xl border border-[#E9E6E0]/90 leading-relaxed">
                  {inq.message}
                </p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'add_product' && (
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0]/90 p-6 lg:p-10 space-y-6">
            <div className="pb-4 border-b border-[#E9E6E0]/90">
              <h2 className="font-heading-doran text-xl font-black text-[#0E1724] mb-3">
                {t(
                  'فرم ۵ مرحله‌ای افزودن محصول به کاتالوگ',
                  '5-Step Catalog Piece Creation Wizard',
                  'Assistant de Création de Pièce en 5 Étapes'
                )}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { s: 1, label: t('۱. اطلاعات پایه', '1. Basic Info', '1. Infos de Base') },
                  { s: 2, label: t('۲. مشخصات فنی', '2. Technical Specs', '2. Spécifications') },
                  { s: 3, label: t('۳. تصاویر و اسناد', '3. Media & Docs', '3. Médias & Docs') },
                  { s: 4, label: t('۴. مسیر عرضه', '4. Supply Channel', '4. Canal Offre') },
                  { s: 5, label: t('۵. انتشار و گردش کار', '5. Publish Workflow', '5. Publication') },
                ].map((st) => (
                  <button
                    key={st.s}
                    type="button"
                    onClick={() => setWizardStep(st.s as 1 | 2 | 3 | 4 | 5)}
                    className={`p-2.5 rounded-xl text-xs font-bold border text-start cursor-pointer transition-colors ${
                      wizardStep === st.s
                        ? 'bg-[#08111C] text-[#DDB47B] border-[#08111C]'
                        : 'bg-[#F6F5F2] text-[#0E1724] border-[#E9E6E0]/90 hover:border-[#CFA368]/60'
                    }`}
                  >
                    {st.label}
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
                      {t('نام کامل محصول *', 'Full Piece Title *', 'Nom complet de la pièce *')}
                    </label>
                    <input
                      type="text"
                      required
                      value={newProdName}
                      onChange={(e) => setNewProdName(e.target.value)}
                      placeholder={t(
                        'مثلاً: دمانتوئید گارنت کرمان تراش بیضی ۲.۵ قیراط',
                        'e.g. Kerman Demantoid Garnet Oval Cut 2.5 ct',
                        'ex. Grenat Démantoïde Kerman Taille Ovale 2,5 ct'
                      )}
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3.5 py-2.5 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#0E1724] mb-1">
                        {t('کد SKU', 'SKU Code', 'Code SKU')}
                      </label>
                      <input
                        type="text"
                        value={newProdCode}
                        onChange={(e) => setNewProdCode(e.target.value)}
                        dir="ltr"
                        className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3.5 py-2.5 text-xs font-mono-index text-start"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0E1724] mb-1">
                        {t('دسته اصلی', 'Primary Category', 'Catégorie principale')}
                      </label>
                      <select
                        value={newProdCategory}
                        onChange={(e) => setNewProdCategory(e.target.value)}
                        className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3.5 py-2.5 text-xs"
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
                      {t('برند مستقل', 'Independent Brand / Maison', 'Maison Indépendante')}
                    </label>
                    <select
                      value={newProdBrand}
                      onChange={(e) => setNewProdBrand(e.target.value)}
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3.5 py-2.5 text-xs"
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
                      {t('گرید / استاندارد مرجع', 'Grade / Reference Standard', 'Grade / Standard Référence')}
                    </label>
                    <input
                      type="text"
                      value={newProdGrade}
                      onChange={(e) => setNewProdGrade(e.target.value)}
                      dir="ltr"
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3.5 py-2.5 text-xs font-mono-index text-start"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0E1724] mb-1">
                      {t('فرم تحویل', 'Cut / Delivery Form', 'Taille / Forme de livraison')}
                    </label>
                    <input
                      type="text"
                      value={newProdForm}
                      onChange={(e) => setNewProdForm(e.target.value)}
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3.5 py-2.5 text-xs"
                    />
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="space-y-3 text-xs text-[#5A626E]">
                  <p>
                    {t(
                      'تصویر اصلی با زاویه Object Portrait و برچسب Alt استاندارد به این مدخل متصل می‌شود.',
                      'Primary Object Portrait imagery and standardized Alt metadata are automatically bound to this entry.',
                      'Le visuel principal Object Portrait et les métadonnées Alt standardisées sont automatiquement liés.'
                    )}
                  </p>
                  <textarea
                    rows={2}
                    value={newProdShortDesc}
                    onChange={(e) => setNewProdShortDesc(e.target.value)}
                    placeholder={t(
                      'معرفی کوتاه محصول برای نمایش در کارت و بالای صفحه...',
                      'Short summary displayed on catalog cards and top dossier banner...',
                      'Résumé court affiché sur les fiches catalogue et l’en-tête...'
                    )}
                    className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl p-3 text-xs text-[#0E1724]"
                  />
                </div>
              )}

              {wizardStep === 4 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0E1724] mb-1">
                      {t('تأمین‌کننده', 'Supplier', 'Fournisseur')}
                    </label>
                    <select
                      value={newProdSupplier}
                      onChange={(e) => setNewProdSupplier(e.target.value)}
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3 py-2.5 text-xs"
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
                      {t('کانال عرضه', 'Supply Channel', 'Canal de fourniture')}
                    </label>
                    <select
                      value={newProdChannel}
                      onChange={(e) => setNewProdChannel(e.target.value as 'direct' | 'partner')}
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3 py-2.5 text-xs"
                    >
                      <option value="direct">{t('عرضه مستقیم', 'Direct Supply', 'Direct Coffre')}</option>
                      <option value="partner">{t('شبکه همکار', 'Partner Network', 'Réseau Partenaire')}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0E1724] mb-1">
                      {t('حداقل مقدار', 'Minimum Quantity (MOQ)', 'Quantité minimum')}
                    </label>
                    <input
                      type="text"
                      value={newProdMoq}
                      onChange={(e) => setNewProdMoq(e.target.value)}
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3.5 py-2.5 text-xs"
                    />
                  </div>
                </div>
              )}

              {wizardStep === 5 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0E1724] mb-1">
                      {t('مرحله گردش کار انتشار', 'Publishing Workflow Stage', 'Étape de publication')}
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
                      className="w-full bg-[#F6F5F2] border border-[#E9E6E0]/90 rounded-xl px-3.5 py-2.5 text-xs font-mono-index"
                    >
                      {workflowStages.map((stage) => (
                        <option key={stage} value={stage}>
                          {getStageLabel(stage)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="btn-gold-gradient px-6 py-3 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    {t(
                      'ثبت نهایی مدخل در کاتالوگ کالا',
                      'Publish Entry to Vault Catalog',
                      'Enregistrer dans le Catalogue'
                    )}
                  </button>
                </div>
              )}

              <div className="pt-4 border-t border-[#E9E6E0]/90 flex justify-between">
                {wizardStep > 1 ? (
                  <button
                    type="button"
                    onClick={() => setWizardStep((s) => (s - 1) as 1 | 2 | 3 | 4 | 5)}
                    className="px-4 py-2 bg-[#F6F5F2] border border-[#E9E6E0]/90 hover:border-[#CFA368]/60 text-xs font-bold rounded-xl cursor-pointer transition-colors"
                  >
                    {t('مرحله قبل', '← Previous Step', '← Étape précédente')}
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
                    {t('مرحله بعد ←', 'Next Step →', 'Étape suivante →')}
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {activeTab === 'supply_audit' && (
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0]/90 divide-y divide-[#E9E6E0]/90 overflow-hidden">
            {supplyOffers.map((offer) => {
              const prod = products.find((p) => p.id === offer.productId);
              const sup = suppliers.find((s) => s.id === offer.supplierId);
              const todayDate = t('۱۴۰۴/۰۸/۱۵', '2025-11-06', '06/11/2025');
              return (
                <div
                  key={offer.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF9F6] transition-colors"
                >
                  <div>
                    <div className="font-heading-doran text-sm font-black text-[#0E1724]">
                      {prod?.name} · {offer.supplyChannelLabel}
                    </div>
                    <div className="text-xs text-[#5A626E] mt-0.5 tabular-nums">
                      {t('تأمین‌کننده:', 'Supplier:', 'Fournisseur :')} {sup?.name} ·{' '}
                      {t('آخرین بررسی:', 'Last Verified:', 'Dernière vérification :')}{' '}
                      {offer.lastVerifiedAt}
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
                          action: t(
                            `تأیید مجدد شرایط عرضه ${prod?.productCode} در تاریخ ${todayDate}`,
                            `Re-verified supply terms for ${prod?.productCode} on ${todayDate}`,
                            `Conditions ré-approuvées pour ${prod?.productCode} le ${todayDate}`
                          ),
                          timestamp: t('۱۴۰۴/۰۸/۱۵ - اکنون', '2025-11-06 · Now', '06/11/2025 · Maintenant'),
                        },
                        ...prev,
                      ]);
                    }}
                    className="px-4 py-2 bg-[#F6F5F2] hover:bg-[#08111C] hover:text-[#DDB47B] border border-[#E9E6E0]/90 text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0 tabular-nums"
                  >
                    {t(
                      `تأیید تاریخ امروز (${todayDate})`,
                      `Verify Today (${todayDate})`,
                      `Valider ce jour (${todayDate})`
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'audit_logs' && (
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0]/90 divide-y divide-[#E9E6E0]/90 overflow-hidden">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-4 flex items-center justify-between gap-4 text-xs hover:bg-[#FAF9F6] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <History className="w-4 h-4 text-[#B88746] shrink-0" />
                  <span className="font-mono-index font-bold text-[#0E1724]">[{log.actor}]</span>
                  <span className="text-[#0E1724]">{log.action}</span>
                </div>
                <span className="text-[#5A626E] shrink-0 tabular-nums">{log.timestamp}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'wp_woo_acf' && (
          <div className="space-y-6">
            {/* WordPress, WooCommerce & ACF Suite Summary */}
            <div className="bg-[#08111C] text-white rounded-2xl border border-[#DDB47B]/40 p-6 lg:p-8 shadow-xl">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-white/15">
                <div>
                  <span className="text-xs font-bold text-[#DDB47B] block mb-1 uppercase tracking-wider">
                    WORDPRESS + WOOCOMMERCE + ACF GEMOLOGY SUITE
                  </span>
                  <h2 className="font-heading-doran text-xl lg:text-2xl font-black text-white">
                    {t(
                      'پکیج رسمی قالب وردپرس، پل ووکامرس و فیلدهای گوهرشناسی ACF',
                      'Official WordPress Theme, WooCommerce Bridge & ACF Gemology Suite',
                      'Thème Officiel WordPress, Pont WooCommerce & Suite Gemmologique ACF'
                    )}
                  </h2>
                  <p className="text-xs text-white/75 mt-1.5 max-w-3xl leading-relaxed">
                    {t(
                      'تمامی فایل‌های PHP پوسته وردپرس در پوشه /wordpress-theme/ تولید شده‌اند و فرانت‌اند به‌صورت خودکار به اندپوینت‌های ووکامرس و فیلدهای اختصاصی گوهرشناسی ACF متصل است.',
                      'All PHP theme templates are bundled under /wordpress-theme/ and the storefront automatically syncs with WooCommerce REST/Store APIs and custom ACF gemology fields.',
                      'Tous les gabarits PHP sont regroupés sous /wordpress-theme/ et la vitrine se synchronise automatiquement avec les API WooCommerce et les champs gemmologiques ACF.'
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadAcfJson}
                    className="btn-gold-gradient px-5 py-3 rounded-xl text-xs font-bold shadow-md cursor-pointer"
                  >
                    {t(
                      'دانلود فایل JSON فیلدهای گوهرشناسی ACF',
                      'Download ACF Gemology Fields JSON',
                      'Télécharger JSON Champs ACF Gemmologie'
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 text-xs">
                <div className="bg-white/5 border border-white/15 rounded-xl p-4 space-y-2">
                  <div className="font-mono-index text-[#DDB47B] font-bold" dir="ltr">
                    1. /wordpress-theme/functions.php
                  </div>
                  <div className="font-heading-doran text-sm font-bold text-white">
                    {t(
                      'هسته PHP قالب وردپرس و REST API',
                      'WordPress PHP Core & REST API',
                      'Noyau PHP WordPress & API REST'
                    )}
                  </div>
                  <p className="text-white/70 leading-relaxed">
                    {t(
                      'ثبت خودکار پست‌تایپ‌های tsi_product و gpa_inquiry، تزریق window.__WP_INITIAL_DATA__ و بارگذاری باندل Vite.',
                      'Registers custom post types tsi_product & gpa_inquiry, hydrates window.__WP_INITIAL_DATA__, and enqueues the Vite bundle.',
                      'Enregistre les types tsi_product & gpa_inquiry, injecte window.__WP_INITIAL_DATA__ et charge le bundle Vite.'
                    )}
                  </p>
                </div>

                <div className="bg-white/5 border border-white/15 rounded-xl p-4 space-y-2">
                  <div className="font-mono-index text-[#DDB47B] font-bold" dir="ltr">
                    2. ACF Gemology Field Group
                  </div>
                  <div className="font-heading-doran text-sm font-bold text-white">
                    {t(
                      '۱۰ فیلد تخصصی گوهرشناسی و بازرگانی',
                      '10 Specialized Gemology & Trade Fields',
                      '10 Champs Spécialisés Gemmologie & Négoce'
                    )}
                  </div>
                  <p className="text-white/70 leading-relaxed">
                    {t(
                      'وزن قیراط، نوع تراش، درجه پاکی (VVS1/Loupe-Clean)، طیف رنگ، منشأ معدن، وضعیت بهسازی، مرجع گواهی (GIA/IGI/IR-LAB) و شماره گزارش.',
                      'Carat weight, cut style, clarity grade (VVS1/Loupe-Clean), color spectrum, mine origin, treatment disclosure, lab authority & certificate ID.',
                      'Poids en carats, style de taille, pureté (VVS1/Loupe-Clean), spectre couleur, mine d’origine, traitement, laboratoire & n° certificat.'
                    )}
                  </p>
                </div>

                <div className="bg-white/5 border border-white/15 rounded-xl p-4 space-y-2">
                  <div className="font-mono-index text-[#DDB47B] font-bold" dir="ltr">
                    3. WooCommerce REST & Store Bridge
                  </div>
                  <div className="font-heading-doran text-sm font-bold text-white">
                    {t(
                      'همگام‌سازی خودکار با محصولات ووکامرس',
                      'Automated WooCommerce Store Sync',
                      'Synchronisation Boutique WooCommerce'
                    )}
                  </div>
                  <p className="text-white/70 leading-relaxed">
                    {t(
                      'خواندن مستقیم wc_get_products() و /wp-json/wc/store/v1/products به همراه قیمت، موجودی انبار، کد SKU و سبد خرید.',
                      'Reads wc_get_products() and /wp-json/wc/store/v1/products with live pricing, stock levels, SKU codes, and cart state.',
                      'Lit wc_get_products() et /wp-json/wc/store/v1/products avec tarifs, stocks, codes SKU et panier en direct.'
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Registered ACF Fields Table */}
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0]/90 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-[#E9E6E0]/90">
                <div>
                  <h3 className="font-heading-doran text-base font-black text-[#0E1724]">
                    {t(
                      'جدول کلیدهای فیلدهای اختصاصی گوهرشناسی در ACF (فعال روی پست‌تایپ ووکامرس `product` و `tsi_product`)',
                      'Registered ACF Gemology Field Keys (Bound to WooCommerce `product` & `tsi_product`)',
                      'Clés des Champs Gemmologiques ACF Enregistrées (`product` & `tsi_product`)'
                    )}
                  </h3>
                  <p className="text-xs text-[#5A626E] mt-1">
                    {t(
                      'این فیلدها در فایل functions.php به‌صورت خودکار ثبت شده‌اند و فایل JSON آن نیز برای درون‌ریزی در پیشخوان وردپرس آماده است.',
                      'These fields are auto-registered in functions.php, and the export JSON is ready for one-click import inside WordPress Admin.',
                      'Ces champs sont enregistrés automatiquement dans functions.php et le JSON est prêt à importer dans WordPress.'
                    )}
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
                    ? t('کد JSON در کلیپ‌بورد کپی شد ✓', 'JSON Copied to Clipboard ✓', 'JSON copié ✓')
                    : t('کپی کد JSON فیلدهای ACF', 'Copy ACF Fields JSON', 'Copier JSON ACF')}
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-start border-collapse">
                  <thead>
                    <tr className="bg-[#F6F5F2] text-[#0E1724] border-b border-[#E9E6E0]/90">
                      <th className="p-3 font-bold text-start">
                        {t('عنوان فیلد در پیشخوان وردپرس', 'WordPress Admin Field Label', 'Libellé Champ WordPress')}
                      </th>
                      <th className="p-3 font-bold font-mono-index text-start" dir="ltr">
                        ACF Field Name
                      </th>
                      <th className="p-3 font-bold text-start">
                        {t('نوع فیلد', 'Field Type', 'Type')}
                      </th>
                      <th className="p-3 font-bold text-start">
                        {t('نگاشت در فرانت‌اند GPA', 'GPA Storefront Binding', 'Liaison Vitrine GPA')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9E6E0]/90">
                    {ACF_GEMOLOGY_FIELD_GROUP_JSON[0].fields.map((f) => (
                      <tr key={f.key} className="hover:bg-[#F6F5F2]/60">
                        <td className="p-3 font-bold text-[#0E1724]">{f.label}</td>
                        <td className="p-3 font-mono-index text-[#B88746] text-start font-bold" dir="ltr">
                          {f.name}
                        </td>
                        <td className="p-3 font-mono-index text-[#5A626E]">{f.type}</td>
                        <td className="p-3 text-[#0E1724]">
                          {t(
                            'متصل به شناسنامه محصول، فیلتر کاتالوگ و جدول مشخصات فنی',
                            'Synced with product dossier, catalog filters & technical specification matrix',
                            'Synchronisé avec fiche pièce, filtres catalogue & matrice technique'
                          )}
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
