import React, { useState, useMemo } from 'react';
import {
  INCOTERMS_2020,
  COMMODITY_CATEGORIES,
  ORIGIN_HUBS,
  IncotermSpec,
} from '../data/tradingData';
import { ArrowUpLeft, Calculator, ShieldCheck, Ship, Plane } from 'lucide-react';

export interface SimulationPayload {
  incoterm: IncotermSpec['code'];
  commodityName: string;
  hsPrefix: string;
  originCity: string;
  transportMode: 'sea' | 'air';
  invoiceValueUsd: number;
  estimatedTotalUsd: number;
  estimatedTransitDays: number;
}

interface TradeSimulatorProps {
  onApplyToRfq: (payload: SimulationPayload) => void;
}

const STAGE_LABELS: { key: keyof IncotermSpec['stages']; label: string }[] = [
  { key: 'factoryPickup', label: 'تحویل و بارگیری مبدا' },
  { key: 'exportClearance', label: 'تشریفات گمرکی صادرات' },
  { key: 'mainCarriage', label: 'حمل بین‌المللی اصلی' },
  { key: 'marineInsurance', label: 'بیمه باربری بین‌المللی' },
  { key: 'importClearance', label: 'ترخیص و حقوق گمرکی مقصد' },
  { key: 'finalDelivery', label: 'حمل داخلی تا انبار کارخانه' },
];

export const TradeSimulator: React.FC<TradeSimulatorProps> = ({ onApplyToRfq }) => {
  const [selectedIncotermCode, setSelectedIncotermCode] = useState<IncotermSpec['code']>('CIF');
  const [selectedCommodityId, setSelectedCommodityId] = useState<string>(COMMODITY_CATEGORIES[0].id);
  const [selectedHubId, setSelectedHubId] = useState<string>(ORIGIN_HUBS[0].id);
  const [transportMode, setTransportMode] = useState<'sea' | 'air'>('sea');
  const [invoiceValueUsd, setInvoiceValueUsd] = useState<number>(150000);

  const activeIncoterm = useMemo(
    () => INCOTERMS_2020.find((item) => item.code === selectedIncotermCode) || INCOTERMS_2020[0],
    [selectedIncotermCode]
  );

  const activeCommodity = useMemo(
    () => COMMODITY_CATEGORIES.find((item) => item.id === selectedCommodityId) || COMMODITY_CATEGORIES[0],
    [selectedCommodityId]
  );

  const activeHub = useMemo(
    () => ORIGIN_HUBS.find((item) => item.id === selectedHubId) || ORIGIN_HUBS[0],
    [selectedHubId]
  );

  const calculation = useMemo(() => {
    const baseFreightPercent =
      transportMode === 'sea' ? activeHub.seaFreightRatePercent : activeHub.airFreightRatePercent;
    const freightUsd = Math.round(invoiceValueUsd * (baseFreightPercent / 100));
    const insuranceUsd = Math.round(invoiceValueUsd * 0.0045); // 0.45% Clause A Marine Insurance
    const cifValueUsd = invoiceValueUsd + freightUsd + insuranceUsd;
    const customsDutyUsd = Math.round(cifValueUsd * (activeCommodity.dutyRatePercent / 100));
    const clearanceAndPortHandlingUsd = Math.round(
      Math.max(1450, invoiceValueUsd * 0.014)
    );
    const molaServiceFeeUsd = Math.round(invoiceValueUsd * 0.018);

    const totalLandedCostUsd =
      cifValueUsd + customsDutyUsd + clearanceAndPortHandlingUsd + molaServiceFeeUsd;

    const transitDays =
      (transportMode === 'sea' ? activeHub.seaTransitDays : activeHub.airTransitDays) +
      activeCommodity.baseClearanceDays;

    return {
      freightUsd,
      insuranceUsd,
      cifValueUsd,
      customsDutyUsd,
      clearanceAndPortHandlingUsd,
      molaServiceFeeUsd,
      totalLandedCostUsd,
      transitDays,
    };
  }, [invoiceValueUsd, transportMode, activeHub, activeCommodity]);

  const handleTransferToRfq = () => {
    onApplyToRfq({
      incoterm: activeIncoterm.code,
      commodityName: activeCommodity.name,
      hsPrefix: activeCommodity.hsPrefix,
      originCity: `${activeHub.city} (${activeHub.country})`,
      transportMode,
      invoiceValueUsd,
      estimatedTotalUsd: calculation.totalLandedCostUsd,
      estimatedTransitDays: calculation.transitDays,
    });
  };

  return (
    <section
      id="incoterms-simulator"
      className="py-20 lg:py-28 border-b border-slate-200/80 bg-[#F8FAFC]"
    >
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs font-bold text-[#9A7209] tracking-wide mb-3">
              مهندسی هزینه و ریسک در تجارت فرامرزی · استاندارد اتاق بازرگانی بین‌المللی (ICC 2020)
            </p>
            <h2 className="font-heading-doran text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B111E] leading-tight max-w-2xl">
              شبیه‌ساز هوشمند اینکوترمز ۲۰۲۰ و محاسبه‌گر بهای تمام‌شده واردات
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md leading-relaxed">
            قاعده تحویل، مبدا بارگیری و گروه کالایی خود را انتخاب کنید تا ماتریس دقیق تفکیک مسئولیت‌ها و برآورد لحظه‌ای هزینه‌های حمل، بیمه کلوز A و ترخیص گمرکی محاسبه شود.
          </p>
        </div>

        {/* Interactive Split Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Right Column in RTL (7 cols): Incoterms 2020 Matrix & Responsibility Breakdown */}
          <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                <div>
                  <span className="text-xs text-slate-500 block mb-1">
                    گام اول · انتخاب قاعده تحویل بین‌المللی
                  </span>
                  <h3 className="font-heading-doran text-lg font-extrabold text-[#0B111E]">
                    قواعد شش‌گانه پرکاربرد Incoterms 2020
                  </h3>
                </div>

                {/* Segmented Control for Incoterms */}
                <div
                  className="flex items-center gap-1 p-1 bg-[#F1F5F9] border border-slate-200 rounded-lg overflow-x-auto"
                  role="tablist"
                  aria-label="قواعد اینکوترمز ۲۰۲۰"
                >
                  {INCOTERMS_2020.map((term) => {
                    const isActive = term.code === selectedIncotermCode;
                    return (
                      <button
                        key={term.code}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setSelectedIncotermCode(term.code)}
                        className={`px-3 py-1.5 text-xs font-mono-tabular font-bold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-[#0B111E] text-[#D4AF37] shadow-xs'
                            : 'text-slate-600 hover:text-[#0B111E]'
                        }`}
                      >
                        {term.code}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Incoterm Details */}
              <div className="py-6 border-b border-slate-200">
                <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl font-mono-tabular font-extrabold text-[#9A7209]">
                      {activeIncoterm.code}
                    </span>
                    <span className="text-base font-bold text-[#0B111E]">
                      {activeIncoterm.persianTitle}
                    </span>
                  </div>
                  <span className="text-xs font-mono-tabular text-slate-500">
                    {activeIncoterm.latinTitle} · ICC 2020
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed mb-5">
                  <strong className="text-[#0B111E] font-bold">نقطه انتقال ریسک و مسئولیت: </strong>
                  {activeIncoterm.riskTransferPoint}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                  <div className="bg-[#F8FAFC] border border-slate-200/80 rounded-xl p-4">
                    <div className="text-xs font-bold text-[#9A7209] mb-1.5">
                      تعهدات اجرایی هلدینگ مَلا
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {activeIncoterm.molaResponsibility}
                    </p>
                  </div>
                  <div className="bg-[#F8FAFC] border border-slate-200/80 rounded-xl p-4">
                    <div className="text-xs font-bold text-[#0B111E] mb-1.5">
                      تعهدات خریدار / صاحب کالا
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {activeIncoterm.clientResponsibility}
                    </p>
                  </div>
                </div>
              </div>

              {/* 6-Stage Supply Chain Responsibility Bar */}
              <div className="py-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-4">
                  <span>زنجیره ۶ مرحله‌ای انتقال مسئولیت از کارخانه مبدا تا انبار مقصد</span>
                  <span>
                    کاربرد بهینه: <strong className="text-[#0B111E] font-semibold">{activeIncoterm.recommendedFor}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {STAGE_LABELS.map((stage, idx) => {
                    const owner = activeIncoterm.stages[stage.key];
                    const isMola = owner === 'mola';
                    return (
                      <div
                        key={stage.key}
                        className={`p-3.5 rounded-xl border transition-colors ${
                          isMola
                            ? 'bg-[#0B111E] text-white border-[#0B111E]'
                            : 'bg-[#F8FAFC] text-[#0B111E] border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] mb-1.5 font-mono-tabular">
                          <span className={isMola ? 'text-slate-400' : 'text-slate-500'}>
                            0{idx + 1}
                          </span>
                          <span className={isMola ? 'text-[#D4AF37] font-bold' : 'text-slate-500 font-medium'}>
                            {isMola ? 'بر عهده هلدینگ مَلا' : 'بر عهده خریدار'}
                          </span>
                        </div>
                        <div className={`text-xs font-bold ${isMola ? 'text-white' : 'text-[#0B111E]'}`}>
                          {stage.label}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Assurance Note */}
            <div className="pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#9A7209] shrink-0" />
                <span>
                  امکان تبدیل تمام قراردادهای FOB و EXW به تحویل کامل درب کارخانه (DDP) توسط کارگزاری گمرکی مَلا وجود دارد.
                </span>
              </div>
            </div>
          </div>

          {/* Left Column in RTL (5 cols): Interactive Landed Cost Calculator */}
          <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-slate-200 mb-6">
                <div>
                  <span className="text-xs font-semibold text-[#9A7209] block mb-1">
                    گام دوم · برآورد مالی و گمرکی محموله
                  </span>
                  <h3 className="font-heading-doran text-lg font-extrabold text-[#0B111E]">
                    محاسبه‌گر بهای تمام‌شده و ترخیص
                  </h3>
                </div>
                <Calculator className="w-5 h-5 text-[#9A7209] shrink-0" />
              </div>

              {/* Controls */}
              <div className="space-y-5">
                {/* Commodity Selector */}
                <div>
                  <label
                    htmlFor="sim-commodity"
                    className="block text-xs font-bold text-[#0B111E] mb-2"
                  >
                    گروه کالایی و کد تعرفه گمرکی (HS Code)
                  </label>
                  <select
                    id="sim-commodity"
                    value={selectedCommodityId}
                    onChange={(e) => setSelectedCommodityId(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs font-medium text-[#0B111E] focus:outline-none focus:border-[#9A7209] transition-colors"
                  >
                    {COMMODITY_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name} (HS: {cat.hsPrefix})
                      </option>
                    ))}
                  </select>
                  <div className="mt-1.5 text-[11px] text-slate-500 flex items-center justify-between">
                    <span>استاندارد بازرسی: {activeCommodity.inspectionStandard}</span>
                    <span className="font-mono-tabular font-semibold text-[#0B111E]">
                      حقوق ورودی پایه: {activeCommodity.dutyRatePercent}%
                    </span>
                  </div>
                </div>

                {/* Origin Hub & Transport Mode */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="sim-origin"
                      className="block text-xs font-bold text-[#0B111E] mb-2"
                    >
                      هاب بارگیری مبدا
                    </label>
                    <select
                      id="sim-origin"
                      value={selectedHubId}
                      onChange={(e) => setSelectedHubId(e.target.value)}
                      className="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg px-3 py-2.5 text-xs font-medium text-[#0B111E] focus:outline-none focus:border-[#9A7209] transition-colors"
                    >
                      {ORIGIN_HUBS.map((hub) => (
                        <option key={hub.id} value={hub.id}>
                          {hub.city} · {hub.country}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="block text-xs font-bold text-[#0B111E] mb-2">
                      شیوه حمل بین‌المللی
                    </span>
                    <div className="grid grid-cols-2 gap-1 p-1 bg-[#F1F5F9] border border-slate-200 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setTransportMode('sea')}
                        className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          transportMode === 'sea'
                            ? 'bg-[#0B111E] text-[#D4AF37] font-bold'
                            : 'text-slate-600 hover:text-[#0B111E]'
                        }`}
                      >
                        <Ship className="w-3.5 h-3.5 shrink-0" />
                        <span>دریایی FCL</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setTransportMode('air')}
                        className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          transportMode === 'air'
                            ? 'bg-[#0B111E] text-[#D4AF37] font-bold'
                            : 'text-slate-600 hover:text-[#0B111E]'
                        }`}
                      >
                        <Plane className="w-3.5 h-3.5 shrink-0" />
                        <span>هوایی کارگو</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Invoice Value Range Slider */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <label htmlFor="sim-invoice-range" className="font-bold text-[#0B111E]">
                      ارزش پایه پروفرما (FOB Invoice Value)
                    </label>
                    <span className="text-sm font-mono-tabular font-extrabold text-[#9A7209]">
                      ${invoiceValueUsd.toLocaleString('en-US')} USD
                    </span>
                  </div>
                  <input
                    id="sim-invoice-range"
                    type="range"
                    min={25000}
                    max={2000000}
                    step={25000}
                    value={invoiceValueUsd}
                    onChange={(e) => setInvoiceValueUsd(Number(e.target.value))}
                    className="w-full accent-[#0B111E] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-mono-tabular text-slate-500 mt-1">
                    <span>$25,000</span>
                    <span>$500,000</span>
                    <span>$1,000,000</span>
                    <span>$2,000,000</span>
                  </div>
                </div>

                {/* Breakdown Table */}
                <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-slate-700">
                    <span>کرایه حمل تخمینی ({activeHub.portCode})</span>
                    <span className="font-mono-tabular font-semibold text-[#0B111E]">
                      ${calculation.freightUsd.toLocaleString('en-US')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-700">
                    <span>بیمه باربری بین‌المللی (Clause A - 0.45%)</span>
                    <span className="font-mono-tabular font-semibold text-[#0B111E]">
                      ${calculation.insuranceUsd.toLocaleString('en-US')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-700">
                    <span>حقوق ورودی و تعرفه گمرکی ({activeCommodity.dutyRatePercent}%)</span>
                    <span className="font-mono-tabular font-semibold text-[#0B111E]">
                      ${calculation.customsDutyUsd.toLocaleString('en-US')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-700">
                    <span>هزینه‌های بندری، انبارداری و ترخیص اختصاصی</span>
                    <span className="font-mono-tabular font-semibold text-[#0B111E]">
                      ${calculation.clearanceAndPortHandlingUsd.toLocaleString('en-US')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 pb-2.5 border-b border-slate-200">
                    <span>کارمزد مهندسی خرید، بازرسی SGS و حواله ارزی (1.8%)</span>
                    <span className="font-mono-tabular font-semibold text-[#0B111E]">
                      ${calculation.molaServiceFeeUsd.toLocaleString('en-US')}
                    </span>
                  </div>

                  <div className="pt-1 flex items-baseline justify-between">
                    <div>
                      <span className="text-xs font-extrabold text-[#0B111E] block">
                        برآورد کل بهای تمام‌شده (تحویل مقصد)
                      </span>
                      <span className="text-[11px] text-slate-500">
                        زمان تقریبی حمل و ترخیص: {calculation.transitDays} روز کاری
                      </span>
                    </div>
                    <span className="text-xl font-mono-tabular font-extrabold text-[#9A7209]">
                      ${calculation.totalLandedCostUsd.toLocaleString('en-US')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA to transfer simulation to RFQ */}
            <button
              type="button"
              onClick={handleTransferToRfq}
              className="mt-6 w-full py-3.5 px-4 bg-[#0B111E] hover:bg-[#1E293B] text-[#D4AF37] font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>ثبت استعلام رسمی بر اساس این محاسبه</span>
              <ArrowUpLeft className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
