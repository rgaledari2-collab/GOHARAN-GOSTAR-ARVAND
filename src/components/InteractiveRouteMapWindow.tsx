import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  GLOBAL_TRADE_CORRIDORS,
  GENERATED_IMAGES,
  TradeCorridor,
} from '../data/tradingData';
import { ResilientImage } from './ResilientImage';
import {
  ArrowUpLeft,
  Navigation,
  Anchor,
  Plane,
  Truck,
  ShieldCheck,
  Clock,
  Landmark,
  Layers,
} from 'lucide-react';

interface InteractiveRouteMapWindowProps {
  onSelectCorridorForRfq: (corridor: TradeCorridor) => void;
  onNavigateWindow: (windowId: string) => void;
}

interface MapHubNode {
  id: string;
  name: string;
  latin: string;
  x: number;
  y: number;
  role: string;
  corridorId: string;
}

const MAP_HUBS: MapHubNode[] = [
  { id: 'shanghai', name: 'شانگهای / شنژن', latin: 'SHANGHAI', x: 830, y: 270, role: 'هاب تولید و بازرسی شرق آسیا', corridorId: 'east-asia-maritime' },
  { id: 'busan', name: 'بوسان کره‌جنوبی', latin: 'BUSAN', x: 890, y: 215, role: 'مبدا ورق‌های فولادی و پتروشیمی', corridorId: 'east-asia-maritime' },
  { id: 'jebel-ali', name: 'جبل‌علی (دبی)', latin: 'JEBEL ALI', x: 520, y: 315, role: 'مرکز Cross-Stuffing و خزانه‌داری مَلا', corridorId: 'east-asia-maritime' },
  { id: 'bandar-abbas', name: 'بندر شهید رجایی', latin: 'BANDAR ABBAS', x: 535, y: 280, role: 'دروازه اصلی ترخیص دریایی AEO', corridorId: 'east-asia-maritime' },
  { id: 'tehran', name: 'تهران / فرودگاه امام', latin: 'TEHRAN (IKA)', x: 495, y: 215, role: 'ستاد مرکزی و گمرک کارگو هوایی', corridorId: 'air-charter-ika' },
  { id: 'astrakhan', name: 'آستراخان / خزر', latin: 'ASTRAKHAN', x: 485, y: 120, role: 'مبدا غلات، چوب و فلزات اوراسیا', corridorId: 'caspian-north-south' },
  { id: 'istanbul', name: 'استانبول / مرسین', latin: 'ISTANBUL / MERSIN', x: 365, y: 190, role: 'هاب ترانزیت زمینی و بانکی اروپا', corridorId: 'europe-mersin-land' },
  { id: 'hamburg', name: 'هامبورگ / فرانکفورت', latin: 'HAMBURG / FRA', x: 240, y: 115, role: 'مرکز تجمیع ماشین‌آلات و ابزار دقیق اروپا', corridorId: 'europe-mersin-land' },
];

const CORRIDOR_PATHS: Record<
  string,
  { d: string; secondaryD?: string; modeIcon: 'sea' | 'land' | 'air' | 'caspian'; badge: string }
> = {
  'east-asia-maritime': {
    d: 'M 890 215 Q 860 250 830 270 C 740 365, 610 355, 520 315 L 535 280 L 495 215',
    modeIcon: 'sea',
    badge: 'مسیر دریایی کانتینری و فله · سوئیچ بارنامه جبل‌علی',
  },
  'europe-mersin-land': {
    d: 'M 240 115 Q 300 155 365 190 Q 430 198 495 215',
    modeIcon: 'land',
    badge: 'ترانزیت ترکیبی اروپا ← مرسین ← بازرگان (کارنه تیر)',
  },
  'air-charter-ika': {
    d: 'M 240 115 Q 380 120 495 215',
    secondaryD: 'M 830 270 Q 660 195 495 215',
    modeIcon: 'air',
    badge: 'پرواز مستقیم کارگو فوریتی به فرودگاه امام (IKA)',
  },
  'caspian-north-south': {
    d: 'M 485 120 Q 505 168 495 215',
    modeIcon: 'caspian',
    badge: 'کریدور شمال-جنوب دریای خزر ← بندر انزلی و امیرآباد',
  },
};

export const InteractiveRouteMapWindow: React.FC<InteractiveRouteMapWindowProps> = ({
  onSelectCorridorForRfq,
  onNavigateWindow,
}) => {
  const [selectedCorridorId, setSelectedCorridorId] = useState<string>(
    GLOBAL_TRADE_CORRIDORS[0].id
  );
  const [activeCheckpointIdx, setActiveCheckpointIdx] = useState<number>(0);

  const activeCorridor =
    GLOBAL_TRADE_CORRIDORS.find((c) => c.id === selectedCorridorId) ||
    GLOBAL_TRADE_CORRIDORS[0];

  const activePathInfo =
    CORRIDOR_PATHS[selectedCorridorId] || CORRIDOR_PATHS['east-asia-maritime'];

  const handleHubClick = (corridorId: string) => {
    setSelectedCorridorId(corridorId);
    setActiveCheckpointIdx(0);
  };

  return (
    <div className="h-full flex flex-col justify-between gap-5">
      {/* Top Split: Left Interactive Radar Map (7 cols) + Right Executive Value Proposition & Corridor Control (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch flex-1 min-h-0">
        {/* Right Column in RTL (5 cols): Editorial Command & Corridor Switcher */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-[#9A7209] font-bold mb-3">
              <span>اتاق فرمان تجارت فرامرزی مَلا</span>
              <span className="font-mono-tabular text-slate-500">AEO · SGS · ICC 2020</span>
            </div>

            <h1
              className="font-heading-doran text-2xl sm:text-3xl font-extrabold text-[#0B111E] leading-[1.25] mb-3"
              style={{ textWrap: 'balance' }}
            >
              معماری هوشمند تامین، مهندسی ارزی و ترخیص اختصاصی در یک قاب
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
              به‌جای صفحات طولانی و خسته‌کننده، از طریق <strong className="text-[#0B111E]">پنجره‌های تعاملی بالا یا پایین</strong> مستقیماً شریان حمل، ساختار مالی، بهای تمام‌شده گمرکی و پیش‌فاکتور رسمی محموله خود را مهندسی کنید.
            </p>

            {/* Clickable Corridor Selector Pills/Buttons */}
            <div className="mb-4">
              <div className="text-[11px] font-bold text-slate-500 mb-2">
                انتخاب شریان لجستیکی روی رادار (کلیک کنید):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {GLOBAL_TRADE_CORRIDORS.map((corridor) => {
                  const isActive = corridor.id === selectedCorridorId;
                  return (
                    <button
                      key={corridor.id}
                      type="button"
                      onClick={() => {
                        setSelectedCorridorId(corridor.id);
                        setActiveCheckpointIdx(0);
                      }}
                      className={`text-right p-3 rounded-xl border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#0B111E] text-white border-[#0B111E] shadow-sm'
                          : 'bg-[#F8FAFC] text-[#0B111E] border-slate-200/90 hover:border-[#C59B27]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono-tabular text-[#D4AF37] mb-0.5">
                        <span>{corridor.latinCode.split('·')[0]}</span>
                        <span>{corridor.avgTransitDays}</span>
                      </div>
                      <div className="text-xs font-bold truncate">
                        {corridor.title}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Corridor Telemetry Box */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCorridor.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">گمرک تخصصی ورودی:</span>
                  <span className="font-bold text-[#0B111E]">{activeCorridor.entryCustoms}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">کانال تسویه ارزی:</span>
                  <span className="font-bold text-[#9A7209]">{activeCorridor.bankingInstrument}</span>
                </div>
                <div className="pt-1.5 border-t border-slate-200/80 text-[11px] text-slate-700 leading-relaxed">
                  <strong className="text-[#0B111E]">مزیت اختصاصی مَلا: </strong>
                  {activeCorridor.specialEngineering}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 mt-4 border-t border-slate-200 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSelectCorridorForRfq(activeCorridor)}
              className="flex-1 py-3 px-4 rounded-xl bg-[#0B111E] hover:bg-[#1E293B] text-[#D4AF37] font-bold text-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>ثبت سفارش در این کریدور</span>
              <ArrowUpLeft className="w-4 h-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateWindow('simulator')}
              className="py-3 px-4 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 text-[#0B111E] border border-slate-300 font-bold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              شبیه‌ساز هزینه و اینکوترمز
            </button>
          </div>
        </div>

        {/* Left Column in RTL (7 cols): Interactive Architectural Trade Radar & Timeline */}
        <div className="lg:col-span-7 bg-[#0B111E] border border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden text-white shadow-md">
          {/* Subtle Background Port Texture */}
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <ResilientImage
              src={GENERATED_IMAGES.heroPort}
              alt="شبکه بنادر و کریدورهای تجاری هلدینگ ملا"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0B111E] via-[#0B111E]/85 to-[#0B111E]" />
          </div>

          {/* Radar Top Header */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-white/10">
            <div>
              <div className="text-[11px] font-mono-tabular text-[#D4AF37] flex items-center gap-2">
                <Navigation className="w-3.5 h-3.5" />
                <span>INTERACTIVE EURASIA CORRIDOR RADAR · CLICK ANY HUB</span>
              </div>
              <h2 className="font-heading-doran text-base sm:text-lg font-bold text-white mt-0.5">
                {activeCorridor.title}
              </h2>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono-tabular">
              <div>
                <span className="text-slate-400 block text-[10px]">ANNUAL VOLUME</span>
                <span className="text-[#D4AF37] font-bold">$480M+</span>
              </div>
              <div className="h-6 w-px bg-white/15" />
              <div>
                <span className="text-slate-400 block text-[10px]">CUSTOMS SLA</span>
                <span className="text-white font-bold">4–7 DAYS</span>
              </div>
            </div>
          </div>

          {/* Interactive SVG Map of Eurasia Trade Hubs */}
          <div className="relative z-10 my-2 flex-1 flex items-center justify-center min-h-[210px]">
            <svg
              viewBox="160 65 790 310"
              className="w-full h-full max-h-[250px] select-none"
              role="img"
              aria-label="نقشه تعاملی هاب‌های تجاری هلدینگ ملا در اروپا و آسیا"
            >
              <defs>
                <linearGradient id="goldRouteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.35" />
                  <stop offset="50%" stopColor="#FDE68A" stopOpacity="1" />
                  <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.9" />
                </linearGradient>
                <pattern id="radarGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="rgba(255,255,255,0.04)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>

              {/* Subtle Architectural Coordinate Grid */}
              <rect x="160" y="65" width="790" height="310" fill="url(#radarGrid)" rx="12" />

              {/* Stylized Eurasia Continental Silhouette Outline */}
              <path
                d="M 190 140 L 230 95 L 310 90 L 395 110 L 470 85 L 640 80 L 820 115 L 915 190 L 875 285 L 770 335 L 675 315 L 615 340 L 545 290 L 505 335 L 430 310 L 385 245 L 315 225 L 235 195 Z"
                fill="rgba(255,255,255,0.03)"
                stroke="rgba(255,255,255,0.09)"
                strokeWidth="1.5"
              />

              {/* Inactive Reference Routes */}
              {Object.entries(CORRIDOR_PATHS).map(([cid, pathObj]) => (
                <path
                  key={cid}
                  d={pathObj.d}
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
              ))}

              {/* Active Corridor Animated Trajectory */}
              <motion.path
                key={selectedCorridorId}
                d={activePathInfo.d}
                fill="none"
                stroke="url(#goldRouteGrad)"
                strokeWidth="3.5"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0.3 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
              />

              {activePathInfo.secondaryD && (
                <motion.path
                  key={`${selectedCorridorId}-sec`}
                  d={activePathInfo.secondaryD}
                  fill="none"
                  stroke="url(#goldRouteGrad)"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                  initial={{ pathLength: 0, opacity: 0.3 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.85, ease: 'easeOut' }}
                />
              )}

              {/* Clickable Trade Hub Nodes */}
              {MAP_HUBS.map((hub) => {
                const isHubInActiveCorridor =
                  hub.corridorId === selectedCorridorId ||
                  hub.id === 'tehran' ||
                  (selectedCorridorId === 'air-charter-ika' &&
                    (hub.id === 'hamburg' || hub.id === 'jebel-ali' || hub.id === 'shanghai'));

                return (
                  <g
                    key={hub.id}
                    onClick={() => handleHubClick(hub.corridorId)}
                    className="cursor-pointer group"
                  >
                    {isHubInActiveCorridor && (
                      <circle
                        cx={hub.x}
                        cy={hub.y}
                        r={hub.id === 'tehran' || hub.id === 'bandar-abbas' ? 14 : 11}
                        fill="rgba(212, 175, 55, 0.18)"
                      />
                    )}
                    <circle
                      cx={hub.x}
                      cy={hub.y}
                      r={hub.id === 'tehran' ? 6.5 : 5}
                      fill={isHubInActiveCorridor ? '#D4AF37' : '#64748B'}
                      stroke="#0B111E"
                      strokeWidth="2"
                    />
                    <text
                      x={hub.x}
                      y={hub.y - 12}
                      textAnchor="middle"
                      fill={isHubInActiveCorridor ? '#FFFFFF' : '#94A3B8'}
                      fontSize="11"
                      fontWeight={isHubInActiveCorridor ? '700' : '500'}
                      className="transition-colors"
                    >
                      {hub.name}
                    </text>
                    <text
                      x={hub.x}
                      y={hub.y + 18}
                      textAnchor="middle"
                      fill={isHubInActiveCorridor ? '#D4AF37' : '#475569'}
                      fontSize="8.5"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {hub.latin}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Interactive 4-Step Checkpoint Stepper inside Radar */}
          <div className="relative z-10 pt-3 border-t border-white/10">
            <div className="flex items-center justify-between text-[11px] text-slate-300 mb-2.5">
              <span>مراحل ۴گانه عملیات در این مسیر (روی هر ایستگاه کلیک کنید):</span>
              <span className="text-[#D4AF37] font-medium">{activePathInfo.badge}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              {activeCorridor.checkpoints.map((cp, idx) => {
                const isSelectedStep = idx === activeCheckpointIdx;
                return (
                  <button
                    key={cp.step}
                    type="button"
                    onClick={() => setActiveCheckpointIdx(idx)}
                    className={`text-right p-2.5 rounded-xl border transition-all cursor-pointer ${
                      isSelectedStep
                        ? 'bg-[#D4AF37] text-[#0B111E] border-[#D4AF37] font-bold'
                        : 'bg-white/[0.05] text-slate-200 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono-tabular mb-0.5">
                      <span>STEP {cp.step}</span>
                      <span>{cp.duration}</span>
                    </div>
                    <div className="text-xs font-bold truncate">{cp.location}</div>
                  </button>
                );
              })}
            </div>

            {/* Active Checkpoint Detail Strip */}
            <div className="bg-white/[0.06] border border-white/10 rounded-xl px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="text-slate-200">
                <strong className="text-[#D4AF37] ml-1.5">
                  ایستگاه {activeCorridor.checkpoints[activeCheckpointIdx]?.step} ({activeCorridor.checkpoints[activeCheckpointIdx]?.location}):
                </strong>
                {activeCorridor.checkpoints[activeCheckpointIdx]?.detail}
              </div>
              <span className="font-mono-tabular text-[11px] text-[#D4AF37] shrink-0">
                {activeCorridor.checkpoints[activeCheckpointIdx]?.duration}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Executive Quick-Jump Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        <button
          type="button"
          onClick={() => onNavigateWindow('simulator')}
          className="bg-white hover:bg-[#0B111E] group border border-slate-200/90 hover:border-[#0B111E] rounded-xl p-3.5 text-right transition-all flex items-center justify-between cursor-pointer shadow-2xs"
        >
          <div>
            <div className="text-[11px] font-mono-tabular text-[#9A7209] group-hover:text-[#D4AF37]">
              WINDOW 02 · INCOTERMS STUDIO
            </div>
            <div className="text-xs font-extrabold text-[#0B111E] group-hover:text-white mt-0.5">
              استودیو بصری اینکوترمز و کانتینر
            </div>
          </div>
          <Anchor className="w-4 h-4 text-slate-400 group-hover:text-[#D4AF37] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigateWindow('vault')}
          className="bg-white hover:bg-[#0B111E] group border border-slate-200/90 hover:border-[#0B111E] rounded-xl p-3.5 text-right transition-all flex items-center justify-between cursor-pointer shadow-2xs"
        >
          <div>
            <div className="text-[11px] font-mono-tabular text-[#9A7209] group-hover:text-[#D4AF37]">
              WINDOW 03 · TRADE FINANCE VAULT
            </div>
            <div className="text-xs font-extrabold text-[#0B111E] group-hover:text-white mt-0.5">
              مهندسی ارزی و ۴ مدل تامین مالی
            </div>
          </div>
          <Landmark className="w-4 h-4 text-slate-400 group-hover:text-[#D4AF37] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigateWindow('proforma')}
          className="bg-white hover:bg-[#0B111E] group border border-slate-200/90 hover:border-[#0B111E] rounded-xl p-3.5 text-right transition-all flex items-center justify-between cursor-pointer shadow-2xs"
        >
          <div>
            <div className="text-[11px] font-mono-tabular text-[#9A7209] group-hover:text-[#D4AF37]">
              WINDOW 04 · LIVE PROFORMA GENERATOR
            </div>
            <div className="text-xs font-extrabold text-[#0B111E] group-hover:text-white mt-0.5">
              بورس کالا و صدور زنده پیش‌فاکتور
            </div>
          </div>
          <Layers className="w-4 h-4 text-slate-400 group-hover:text-[#D4AF37] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigateWindow('dealroom')}
          className="bg-white hover:bg-[#0B111E] group border border-slate-200/90 hover:border-[#0B111E] rounded-xl p-3.5 text-right transition-all flex items-center justify-between cursor-pointer shadow-2xs"
        >
          <div>
            <div className="text-[11px] font-mono-tabular text-[#9A7209] group-hover:text-[#D4AF37]">
              WINDOW 05 · EXECUTIVE DEAL ROOM
            </div>
            <div className="text-xs font-extrabold text-[#0B111E] group-hover:text-white mt-0.5">
              کارنامه پروژه‌ها و ثبت رسمی پرونده
            </div>
          </div>
          <ShieldCheck className="w-4 h-4 text-slate-400 group-hover:text-[#D4AF37] shrink-0" />
        </button>
      </div>
    </div>
  );
};
