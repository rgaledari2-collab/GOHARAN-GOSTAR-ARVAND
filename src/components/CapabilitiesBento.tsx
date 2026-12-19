import React, { useState } from 'react';
import { CORE_CAPABILITIES, CapabilityItem } from '../data/tradingData';
import { ResilientImage } from './ResilientImage';
import { ArrowUpLeft, X, CheckCircle2, FileText } from 'lucide-react';

interface CapabilitiesBentoProps {
  onSelectCapabilityForRfq: (capabilityTitle: string) => void;
}

export const CapabilitiesBento: React.FC<CapabilitiesBentoProps> = ({
  onSelectCapabilityForRfq,
}) => {
  const [activeModalItem, setActiveModalItem] = useState<CapabilityItem | null>(null);

  return (
    <section
      id="capabilities"
      className="py-20 lg:py-28 border-b border-slate-200/80 bg-white"
    >
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs font-bold text-[#9A7209] tracking-wide mb-3">
              معماری زنجیره ارزش · یکپارچگی تامین، بانکداری فرامرزی و گمرک
            </p>
            <h2 className="font-heading-doran text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B111E] leading-tight max-w-2xl">
              چهار ستون عملیاتی هلدینگ بازرگانی بین‌المللی مَلا
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md leading-relaxed">
            برخلاف شرکت‌های واسطه سنتی، مَلا کنترل فیزیکی و حقوقی کل زنجیره را از لحظه بازرسی متالورژی در کارخانه مبدا تا ترخیص اختصاصی در گمرکات ایران در اختیار دارد.
          </p>
        </div>

        {/* Asymmetric 3-Column Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {CORE_CAPABILITIES.map((item) => (
            <article
              key={item.id}
              className={`${item.colSpan} group relative rounded-2xl overflow-hidden border border-slate-300/80 bg-[#0B111E] flex flex-col justify-between min-h-[420px] transition-all hover:border-[#C59B27] shadow-xs`}
            >
              {/* Background Image with Measured Contrast Scrim */}
              <div className="absolute inset-0 z-0">
                <ResilientImage
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover opacity-55 group-hover:scale-[1.02] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080B11] via-[#080B11]/80 to-[#080B11]/35" />
              </div>

              {/* Card Top Editorial Header */}
              <div className="relative z-10 p-6 sm:p-8 flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-mono-tabular font-semibold text-[#D4AF37] block mb-1">
                    {item.index}. {item.latinSubtitle}
                  </span>
                  <p className="text-xs text-slate-200">
                    کریدورهای فعال: {item.corridorHighlight}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModalItem(item)}
                  className="px-3.5 py-1.5 rounded-lg bg-white/95 text-[#0B111E] text-xs font-bold hover:bg-[#D4AF37] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                >
                  پروتکل اجرایی و اسناد
                </button>
              </div>

              {/* Card Bottom Content */}
              <div className="relative z-10 p-6 sm:p-8 pt-0 mt-auto">
                <h3 className="font-heading-doran text-xl sm:text-2xl font-bold text-white mb-3 leading-snug">
                  {item.index}. {item.title}
                </h3>
                <p className="text-sm text-slate-200 leading-relaxed mb-5 max-w-2xl">
                  {item.summary}
                </p>

                {/* Unboxed inline metadata */}
                <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-slate-300">
                    {item.metricsLine}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveModalItem(item)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF37] hover:text-[#FDE68A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>بررسی جزئیات فنی</span>
                    <ArrowUpLeft className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Capability Specification Modal (Luxury Light Surface) */}
      {activeModalItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B111E]/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-capability-title"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200">
              <div>
                <span className="text-xs font-mono-tabular font-bold text-[#9A7209] block mb-1">
                  {activeModalItem.index} · {activeModalItem.latinSubtitle}
                </span>
                <h3 id="modal-capability-title" className="font-heading-doran text-xl font-extrabold text-[#0B111E]">
                  {activeModalItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalItem(null)}
                aria-label="بستن پنجره"
                className="p-2 rounded-lg text-slate-500 hover:text-[#0B111E] hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-6 space-y-6">
              <p className="text-sm text-slate-700 leading-relaxed">
                {activeModalItem.summary}
              </p>

              <div>
                <h4 className="font-heading-doran text-xs font-bold text-[#9A7209] mb-3">
                  تعهدات و خروجی‌های اجرایی دپارتمان:
                </h4>
                <ul className="space-y-2.5">
                  {activeModalItem.deliverables.map((deliv, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs text-slate-800 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-[#9A7209] shrink-0 mt-0.5" />
                      <span>{deliv}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0B111E] mb-2">
                  <FileText className="w-4 h-4 text-[#9A7209]" />
                  <span>اسناد بازرگانی و استانداردهای کنترلی این سرویس:</span>
                </div>
                <p className="text-xs font-mono-tabular text-slate-700">
                  {activeModalItem.requiredDocs.join('  ·  ')}
                </p>
              </div>
            </div>

            <div className="pt-5 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveModalItem(null)}
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:text-[#0B111E] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                بستن
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = activeModalItem.title;
                  setActiveModalItem(null);
                  onSelectCapabilityForRfq(title);
                }}
                className="px-5 py-2.5 rounded-lg bg-[#0B111E] hover:bg-[#1E293B] text-[#D4AF37] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                ثبت درخواست مشاوره و استعلام در این حوزه
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
