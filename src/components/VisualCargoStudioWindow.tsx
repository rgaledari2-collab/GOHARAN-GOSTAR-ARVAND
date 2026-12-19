import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  INCOTERMS_2020,
  COMMODITY_CATEGORIES,
  ORIGIN_HUBS,
  IncotermSpec,
} from '../data/tradingData';
import { SimulationPayload } from './TradeSimulator';
import {
  Factory,
  FileCheck2,
  Ship,
  Shield,
  Anchor,
  Warehouse,
  ArrowUpLeft,
  Box,
  Plane,
} from 'lucide-react';

interface VisualCargoStudioWindowProps {
  onApplyToRfq: (payload: SimulationPayload) => void;
}

interface ContainerPreset {
  id: string;
  title: string;
  capacityLabel: string;
  mode: 'sea' | 'air';
  defaultInvoiceUsd: number;
}

const CONTAINER_PRESETS: ContainerPreset[] = [
  {
    id: '20ft-fcl',
    title: "کانتینر ۲۰ فوت سنگین (1x20' FCL)",
    capacityLabel: '۲۵ تن خالص · ورق فولادی / شیمیایی',
    mode: 'sea',
    defaultInvoiceUsd: 65000,
  },
  {
    id: '40ft-hc',
    title: "دو کانتینر ۴۰ فوت (2x40' HC)",
    capacityLabel: '۴۸ تن · گرانول پلیمری / ماشین‌آلات',
    mode: 'sea',
    defaultInvoiceUsd: 160000,
  },
  {
    id: 'bulk-lot',
    title: 'پارتی فله صنعتی / خط تولید کامل',
    capacityLabel: '۵۰۰ تا ۱,۰۰۰ تن · چارتر اختصاصی',
    mode: 'sea',
    defaultInvoiceUsd: 750000,
  },
  {
    id: 'air-pallet',
    title: 'پالت کارگو هوایی اورژانسی (IKA)',
    capacityLabel: '۱.۵ تا ۵ تن · ابزار دقیق و اتوماسیون',
    mode: 'air',
    defaultInvoiceUsd: 95000,
  },
];

const PIPELINE_NODES: {
  key: keyof IncotermSpec['stages'];
  label: string;
  sub: string;
  Icon: React.FC<{ className?: string }>;
}[] = [
  { key: 'factoryPickup', label: 'بارگیری کارخانه مبدا', sub: 'EXW Pickup', Icon: Factory },
  { key: 'exportClearance', label: 'گمرک صادراتی مبدا', sub: 'Export Customs', Icon: FileCheck2 },
  { key: 'mainCarriage', label: 'حمل اصلی دریایی/هوایی', sub: 'Main Carriage', Icon: Ship },
  { key: 'marineInsurance', label: 'بیمه کلوز A بین‌المللی', sub: 'Marine Insurance', Icon: Shield },
  { key: 'importClearance', label: 'ترخیص گمرک مقصد', sub: 'Import Clearance', Icon: Anchor },
  { key: 'finalDelivery', label: 'تخلیه درب کارخانه شما', sub: 'Factory Door', Icon: Warehouse },
];

export const VisualCargoStudioWindow: React.FC<VisualCargoStudioWindowProps> = ({
  onApplyToRfq,
}) => {
  const [selectedIncotermCode, setSelectedIncotermCode] = useState<IncotermSpec['code']>('CIF');
  const [selectedCommodityId, setSelectedCommodityId] = useState<string>(COMMODITY_CATEGORIES[0].id);
  const [selectedHubId, setSelectedHubId] = useState<string>(ORIGIN_HUBS[0].id);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(CONTAINER_PRESETS[1].id);
  const [invoiceValueUsd, setInvoiceValueUsd] = useState<number>(160000);
  const [transportMode, setTransportMode] = useState<'sea' | 'air'>('sea');

  const activeIncoterm = useMemo(
    () => INCOTERMS_2020.find((i) => i.code === selectedIncotermCode) || INCOTERMS_2020[0],
    [selectedIncotermCode]
  );

  const activeCommodity = useMemo(
    () => COMMODITY_CATEGORIES.find((c) => c.id === selectedCommodityId) || COMMODITY_CATEGORIES[0],
    [selectedCommodityId]
  );

  const activeHub = useMemo(
    () => ORIGIN_HUBS.find((h) => h.id === selectedHubId) || ORIGIN_HUBS[0],
    [selectedHubId]
  );

  const molaStageCount = useMemo(() => {
    return PIPELINE_NODES.filter((n) => activeIncoterm.stages[n.key] === 'mola').length;
  }, [activeIncoterm]);

  const calculation = useMemo(() => {
    const baseFreightPercent =
      transportMode === 'sea' ? activeHub.seaFreightRatePercent : activeHub.airFreightRatePercent;
    const freightUsd = Math.round(invoiceValueUsd * (baseFreightPercent / 100));
    const insuranceUsd = Math.round(invoiceValueUsd * 0.0045);
    const cifValueUsd = invoiceValueUsd + freightUsd + insuranceUsd;
    const customsDutyUsd = Math.round(cifValueUsd * (activeCommodity.dutyRatePercent / 100));
    const clearanceUsd = Math.round(Math.max(1450, invoiceValueUsd * 0.014));
    const molaFeeUsd = Math.round(invoiceValueUsd * 0.018);
    const totalLandedCostUsd = cifValueUsd + customsDutyUsd + clearanceUsd + molaFeeUsd;
    const transitDays =
      (transportMode === 'sea' ? activeHub.seaTransitDays : activeHub.airTransitDays) +
      activeCommodity.baseClearanceDays;

    return {
      freightUsd,
      insuranceUsd,
      cifValueUsd,
      customsDutyUsd,
      clearanceUsd,
      molaFeeUsd,
      totalLandedCostUsd,
      transitDays,
    };
  }, [invoiceValueUsd, transportMode, activeHub, activeCommodity]);

  const handlePresetClick = (preset: ContainerPreset) => {
    setSelectedPresetId(preset.id);
    setTransportMode(preset.mode);
    setInvoiceValueUsd(preset.defaultInvoiceUsd);
  };

  return (
    <div className="h-full flex flex-col justify-between gap-5">
      {/* Top Visual Pipeline Bar: Interactive Incoterms 2020 Cross-Section */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="text-[11px] font-mono-tabular font-bold text-[#9A7209]">
              INTERACTIVE INCOTERMS 2020 PIPELINE · بصری‌ساز تعهدات و نقطه انتقال ریسک
            </div>
            <h2 className="font-heading-doran text-lg sm:text-xl font-extrabold text-[#0B111E] mt-0.5">
              قاعده {activeIncoterm.code} — {activeIncoterm.persianTitle} ({activeIncoterm.latinTitle})
            </h2>
          </div>

          {/* 6 Incoterms Selector Buttons */}
          <div
            className="flex items-center gap-1.5 p-1.5 bg-[#F1F5F9] border border-slate-200 rounded-xl overflow-x-auto"
            role="tablist"
            aria-label="قواعد اینکوترمز"
          >
            {INCOTERMS_2020.map((term) => {
              const isSelected = term.code === selectedIncotermCode;
              return (
                <button
                  key={term.code}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedIncotermCode(term.code)}
                  className={`px-4 py-2 rounded-lg text-xs font-mono-tabular font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B111E] text-[#D4AF37] shadow-sm scale-[1.02]'
                      : 'text-slate-600 hover:text-[#0B111E]'
                  }`}
                >
                  {term.code}
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual 6-Node Supply Chain Cross-Section */}
        <div className="py-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 relative">
            {PIPELINE_NODES.map((node, index) => {
              const isMolaResponsible = activeIncoterm.stages[node.key] === 'mola';
              const IconComponent = node.Icon;
              return (
                <motion.div
                  key={node.key}
                  layout
                  initial={{ opacity: 0.8, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`rounded-xl p-3.5 border flex flex-col justify-between transition-colors ${
                    isMolaResponsible
                      ? 'bg-[#0B111E] text-white border-[#0B111E] shadow-sm'
                      : 'bg-[#F8FAFC] text-[#0B111E] border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-[10px] font-mono-tabular font-bold ${
                        isMolaResponsible ? 'text-[#D4AF37]' : 'text-slate-400'
                      }`}
                    >
                      0{index + 1} · {node.sub}
                    </span>
                    <IconComponent
                      className={`w-4 h-4 ${
                        isMolaResponsible ? 'text-[#D4AF37]' : 'text-slate-500'
                      }`}
                    />
                  </div>
                  <div className="text-xs font-extrabold mb-1.5">{node.label}</div>
                  <div
                    className={`text-[11px] font-semibold pt-1.5 border-t ${
                      isMolaResponsible
                        ? 'border-white/15 text-[#D4AF37]'
                        : 'border-slate-200 text-slate-500'
                    }`}
                  >
                    {isMolaResponsible ? 'تعهد اجرایی هلدینگ مَلا' : 'بر عهده خریدار (یا کارگزاری)'}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Visual Responsibility Coverage Meter */}
          <div className="mt-4 bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div>
              <strong className="text-[#0B111E]">مرز دقیق انتقال ریسک در {activeIncoterm.code}: </strong>
              <span className="text-slate-700">{activeIncoterm.riskTransferPoint}</span>
            </div>
            <div className="font-mono-tabular font-bold text-[#9A7209] shrink-0">
              پوشش زنجیره توسط مَلا: {Math.round((molaStageCount / 6) * 100)}% ({molaStageCount} از ۶ ایستگاه)
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Split: Container Configurator (7 cols) + Live Cost Telemetry & Action (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch flex-1 min-h-0">
        {/* Right Column in RTL (7 cols): Physical Cargo & Container Studio */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-[11px] font-bold text-[#9A7209] block">
                  پیکربندی فیزیکی محموله و کانتینر
                </span>
                <h3 className="font-heading-doran text-base font-extrabold text-[#0B111E]">
                  تیپ بارگیری، گروه کالایی و مبدا حمل را مشخص کنید
                </h3>
              </div>
              <Box className="w-5 h-5 text-[#9A7209]" />
            </div>

            {/* 4 Container / Loadout Presets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
              {CONTAINER_PRESETS.map((preset) => {
                const isSelected = preset.id === selectedPresetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset)}
                    className={`p-3 rounded-xl border text-right transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0B111E] text-white border-[#0B111E]'
                        : 'bg-[#F8FAFC] text-[#0B111E] border-slate-200 hover:border-[#C59B27]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold mb-1">
                      <span>{preset.title}</span>
                      {preset.mode === 'air' ? (
                        <Plane className="w-3.5 h-3.5 text-[#D4AF37]" />
                      ) : (
                        <Ship className="w-3.5 h-3.5 text-[#D4AF37]" />
                      )}
                    </div>
                    <div
                      className={`text-[11px] ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {preset.capacityLabel}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Commodity & Origin Hub Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label
                  htmlFor="studio-commodity"
                  className="block text-xs font-bold text-[#0B111E] mb-1.5"
                >
                  گروه کالایی و کد تعرفه (HS Code)
                </label>
                <select
                  id="studio-commodity"
                  value={selectedCommodityId}
                  onChange={(e) => setSelectedCommodityId(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-[#0B111E] focus:outline-none focus:border-[#9A7209]"
                >
                  {COMMODITY_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} (HS {cat.hsPrefix})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="studio-hub"
                  className="block text-xs font-bold text-[#0B111E] mb-1.5"
                >
                  بندر یا فرودگاه مبدا بارگیری
                </label>
                <select
                  id="studio-hub"
                  value={selectedHubId}
                  onChange={(e) => setSelectedHubId(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-[#0B111E] focus:outline-none focus:border-[#9A7209]"
                >
                  {ORIGIN_HUBS.map((hub) => (
                    <option key={hub.id} value={hub.id}>
                      {hub.city} ({hub.country}) · {hub.portCode}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Invoice Value Slider */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="studio-slider" className="font-bold text-[#0B111E]">
                  ارزش پروفرما (Invoice Value):
                </label>
                <span className="font-mono-tabular font-extrabold text-sm text-[#9A7209]">
                  ${invoiceValueUsd.toLocaleString('en-US')} USD
                </span>
              </div>
              <input
                id="studio-slider"
                type="range"
                min={25000}
                max={1500000}
                step={25000}
                value={invoiceValueUsd}
                onChange={(e) => setInvoiceValueUsd(Number(e.target.value))}
                className="w-full accent-[#0B111E] cursor-pointer"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
            <span>استاندارد بازرسی اجباری: {activeCommodity.inspectionStandard}</span>
            <span className="font-mono-tabular font-bold text-[#0B111E]">
              حقوق ورودی گمرک: {activeCommodity.dutyRatePercent}%
            </span>
          </div>
        </div>

        {/* Left Column in RTL (5 cols): Real-Time Landed Cost & Custom Duty Breakdown */}
        <div className="lg:col-span-5 bg-[#0B111E] text-white rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-md">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <div>
                <span className="text-[10px] font-mono-tabular text-[#D4AF37] block">
                  LIVE LANDED COST TELEMETRY
                </span>
                <h3 className="font-heading-doran text-base font-extrabold text-white">
                  صورت‌حساب برآوردی تحویل در مقصد
                </h3>
              </div>
              <span className="text-xs font-mono-tabular text-[#D4AF37] font-bold">
                {calculation.transitDays} روز کاری
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span>ارزش خالص کالا در مبدا:</span>
                <span className="font-mono-tabular font-semibold text-white">
                  ${invoiceValueUsd.toLocaleString('en-US')}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>کرایه حمل بین‌المللی ({activeHub.portCode}):</span>
                <span className="font-mono-tabular font-semibold text-white">
                  +${calculation.freightUsd.toLocaleString('en-US')}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>بیمه باربری کلوز A (0.45%):</span>
                <span className="font-mono-tabular font-semibold text-white">
                  +${calculation.insuranceUsd.toLocaleString('en-US')}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>حقوق و عوارض گمرکی ({activeCommodity.dutyRatePercent}%):</span>
                <span className="font-mono-tabular font-semibold text-white">
                  +${calculation.customsDutyUsd.toLocaleString('en-US')}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-300 pb-3 border-b border-white/10">
                <span>ترخیص اختصاصی، انبارداری و کارمزد مَلا:</span>
                <span className="font-mono-tabular font-semibold text-white">
                  +${(calculation.clearanceUsd + calculation.molaFeeUsd).toLocaleString('en-US')}
                </span>
              </div>

              <div className="pt-1 flex items-baseline justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">
                    بهای تمام‌شده نهایی (Landed Cost)
                  </span>
                  <span className="text-[11px] text-slate-400">
                    بر مبنای قاعده {activeIncoterm.code}
                  </span>
                </div>
                <span className="text-2xl font-mono-tabular font-extrabold text-[#D4AF37]">
                  ${calculation.totalLandedCostUsd.toLocaleString('en-US')}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onApplyToRfq({
                incoterm: activeIncoterm.code,
                commodityName: activeCommodity.name,
                hsPrefix: activeCommodity.hsPrefix,
                originCity: `${activeHub.city} (${activeHub.country})`,
                transportMode,
                invoiceValueUsd,
                estimatedTotalUsd: calculation.totalLandedCostUsd,
                estimatedTransitDays: calculation.transitDays,
              })
            }
            className="mt-5 w-full py-3.5 px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B111E] font-extrabold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>انتقال این پیکربندی به اتاق قرارداد و استعلام رسمی</span>
            <ArrowUpLeft className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
