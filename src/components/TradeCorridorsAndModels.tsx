import React, { useState } from 'react';
import {
  GLOBAL_TRADE_CORRIDORS,
  PARTNERSHIP_MODELS,
  TradeCorridor,
  PartnershipModel,
} from '../data/tradingData';
import { ArrowUpLeft, Compass, Briefcase, CheckCircle2, Landmark, ShieldCheck } from 'lucide-react';

interface TradeCorridorsAndModelsProps {
  onSelectCorridorForRfq: (corridor: TradeCorridor) => void;
  onSelectModelForRfq: (model: PartnershipModel) => void;
}

export const TradeCorridorsAndModels: React.FC<TradeCorridorsAndModelsProps> = ({
  onSelectCorridorForRfq,
  onSelectModelForRfq,
}) => {
  const [activeCorridorId, setActiveCorridorId] = useState<string>(GLOBAL_TRADE_CORRIDORS[0].id);
  const [activeModelId, setActiveModelId] = useState<string>(PARTNERSHIP_MODELS[0].id);

  const activeCorridor =
    GLOBAL_TRADE_CORRIDORS.find((c) => c.id === activeCorridorId) || GLOBAL_TRADE_CORRIDORS[0];

  const activeModel =
    PARTNERSHIP_MODELS.find((m) => m.id === activeModelId) || PARTNERSHIP_MODELS[0];

  return (
    <>
      {/* Section A: Interactive Global Trade Corridors */}
      <section
        id="trade-corridors"
        className="py-20 lg:py-28 border-b border-slate-200/80 bg-[#F8FAFC]"
      >
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs font-bold text-[#9A7209] tracking-wide mb-3">
                مهندسی مسیرهای ترانزیتی · اتصال مستقیم به ۴ شریان استراتژیک واردات و صادرات
              </p>
              <h2 className="font-heading-doran text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B111E] leading-tight max-w-2xl">
                نقشه راه کریدورهای لجستیکی و گمرکی هلدینگ مَلا
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed">
              هر محموله صنعتی نیازمند معماری مسیر اختصاصی خود است. کریدور مورد نظر را انتخاب کنید تا زمان‌بندی مرحله‌به‌مرحله، ابزار تسویه بانکی و تکنیک‌های بهینه‌سازی گمرکی آن را مشاهده نمایید.
            </p>
          </div>

          {/* Interactive Corridor Selector Tabs */}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8"
            role="tablist"
            aria-label="کریدورهای تجاری"
          >
            {GLOBAL_TRADE_CORRIDORS.map((corridor) => {
              const isSelected = corridor.id === activeCorridorId;
              return (
                <button
                  key={corridor.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCorridorId(corridor.id)}
                  className={`text-right p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#0B111E] text-white border-[#0B111E] shadow-md'
                      : 'bg-white text-[#0B111E] border-slate-200 hover:border-[#C59B27]'
                  }`}
                >
                  <div className="text-[11px] font-mono-tabular mb-1.5 text-[#D4AF37]">
                    {corridor.latinCode}
                  </div>
                  <div className="text-sm font-bold leading-snug mb-2">
                    {corridor.title}
                  </div>
                  <div
                    className={`text-xs ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    زمان کل: {corridor.avgTransitDays}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Corridor Detailed Panel */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-10 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 border-b border-slate-200">
              <div className="lg:col-span-7">
                <div className="flex items-center gap-2 text-xs text-[#9A7209] font-semibold mb-2">
                  <Compass className="w-4 h-4 shrink-0" />
                  <span>{activeCorridor.latinCode}</span>
                  <span>·</span>
                  <span>مبادی اصلی: {activeCorridor.originHubs}</span>
                </div>
                <h3 className="font-heading-doran text-xl sm:text-2xl font-extrabold text-[#0B111E] mb-3">
                  {activeCorridor.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {activeCorridor.description}
                </p>
              </div>

              <div className="lg:col-span-5 bg-[#F8FAFC] border border-slate-200/80 rounded-xl p-5 flex flex-col justify-between space-y-3 text-xs">
                <div>
                  <span className="text-slate-500 block mb-0.5">گمرک تخصصی ورودی:</span>
                  <span className="font-bold text-[#0B111E]">{activeCorridor.entryCustoms}</span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">ابزار تسویه ارزی و بانکی این مسیر:</span>
                  <span className="font-bold text-[#9A7209]">{activeCorridor.bankingInstrument}</span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">مزیت مهندسی لجستیک مَلا:</span>
                  <span className="font-medium text-slate-800 leading-relaxed">
                    {activeCorridor.specialEngineering}
                  </span>
                </div>
              </div>
            </div>

            {/* 4 Checkpoints Timeline */}
            <div className="py-8">
              <div className="text-xs font-bold text-slate-500 mb-5">
                ایستگاه‌های کنترلی و زمان‌بندی عملیاتی محموله در این کریدور:
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {activeCorridor.checkpoints.map((cp) => (
                  <div
                    key={cp.step}
                    className="bg-[#F8FAFC] border border-slate-200/80 rounded-xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs mb-3 pb-2.5 border-b border-slate-200">
                        <span className="font-mono-tabular font-bold text-[#9A7209]">
                          گام {cp.step}
                        </span>
                        <span className="font-mono-tabular font-semibold text-[#0B111E]">
                          {cp.duration}
                        </span>
                      </div>
                      <h4 className="font-heading-doran text-sm font-bold text-[#0B111E] mb-2">
                        {cp.location}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {cp.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-slate-600">
                تمامی محموله‌های این کریدور تحت پوشش <strong className="text-[#0B111E]">بیمه تمام‌خطر کلوز A</strong> و رصد لحظه‌ای کانتینر/پرواز قرار دارند.
              </p>
              <button
                type="button"
                onClick={() => onSelectCorridorForRfq(activeCorridor)}
                className="px-5 py-3 rounded-lg bg-[#0B111E] hover:bg-[#1E293B] text-[#D4AF37] font-bold text-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>استعلام حمل و تامین از {activeCorridor.title}</span>
                <ArrowUpLeft className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section B: 4 Executive B2B Partnership & Financing Models */}
      <section
        id="partnership-models"
        className="py-20 lg:py-28 border-b border-slate-200/80 bg-white"
      >
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div>
              <p className="text-xs font-bold text-[#9A7209] tracking-wide mb-3">
                راهکارهای اختصاصی B2B · فراتر از کارگزاری سنتی واردات و صادرات
              </p>
              <h2 className="font-heading-doran text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B111E] leading-tight max-w-2xl">
                چهار مدل قراردادی و تامین مالی هلدینگ مَلا برای صنایع و تولیدکنندگان
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed">
              متناسب با ساختار نقدینگی، حجم واردات سالانه و استراتژی ارزی شرکت خود، یکی از چهار الگوی همکاری زیر را انتخاب کنید.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Right Column in RTL (5 cols): 4 Selectable Model Cards */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-3">
              {PARTNERSHIP_MODELS.map((model) => {
                const isSelected = model.id === activeModelId;
                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => setActiveModelId(model.id)}
                    className={`w-full text-right p-5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0B111E] text-white border-[#0B111E] shadow-md'
                        : 'bg-[#F8FAFC] text-[#0B111E] border-slate-200/90 hover:border-[#C59B27]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-mono-tabular font-semibold text-[#D4AF37]">
                        {model.code}
                      </span>
                      <span
                        className={`text-[11px] ${
                          isSelected ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        مشاهده ساختار قرارداد
                      </span>
                    </div>
                    <h3 className="font-heading-doran text-base font-bold leading-snug mb-1">
                      {model.title}
                    </h3>
                    <p
                      className={`text-xs leading-relaxed ${
                        isSelected ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {model.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Left Column in RTL (7 cols): Detailed Contract & Financial Blueprint */}
            <div className="lg:col-span-7 bg-[#F8FAFC] border border-slate-200/90 rounded-2xl p-6 sm:p-9 flex flex-col justify-between">
              <div>
                <div className="pb-6 border-b border-slate-200 mb-6">
                  <div className="flex items-center gap-2 text-xs font-mono-tabular font-bold text-[#9A7209] mb-2">
                    <Briefcase className="w-4 h-4 shrink-0" />
                    <span>{activeModel.code}</span>
                  </div>
                  <h3 className="font-heading-doran text-xl sm:text-2xl font-extrabold text-[#0B111E] mb-2">
                    {activeModel.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {activeModel.idealFor}
                  </p>
                </div>

                {/* Financial & Legal Specs Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div className="bg-white border border-slate-200/80 rounded-xl p-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0B111E] mb-1.5">
                      <Landmark className="w-4 h-4 text-[#9A7209]" />
                      <span>ساختار مالی و تسویه:</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {activeModel.financialStructure}
                    </p>
                  </div>

                  <div className="bg-white border border-slate-200/80 rounded-xl p-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0B111E] mb-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#9A7209]" />
                      <span>تضامین و پوشش حقوقی:</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {activeModel.collateralType}
                    </p>
                  </div>
                </div>

                {/* Key Commercial Advantage */}
                <div className="bg-[#0B111E] text-white rounded-xl p-4 mb-6">
                  <div className="text-xs font-bold text-[#D4AF37] mb-1">
                    مزیت رقابتی و ارزش افزوده مستقیم برای مجموعه شما:
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {activeModel.keyAdvantage}
                  </p>
                </div>

                {/* 4 Execution Steps */}
                <div>
                  <h4 className="font-heading-doran text-xs font-bold text-[#0B111E] mb-3">
                    مراحل اجرایی شدن این مدل همکاری:
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeModel.steps.map((stepText, idx) => (
                      <div
                        key={idx}
                        className="bg-white border border-slate-200/80 rounded-lg p-3.5 flex items-start gap-2.5"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#9A7209] shrink-0 mt-0.5" />
                        <span className="text-xs text-slate-700 leading-relaxed">
                          <strong className="text-[#0B111E] font-mono-tabular">0{idx + 1}. </strong>
                          {stepText}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <span className="text-xs text-slate-500">
                  امکان تنظیم قرارداد آزمایشی (Pilot Shipment) برای اولین محموله وجود دارد.
                </span>
                <button
                  type="button"
                  onClick={() => onSelectModelForRfq(activeModel)}
                  className="px-5 py-3 rounded-lg bg-[#C59B27] hover:bg-[#B0891E] text-[#0B111E] font-bold text-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>درخواست پیش‌نویس قرارداد و جلسه کارشناسی</span>
                  <ArrowUpLeft className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
