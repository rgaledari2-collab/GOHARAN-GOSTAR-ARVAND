import React from 'react';
import { CASE_STUDIES } from '../data/tradingData';

export const CaseStudiesProof: React.FC = () => {
  return (
    <section
      id="case-studies"
      className="py-20 lg:py-28 border-b border-slate-200/80 bg-[#F8FAFC]"
    >
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs font-bold text-[#9A7209] tracking-wide mb-3">
              مستندات اجرایی و شواهد کمی · کارنامه پروژه‌های تحویل‌شده
            </p>
            <h2 className="font-heading-doran text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B111E] leading-tight max-w-2xl">
              نتایج ملموس مهندسی خرید و ترخیص در صنایع بزرگ کشور
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md leading-relaxed">
            نمونه‌ای از پرونده‌های کلان تامین، چارتر هوایی و تهاتر ارزی که با کاهش مستقیم بهای تمام‌شده و حذف رسوب کالا در بنادر به سرانجام رسیده‌اند.
          </p>
        </div>

        {/* 3 Case Study Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {CASE_STUDIES.map((study) => (
            <article
              key={study.id}
              className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-2xs"
            >
              <div>
                {/* Clean unboxed inline metadata header */}
                <div className="flex items-center justify-between text-xs text-slate-500 pb-4 mb-5 border-b border-slate-200">
                  <span className="font-semibold text-[#0B111E]">{study.industry}</span>
                  <span className="font-mono-tabular text-slate-600">
                    {study.projectCode} · {study.incoterm}
                  </span>
                </div>

                {/* Quantified Primary Metric */}
                <div className="mb-5">
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#9A7209] font-mono-tabular mb-1">
                    {study.primaryMetric}
                  </div>
                  <p className="text-xs text-slate-500">
                    {study.metricContext}
                  </p>
                </div>

                <h3 className="font-heading-doran text-lg font-extrabold text-[#0B111E] leading-snug mb-3">
                  {study.title}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed mb-6">
                  {study.challengeAndOutcome}
                </p>
              </div>

              <div>
                {/* Route & Contract Value Metadata */}
                <div className="py-3.5 border-y border-slate-200 text-xs space-y-1.5 mb-5 bg-[#F8FAFC] px-3.5 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">ارزش کل پرونده:</span>
                    <span className="font-mono-tabular font-extrabold text-[#0B111E]">
                      {study.contractValue}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">مسیر لجستیکی:</span>
                    <span className="text-slate-800 font-medium">{study.route}</span>
                  </div>
                </div>

                {/* Attributable Executive Testimonial */}
                <blockquote className="text-xs text-slate-700 italic leading-relaxed mb-4">
                  {study.testimonialQuote}
                </blockquote>
                <div className="text-xs">
                  <div className="font-bold text-[#0B111E]">{study.clientName}</div>
                  <div className="text-slate-500 mt-0.5">
                    {study.clientRole} · {study.clientOrganization}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
