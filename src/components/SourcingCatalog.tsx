import React, { useState, useMemo } from 'react';
import { SOURCING_CATALOG, SourcingCatalogItem } from '../data/tradingData';
import { Search, ArrowUpLeft } from 'lucide-react';

interface SourcingCatalogProps {
  onRequestProforma: (item: SourcingCatalogItem) => void;
}

const SECTOR_FILTERS: { id: SourcingCatalogItem['sector']; label: string }[] = [
  { id: 'all', label: 'همه خطوط تامین' },
  { id: 'metals', label: 'فلزات و آلیاژها' },
  { id: 'petrochemical', label: 'پتروشیمی و پلیمر' },
  { id: 'machinery', label: 'ماشین‌آلات صنعتی' },
  { id: 'air-express', label: 'حمل هوایی و ابزار دقیق' },
];

export const SourcingCatalog: React.FC<SourcingCatalogProps> = ({ onRequestProforma }) => {
  const [activeSector, setActiveSector] = useState<SourcingCatalogItem['sector']>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredItems = useMemo(() => {
    return SOURCING_CATALOG.filter((item) => {
      const matchesSector = activeSector === 'all' || item.sector === activeSector;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.hsCode.toLowerCase().includes(q) ||
        item.origin.toLowerCase().includes(q) ||
        item.specSummary.toLowerCase().includes(q);
      return matchesSector && matchesQuery;
    });
  }, [activeSector, searchQuery]);

  return (
    <section
      id="supply-catalog"
      className="py-20 lg:py-28 border-b border-slate-200/80 bg-white"
    >
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-bold text-[#9A7209] tracking-wide mb-3">
              پورتفولیوی تامین مستقیم از کارخانجات Tier-1 · کدهای تعرفه گمرکی (HS 2026)
            </p>
            <h2 className="font-heading-doran text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B111E] leading-tight max-w-2xl">
              میز تامین کالاهای استراتژیک و خطوط بازرگانی فعال
            </h2>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجوی نام کالا، آلیاژ یا کد تعرفه HS..."
              aria-label="جستجو در کاتالوگ تامین"
              className="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg pr-10 pl-3.5 py-2.5 text-xs text-[#0B111E] placeholder:text-slate-400 focus:outline-none focus:border-[#9A7209] transition-colors"
            />
          </div>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8 pb-6 border-b border-slate-200">
          <div
            className="flex items-center gap-1.5 p-1 bg-[#F1F5F9] border border-slate-200 rounded-lg overflow-x-auto"
            role="tablist"
            aria-label="فیلتر خطوط تامین"
          >
            {SECTOR_FILTERS.map((tab) => {
              const isSelected = activeSector === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveSector(tab.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B111E] text-[#D4AF37] font-bold shadow-xs'
                      : 'text-slate-600 hover:text-[#0B111E]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-slate-500 font-mono-tabular">
            نمایش {filteredItems.length} خط کالایی فعال
          </span>
        </div>

        {/* Catalog Grid */}
        {filteredItems.length === 0 ? (
          <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-10 text-center">
            <p className="text-sm text-slate-600 mb-3">
              موردی منطبق با عبارت جستجو شده در فهرست عمومی یافت نشد.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveSector('all');
                setSearchQuery('');
              }}
              className="px-4 py-2.5 bg-[#0B111E] text-[#D4AF37] text-xs font-bold rounded-lg hover:bg-[#1E293B] transition-colors cursor-pointer"
            >
              نمایش تمام خطوط تامین
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-[#F8FAFC] border border-slate-200/90 hover:border-[#C59B27] rounded-2xl p-6 flex flex-col justify-between transition-all shadow-2xs"
              >
                <div>
                  {/* Quiet 1-line unboxed kicker */}
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-3">
                    <span className="text-[#9A7209] font-bold">{item.sectorLabel}</span>
                    <span>·</span>
                    <span className="font-mono-tabular font-semibold text-[#0B111E]">
                      HS {item.hsCode}
                    </span>
                  </div>

                  <h3 className="font-heading-doran text-base font-extrabold text-[#0B111E] leading-snug mb-3">
                    {item.title}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed mb-5">
                    {item.specSummary}
                  </p>
                </div>

                <div>
                  <div className="py-3.5 border-y border-slate-200 space-y-2 text-xs mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">مبدا بارگیری:</span>
                      <span className="text-[#0B111E] font-semibold">{item.origin}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">حداقل سفارش (MOQ):</span>
                      <span className="text-[#0B111E] font-mono-tabular font-medium">{item.moq}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">قاعده و زمان تحویل:</span>
                      <span className="text-slate-700">
                        <strong className="font-mono-tabular text-[#9A7209]">{item.incotermDefault}</strong> · {item.leadTime}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">بازه نرخ پایه جهانی:</span>
                      <span className="text-[#0B111E] font-mono-tabular font-bold">
                        {item.estimatedUnitRange}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRequestProforma(item)}
                    className="w-full py-2.5 px-4 rounded-lg bg-white hover:bg-[#0B111E] text-[#0B111E] hover:text-[#D4AF37] border border-slate-300 hover:border-[#0B111E] text-xs font-bold transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>درخواست صدور پروفرما (PI)</span>
                    <ArrowUpLeft className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
