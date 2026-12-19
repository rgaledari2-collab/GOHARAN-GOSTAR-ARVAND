import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CORE_CAPABILITIES,
  PARTNERSHIP_MODELS,
  CapabilityItem,
  PartnershipModel,
} from '../data/tradingData';
import { ResilientImage } from './ResilientImage';
import {
  ArrowUpLeft,
  CheckCircle2,
  FileText,
  Landmark,
  ShieldCheck,
  ChevronLeft,
} from 'lucide-react';

interface VaultAndCapabilitiesWindowProps {
  onSelectCapabilityForRfq: (capability: CapabilityItem) => void;
  onSelectModelForRfq: (model: PartnershipModel) => void;
}

export const VaultAndCapabilitiesWindow: React.FC<VaultAndCapabilitiesWindowProps> = ({
  onSelectCapabilityForRfq,
  onSelectModelForRfq,
}) => {
  const [expandedCapId, setExpandedCapId] = useState<string>(CORE_CAPABILITIES[0].id);
  const [activeModelId, setActiveModelId] = useState<string>(PARTNERSHIP_MODELS[0].id);

  const activeModel =
    PARTNERSHIP_MODELS.find((m) => m.id === activeModelId) || PARTNERSHIP_MODELS[0];

  return (
    <div className="h-full flex flex-col justify-between gap-5">
      {/* Top Half: Interactive Photographic Accordion of 4 Core Capabilities */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <span className="text-[11px] font-mono-tabular font-bold text-[#9A7209] block">
              ARCHITECTURAL ACCORDION · روی تیتر هر دپارتمان کلیک کنید تا باز شود
            </span>
            <h2 className="font-heading-doran text-lg sm:text-xl font-extrabold text-[#0B111E]">
              چهار دپارتمان تخصصی زنجیره تامین و لجستیک هلدینگ مَلا
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            کلیک روی هر ستون = مشاهده اسناد و پروتکل اجرایی
          </span>
        </div>

        {/* Horizontal Interactive Accordion Blades */}
        <div className="flex flex-col lg:flex-row gap-3 min-h-[260px]">
          {CORE_CAPABILITIES.map((item) => {
            const isExpanded = item.id === expandedCapId;
            return (
              <motion.div
                key={item.id}
                layout
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => setExpandedCapId(item.id)}
                className={`relative rounded-2xl overflow-hidden border cursor-pointer flex flex-col justify-between transition-colors ${
                  isExpanded
                    ? 'lg:flex-[3.2] bg-[#0B111E] border-[#C59B27] p-5 sm:p-6 text-white shadow-md'
                    : 'lg:flex-[1] bg-[#0F172A] border-slate-300/80 hover:border-[#C59B27] p-4 text-white'
                }`}
              >
                {/* Background Image + Scrim */}
                <div className="absolute inset-0 z-0">
                  <ResilientImage
                    src={item.image}
                    alt={item.title}
                    className={`w-full h-full object-cover transition-opacity duration-300 ${
                      isExpanded ? 'opacity-40' : 'opacity-25'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080B11] via-[#080B11]/85 to-[#080B11]/40" />
                </div>

                {/* Top Index Bar */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="text-xs font-mono-tabular font-bold text-[#D4AF37]">
                    {item.index} · {item.latinSubtitle}
                  </span>
                  {!isExpanded && (
                    <span className="text-[11px] text-slate-300 flex items-center gap-0.5">
                      <span>باز کردن</span>
                      <ChevronLeft className="w-3.5 h-3.5 text-[#D4AF37]" />
                    </span>
                  )}
                </div>

                {/* Content Area */}
                <div className="relative z-10 mt-auto pt-4">
                  <h3
                    className={`font-heading-doran font-extrabold text-white leading-snug ${
                      isExpanded ? 'text-lg sm:text-xl mb-2' : 'text-sm'
                    }`}
                  >
                    {item.title}
                  </h3>

                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-3"
                    >
                      <p className="text-xs text-slate-200 leading-relaxed max-w-2xl">
                        {item.summary}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {item.deliverables.slice(0, 4).map((deliv, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-1.5 text-[11px] text-slate-200"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                            <span>{deliv}</span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-1.5 text-[11px] font-mono-tabular text-[#D4AF37]">
                          <FileText className="w-3.5 h-3.5 shrink-0" />
                          <span>اسناد: {item.requiredDocs.join(' · ')}</span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectCapabilityForRfq(item);
                          }}
                          className="px-4 py-2 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B111E] font-extrabold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <span>استعلام این سرویس</span>
                          <ArrowUpLeft className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Bottom Half: Interactive 4 Executive B2B Partnership & Trade Finance Models */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 flex-1 flex flex-col justify-between shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <span className="text-[11px] font-mono-tabular font-bold text-[#9A7209] block">
              FOUR EXECUTIVE B2B PARTNERSHIP MODELS · مهندسی قرارداد و تامین مالی
            </span>
            <h3 className="font-heading-doran text-base sm:text-lg font-extrabold text-[#0B111E]">
              مدل همکاری و تامین مالی زنجیره تامین خود را انتخاب کنید
            </h3>
          </div>

          {/* 4 Model Title Triggers */}
          <div
            className="flex items-center gap-1.5 p-1 bg-[#F1F5F9] border border-slate-200 rounded-xl overflow-x-auto"
            role="tablist"
            aria-label="مدل‌های قراردادی"
          >
            {PARTNERSHIP_MODELS.map((model, idx) => {
              const isSelected = model.id === activeModelId;
              const shortTitles = [
                '۰۱. پیمانکاری DDP ریالی/ارزی',
                '۰۲. تهاتر صادرات و واردات',
                '۰۳. خرید اعتباری یوزانس ۱۸۰ روزه',
                '۰۴. دفتر خرید اختصاصی شانگهای/دبی',
              ];
              return (
                <button
                  key={model.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveModelId(model.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B111E] text-[#D4AF37] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B111E]'
                  }`}
                >
                  {shortTitles[idx] || model.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Partnership Model Dynamic Blueprint */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeModel.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 items-center"
          >
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono-tabular font-bold text-[#9A7209]">
                <span>{activeModel.code}</span>
                <span>·</span>
                <span className="font-sans text-slate-600">{activeModel.subtitle}</span>
              </div>
              <h4 className="font-heading-doran text-lg font-extrabold text-[#0B111E]">
                {activeModel.title}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {activeModel.idealFor}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B111E] mb-1">
                    <Landmark className="w-3.5 h-3.5 text-[#9A7209]" />
                    <span>ساختار تسویه مالی:</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {activeModel.financialStructure}
                  </p>
                </div>

                <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B111E] mb-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#9A7209]" />
                    <span>تضامین و وثایق:</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {activeModel.collateralType}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#0B111E] text-white rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[11px] font-bold text-[#D4AF37] block mb-2">
                  مزیت رقابتی و گام‌های اجرایی قرارداد:
                </span>
                <p className="text-xs text-slate-200 leading-relaxed mb-3 pb-3 border-b border-white/10">
                  {activeModel.keyAdvantage}
                </p>
                <div className="space-y-1.5">
                  {activeModel.steps.map((st, i) => (
                    <div key={i} className="text-[11px] text-slate-300 flex items-start gap-2">
                      <span className="font-mono-tabular text-[#D4AF37] font-bold">
                        0{i + 1}.
                      </span>
                      <span>{st}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectModelForRfq(activeModel)}
                className="w-full py-3 px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B111E] font-extrabold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>درخواست پیش‌نویس قرارداد {activeModel.code.split('·')[1]}</span>
                <ArrowUpLeft className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
