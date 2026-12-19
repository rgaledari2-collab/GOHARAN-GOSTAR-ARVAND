import React, { useState, useMemo, useEffect } from 'react';
import { SOURCING_CATALOG, SourcingCatalogItem } from '../data/tradingData';
import {
  Search,
  ArrowUpLeft,
  FileCheck,
  Stamp,
  Plus,
  Minus,
} from 'lucide-react';

interface LiveProformaDeskWindowProps {
  initialCatalogId?: string;
  onConfirmProforma: (
    item: SourcingCatalogItem,
    quantity: number,
    incoterm: 'CIF' | 'FOB' | 'DDP',
    totalUsd: number
  ) => void;
}

const BASE_UNIT_PRICES: Record<string, { unitPriceUsd: number; unitName: string; defaultQty: number; step: number }> = {
  'ss-304-316-coils': { unitPriceUsd: 2450, unitName: 'Metric Ton', defaultQty: 25, step: 25 },
  'pp-copolymer-granules': { unitPriceUsd: 1180, unitName: 'Metric Ton', defaultQty: 48, step: 24 },
  'siemens-abb-drives': { unitPriceUsd: 18500, unitName: 'Lot / System', defaultQty: 2, step: 1 },
  'cnc-injection-line': { unitPriceUsd: 145000, unitName: 'Complete Line', defaultQty: 1, step: 1 },
  'titanium-dioxide-rutile': { unitPriceUsd: 2520, unitName: 'Metric Ton', defaultQty: 20, step: 20 },
  'seamless-boiler-tubes': { unitPriceUsd: 1640, unitName: 'Metric Ton', defaultQty: 50, step: 25 },
};

const SECTOR_TABS: { id: SourcingCatalogItem['sector']; label: string }[] = [
  { id: 'all', label: 'همه خطوط' },
  { id: 'metals', label: 'فلزات و آلیاژ' },
  { id: 'petrochemical', label: 'پتروشیمی' },
  { id: 'machinery', label: 'ماشین‌آلات' },
  { id: 'air-express', label: 'ابزار دقیق هوایی' },
];

export const LiveProformaDeskWindow: React.FC<LiveProformaDeskWindowProps> = ({
  initialCatalogId,
  onConfirmProforma,
}) => {
  const [activeSector, setActiveSector] = useState<SourcingCatalogItem['sector']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItemId, setSelectedItemId] = useState<string>(
    initialCatalogId || SOURCING_CATALOG[0].id
  );
  const [selectedIncoterm, setSelectedIncoterm] = useState<'CIF' | 'FOB' | 'DDP'>('CIF');
  const [quantity, setQuantity] = useState<number>(25);

  useEffect(() => {
    if (initialCatalogId) {
      const found = SOURCING_CATALOG.find((i) => i.id === initialCatalogId);
      if (found) {
        setSelectedItemId(found.id);
        setActiveSector('all');
        const meta = BASE_UNIT_PRICES[found.id];
        if (meta) setQuantity(meta.defaultQty);
      }
    }
  }, [initialCatalogId]);

  const filteredCatalog = useMemo(() => {
    return SOURCING_CATALOG.filter((item) => {
      const matchSector = activeSector === 'all' || item.sector === activeSector;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.hsCode.toLowerCase().includes(q) ||
        item.origin.toLowerCase().includes(q);
      return matchSector && matchQuery;
    });
  }, [activeSector, searchQuery]);

  const activeItem = useMemo(
    () => SOURCING_CATALOG.find((i) => i.id === selectedItemId) || SOURCING_CATALOG[0],
    [selectedItemId]
  );

  const priceMeta =
    BASE_UNIT_PRICES[activeItem.id] || {
      unitPriceUsd: 2000,
      unitName: 'Metric Ton',
      defaultQty: 25,
      step: 5,
    };

  const handleSelectItem = (item: SourcingCatalogItem) => {
    setSelectedItemId(item.id);
    const meta = BASE_UNIT_PRICES[item.id];
    if (meta) {
      setQuantity(meta.defaultQty);
    }
    if (item.incotermDefault === 'DDP' || item.incotermDefault === 'FOB') {
      setSelectedIncoterm(item.incotermDefault);
    } else {
      setSelectedIncoterm('CIF');
    }
  };

  const incotermMultiplier =
    selectedIncoterm === 'FOB' ? 0.94 : selectedIncoterm === 'DDP' ? 1.11 : 1.0;

  const adjustedUnitPrice = Math.round(priceMeta.unitPriceUsd * incotermMultiplier);
  const totalProformaUsd = adjustedUnitPrice * quantity;
  const piDocumentNumber = `PI-MOLA-2026-${activeItem.hsCode.slice(0, 4)}-${quantity}`;

  return (
    <div className="h-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Right Column in RTL (7 cols): Interactive Strategic Commodity Exchange */}
      <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-xs">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 mb-4">
            <div>
              <span className="text-[11px] font-mono-tabular font-bold text-[#9A7209] block">
                STRATEGIC COMMODITY DESK · روی هر ردیف کالایی کلیک کنید
              </span>
              <h2 className="font-heading-doran text-lg sm:text-xl font-extrabold text-[#0B111E]">
                میز بورس تامین مواد اولیه و تجهیزات صنعتی
              </h2>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی نام کالا یا کد تعرفه HS..."
                aria-label="جستجوی کالا"
                className="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg pr-9 pl-3 py-2 text-xs text-[#0B111E] placeholder:text-slate-400 focus:outline-none focus:border-[#9A7209]"
              />
            </div>
          </div>

          {/* Sector Filter Tabs */}
          <div
            className="flex items-center gap-1.5 p-1 bg-[#F1F5F9] border border-slate-200 rounded-xl mb-4 overflow-x-auto"
            role="tablist"
            aria-label="فیلتر گروه کالایی"
          >
            {SECTOR_TABS.map((tab) => {
              const isSelected = activeSector === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveSector(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B111E] text-[#D4AF37] shadow-2xs'
                      : 'text-slate-600 hover:text-[#0B111E]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Interactive Commodity List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-0.5">
            {filteredCatalog.map((item) => {
              const isSelected = item.id === activeItem.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectItem(item)}
                  className={`text-right p-4 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B111E] text-white border-[#0B111E] shadow-sm'
                      : 'bg-[#F8FAFC] text-[#0B111E] border-slate-200 hover:border-[#C59B27]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <span className="font-bold text-[#D4AF37]">{item.sectorLabel}</span>
                      <span
                        className={`font-mono-tabular font-semibold ${
                          isSelected ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        HS {item.hsCode}
                      </span>
                    </div>
                    <h3 className="font-heading-doran text-xs sm:text-sm font-extrabold leading-snug mb-2">
                      {item.title}
                    </h3>
                  </div>

                  <div
                    className={`pt-2 border-t text-[11px] flex items-center justify-between ${
                      isSelected
                        ? 'border-white/15 text-slate-300'
                        : 'border-slate-200 text-slate-500'
                    }`}
                  >
                    <span>مبدا: {item.origin}</span>
                    <span className="font-mono-tabular font-bold text-[#D4AF37]">
                      {item.estimatedUnitRange}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Quantity & Incoterm Live Adjuster Bar */}
        <div className="pt-4 mt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-[#F8FAFC] p-3.5 rounded-xl">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-[#0B111E]">مقدار / تناژ درخواستی:</span>
            <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-lg px-2 py-1">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(priceMeta.step, quantity - priceMeta.step))}
                aria-label="کاهش مقدار"
                className="p-1 text-slate-600 hover:text-[#0B111E] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono-tabular font-extrabold text-xs text-[#0B111E] min-w-[75px] text-center">
                {quantity} {priceMeta.unitName}
              </span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + priceMeta.step)}
                aria-label="افزایش مقدار"
                className="p-1 text-slate-600 hover:text-[#0B111E] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#0B111E]">قاعده تحویل پروفرما:</span>
            {(['FOB', 'CIF', 'DDP'] as const).map((inc) => (
              <button
                key={inc}
                type="button"
                onClick={() => setSelectedIncoterm(inc)}
                className={`px-3 py-1 rounded-md text-xs font-mono-tabular font-bold transition-colors cursor-pointer ${
                  selectedIncoterm === inc
                    ? 'bg-[#0B111E] text-[#D4AF37]'
                    : 'bg-white border border-slate-300 text-slate-600 hover:text-[#0B111E]'
                }`}
              >
                {inc}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Left Column in RTL (5 cols): Live Rendered International Proforma Invoice Document */}
      <div className="lg:col-span-5 bg-white border-2 border-[#0B111E] rounded-2xl p-5 sm:p-6 flex flex-col justify-between relative shadow-md">
        <div>
          {/* Official Proforma Document Header */}
          <div className="flex items-start justify-between pb-4 border-b-2 border-[#0B111E] mb-4">
            <div>
              <div className="text-[10px] font-mono-tabular font-bold text-[#9A7209] tracking-wider">
                MOLA INTERNATIONAL TRADING GROUP · DUBAI / TEHRAN
              </div>
              <h3 className="font-heading-doran text-base font-extrabold text-[#0B111E] mt-0.5">
                پیش‌نمایش زنده پیش‌فاکتور (PROFORMA INVOICE)
              </h3>
            </div>
            <div className="text-left font-mono-tabular">
              <div className="text-xs font-bold text-[#0B111E]">{piDocumentNumber}</div>
              <div className="text-[10px] text-slate-500">VALIDITY: 15 DAYS</div>
            </div>
          </div>

          {/* Document Metadata Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5 mb-4">
            <div>
              <span className="text-slate-500 block text-[10px]">COUNTRY OF ORIGIN / PORT</span>
              <span className="font-bold text-[#0B111E]">{activeItem.origin}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">CUSTOMS HS TARIFF CODE</span>
              <span className="font-mono-tabular font-bold text-[#9A7209]">
                {activeItem.hsCode}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">INCOTERM (ICC 2020)</span>
              <span className="font-mono-tabular font-bold text-[#0B111E]">
                {selectedIncoterm} — {activeItem.leadTime}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">INSPECTION & QUALITY</span>
              <span className="font-semibold text-[#0B111E]">SGS Pre-Shipment + MTC 3.1</span>
            </div>
          </div>

          {/* Line Item Specification */}
          <div className="border border-slate-200 rounded-xl p-4 mb-4 space-y-2.5">
            <div className="text-[11px] font-bold text-slate-500">
              شرح فنی کالا و استاندارد تحویل (COMMODITY DESCRIPTION):
            </div>
            <div className="text-sm font-extrabold text-[#0B111E]">{activeItem.title}</div>
            <p className="text-xs text-slate-600 leading-relaxed">{activeItem.specSummary}</p>

            <div className="pt-3 border-t border-slate-200 grid grid-cols-3 gap-2 text-xs font-mono-tabular">
              <div>
                <span className="text-[10px] text-slate-400 block">QUANTITY</span>
                <span className="font-bold text-[#0B111E]">
                  {quantity} {priceMeta.unitName}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">UNIT PRICE ({selectedIncoterm})</span>
                <span className="font-bold text-[#0B111E]">
                  ${adjustedUnitPrice.toLocaleString('en-US')}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">LINE TOTAL</span>
                <span className="font-extrabold text-[#9A7209]">
                  ${totalProformaUsd.toLocaleString('en-US')}
                </span>
              </div>
            </div>
          </div>

          {/* Banking & Stamp Footer inside PI */}
          <div className="bg-[#0B111E] text-white rounded-xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono-tabular text-[#D4AF37] block">
                TOTAL PROFORMA VALUE ({selectedIncoterm})
              </span>
              <span className="text-2xl font-mono-tabular font-extrabold text-white">
                ${totalProformaUsd.toLocaleString('en-US')} USD
              </span>
              <span className="block text-[11px] text-slate-300 mt-0.5">
                قابل تسویه به درهم (AED)، یوان (CNY)، یورو یا ریال (DDP)
              </span>
            </div>
            <div className="flex flex-col items-center text-[#D4AF37] border border-[#D4AF37]/40 rounded-lg px-3 py-2">
              <Stamp className="w-5 h-5 mb-0.5" />
              <span className="text-[9px] font-mono-tabular font-bold">MOLA VERIFIED</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            onConfirmProforma(activeItem, quantity, selectedIncoterm, totalProformaUsd)
          }
          className="mt-4 w-full py-3.5 px-4 rounded-xl bg-[#C59B27] hover:bg-[#B0891E] text-[#0B111E] font-extrabold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <FileCheck className="w-4 h-4 shrink-0" />
          <span>تایید این پیش‌فاکتور و ثبت رسمی در اتاق قرارداد</span>
          <ArrowUpLeft className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </div>
  );
};
