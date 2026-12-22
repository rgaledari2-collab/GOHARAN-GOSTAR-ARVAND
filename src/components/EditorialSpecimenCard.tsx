import React, { useEffect, useRef, useCallback, useMemo } from 'react';
import {
  CategoryItem,
  BrandItem,
  SupplyOfferItem,
  ProductItem,
} from '../data/tradeHouseData';
import { getCatalogImageFocalClass } from '../config/siteConfig';
import { TradeHouseRoute } from './TradeHouseHeader';
import { ResilientImage } from './ResilientImage';
import { tr, isDocumentLtr } from '../utils/i18nCatalog';
import { ArrowLeft } from 'lucide-react';

export interface EditorialSpecimenCardProps {
  product: ProductItem;
  indexNumber: string;
  featuredLarge?: boolean;
  depth3DEnabled?: boolean;
  categories: CategoryItem[];
  brands: BrandItem[];
  supplyOffers: SupplyOfferItem[];
  isInInquiryList: boolean;
  onNavigate: (route: TradeHouseRoute) => void;
  onToggleInquiryItem: (product: ProductItem) => void;
}

export const EditorialSpecimenCard: React.FC<EditorialSpecimenCardProps> = React.memo(
  ({
    product,
    indexNumber,
    featuredLarge = false,
    depth3DEnabled = false,
    categories,
    brands,
    supplyOffers,
    isInInquiryList,
    onNavigate,
    onToggleInquiryItem,
  }) => {
    const category = useMemo(
      () => categories.find((c) => c.id === product.primaryCategoryId),
      [categories, product.primaryCategoryId]
    );
    const brand = useMemo(
      () => brands.find((b) => b.id === product.brandId),
      [brands, product.brandId]
    );
    const primaryOffer = useMemo(
      () => supplyOffers.find((o) => o.productId === product.id && o.isPublic),
      [supplyOffers, product.id]
    );
    const specEntries = useMemo(
      () => Object.entries(product.attributes).slice(0, 2),
      [product.attributes]
    );

    const cardRef = useRef<HTMLElement>(null);
    const rafRef = useRef<number | null>(null);

    const resetVaultTilt = useCallback(() => {
      const el = cardRef.current;
      if (!el) return;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      el.dataset.vaultHover = 'false';
      el.style.setProperty('--vault-rx', '0deg');
      el.style.setProperty('--vault-ry', '0deg');
      el.style.setProperty('--vault-rz', '0deg');
      el.style.setProperty('--vault-skew-x', '0deg');
      el.style.setProperty('--vault-skew-y', '0deg');
      el.style.setProperty('--vault-lift', '0px');
      el.style.setProperty('--vault-tz', '0px');
      el.style.setProperty('--vault-shadow-x', '0px');
    }, []);

    useEffect(() => {
      if (!depth3DEnabled) {
        resetVaultTilt();
      }
      return () => {
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
        }
      };
    }, [depth3DEnabled, resetVaultTilt]);

    const handlePointerMove = useCallback(
      (e: React.PointerEvent<HTMLElement>) => {
        if (!depth3DEnabled || e.pointerType === 'touch') return;
        const el = cardRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const normX = (e.clientX - rect.left) / rect.width - 0.5;
        const normY = (e.clientY - rect.top) / rect.height - 0.5;
        const glareX = ((e.clientX - rect.left) / rect.width) * 100;
        const glareY = ((e.clientY - rect.top) / rect.height) * 100;

        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
        }
        rafRef.current = window.requestAnimationFrame(() => {
          const rotateX = (-normY * 9.5).toFixed(2);
          const rotateY = (normX * 10.5).toFixed(2);
          const rotateZ = (normX * 1.35 - normY * 0.45).toFixed(2);
          const skewX = (normX * 0.85).toFixed(2);
          const skewY = (-normY * 0.65).toFixed(2);
          const shadowX = (-normX * 20).toFixed(1);

          el.dataset.vaultHover = 'true';
          el.style.setProperty('--vault-rx', `${rotateX}deg`);
          el.style.setProperty('--vault-ry', `${rotateY}deg`);
          el.style.setProperty('--vault-rz', `${rotateZ}deg`);
          el.style.setProperty('--vault-skew-x', `${skewX}deg`);
          el.style.setProperty('--vault-skew-y', `${skewY}deg`);
          el.style.setProperty('--vault-lift', '-6px');
          el.style.setProperty('--vault-tz', '14px');
          el.style.setProperty('--vault-shadow-x', `${shadowX}px`);
          el.style.setProperty('--vault-glare-x', `${glareX.toFixed(1)}%`);
          el.style.setProperty('--vault-glare-y', `${glareY.toFixed(1)}%`);
          rafRef.current = null;
        });
      },
      [depth3DEnabled]
    );

    return (
      <div className={depth3DEnabled ? 'specimen-vault-perspective h-full' : 'h-full'}>
        <article
          ref={cardRef}
          onPointerMove={depth3DEnabled ? handlePointerMove : undefined}
          onPointerLeave={depth3DEnabled ? resetVaultTilt : undefined}
          className={`${
            depth3DEnabled ? 'specimen-vault-3d-card' : ''
          } bg-[#FFFFFF] rounded-2xl border border-[#E9E6E0]/90 hover:border-[#CFA368]/60 group flex flex-col justify-between h-full transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_rgba(14,23,36,0.16)] ${
            featuredLarge ? 'p-6 lg:p-8' : 'p-4 sm:p-5'
          }`}
        >
          <div>
            <div className="flex items-baseline justify-between gap-4 mb-4">
              <div className="flex items-baseline gap-2.5">
                <span className="font-heading-doran text-lg lg:text-xl font-bold text-[#B08246] tabular-nums">
                  {indexNumber}
                </span>
                <span className="text-xs text-[#C89D62]/60">·</span>
                <span className="text-xs font-semibold text-[#5A626E]">
                  {category?.name ||
                    tr('مدخل کاتالوگ کالا', 'Catalog Entry', 'Entrée du catalogue')}
                </span>
              </div>

              <span className="text-[11px] font-mono-index text-[#9A8B74] dir-ltr inline-block">
                {product.productCode}
              </span>
            </div>

            <div
              onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onNavigate({ page: 'product-detail', slug: product.slug });
                }
              }}
              className={`bg-[#F5F2EB] rounded-xl overflow-hidden cursor-pointer mb-5 ${
                featuredLarge ? 'aspect-[16/10]' : 'aspect-[4/3]'
              }`}
            >
              <ResilientImage
                src={product.media[0]?.url || ''}
                alt={product.media[0]?.altText || product.name}
                width={640}
                height={480}
                className={`w-full h-full object-cover ${getCatalogImageFocalClass(product.media[0]?.url)} group-hover:scale-[1.04] transition-transform duration-700 ease-out`}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#7C8594] mb-2">
              {brand && (
                <>
                  <span className="font-semibold text-[#0E1724]">{brand.name}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {isDocumentLtr()
                      ? brand.ownershipType === 'own'
                        ? tr('برند رسمی مجموعه', 'Official GPA Brand', 'Maison Officielle GPA')
                        : tr('شریک تاییدشده', 'Verified Partner Brand', 'Partenaire Agréé')
                      : brand.relationshipLabel}
                  </span>
                </>
              )}
              {primaryOffer && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#B08246] font-medium">
                    {primaryOffer.supplyChannelLabel}
                  </span>
                </>
              )}
            </div>

            <h3
              onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
              className={`font-heading-doran font-bold text-[#0E1724] group-hover:text-[#B08246] transition-colors cursor-pointer leading-snug mb-2.5 ${
                featuredLarge ? 'text-lg sm:text-xl lg:text-2xl' : 'text-base sm:text-lg'
              }`}
            >
              {product.name}
            </h3>

            <span
              aria-hidden="true"
              className="block h-[1.5px] w-7 bg-[#C89D62]/70 group-hover:w-12 transition-all duration-300 mb-3.5"
            />

            <p className="text-xs sm:text-sm text-[#5A626E] leading-relaxed mb-5">
              {product.shortDescription}
            </p>

            <div className="space-y-2 mb-5 text-xs">
              {specEntries.map(([key, val]) => (
                <div key={key} className="flex items-center justify-between gap-4">
                  <span className="text-[#7C8594]">
                    {key === 'attr-grade'
                      ? tr('استاندارد و گرید مرجع', 'Reference Standard / Grade', 'Norme & Grade de Référence')
                      : tr('فرم تحویل و مقطع', 'Physical Form & Cut', 'Forme & Taille')}
                  </span>
                  <span className="font-mono-index font-semibold text-[#0E1724] dir-ltr">{val}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F2EFE8]">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
              className="min-h-[40px] text-xs sm:text-sm font-bold text-[#0E1724] hover:text-[#B08246] flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>
                {tr('بررسی شناسنامه فنی', 'Inspect Full Dossier', 'Consulter le dossier')}
              </span>
              <ArrowLeft
                className={`w-4 h-4 text-[#B08246] transition-transform ${
                  isDocumentLtr() ? 'rotate-180 group-hover:translate-x-1' : 'group-hover:-translate-x-1'
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => onToggleInquiryItem(product)}
              className={`min-h-[40px] px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                isInInquiryList ? 'bg-[#08111C] text-[#DDB47B]' : 'btn-gold-gradient'
              }`}
            >
              {isInInquiryList
                ? tr('در فهرست استعلام', 'In Inquiry List', 'Dans la demande')
                : tr('+ افزودن به استعلام', '+ Add to Inquiry', '+ Demander un devis')}
            </button>
          </div>
        </article>
      </div>
    );
  }
);
