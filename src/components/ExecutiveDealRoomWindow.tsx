import React, { useState, useEffect } from 'react';
import { CASE_STUDIES } from '../data/tradingData';
import { RfqPrefillData } from './RfqInquiryDesk';
import {
  CheckCircle2,
  Copy,
  Check,
  RotateCcw,
  Building2,
  Phone,
  Mail,
  Award,
} from 'lucide-react';

interface ExecutiveDealRoomWindowProps {
  prefill: RfqPrefillData | null;
}

interface SubmittedDossier {
  trackingCode: string;
  submittedAt: string;
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  subject: string;
  incoterm: string;
  originHub: string;
  estimatedBudgetUsd: string;
  settlementCurrency: string;
}

export const ExecutiveDealRoomWindow: React.FC<ExecutiveDealRoomWindowProps> = ({
  prefill,
}) => {
  const [selectedCaseId, setSelectedCaseId] = useState<string>(CASE_STUDIES[0].id);

  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('تامین ورق استنلس استیل 304L (HS 7219.33)');
  const [incoterm, setIncoterm] = useState('CIF');
  const [originHub, setOriginHub] = useState('شانگهای / کره‌جنوبی');
  const [estimatedBudgetUsd, setEstimatedBudgetUsd] = useState('$150,000');
  const [settlementCurrency, setSettlementCurrency] = useState('USD / درهم امارات (AED)');
  const [technicalNotes, setTechnicalNotes] = useState('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedDossier, setSubmittedDossier] = useState<SubmittedDossier | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (prefill) {
      setSubject(prefill.subject);
      setIncoterm(prefill.incoterm);
      setOriginHub(prefill.originHub);
      setEstimatedBudgetUsd(prefill.estimatedBudgetUsd);
      setTechnicalNotes(prefill.technicalNotes);
      setSubmittedDossier(null);
      setErrorMessage(null);
    }
  }, [prefill]);

  const activeCase =
    CASE_STUDIES.find((c) => c.id === selectedCaseId) || CASE_STUDIES[0];

  const validateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (companyName.trim().length < 2) {
      setErrorMessage('لطفاً نام رسمی شرکت، کارخانه یا مجموعه تجاری را وارد فرمایید.');
      return;
    }
    if (contactName.trim().length < 3) {
      setErrorMessage('لطفاً نام و سمت درخواست‌کننده را وارد فرمایید.');
      return;
    }
    const cleanPhone = phone.replace(/[\s-]/g, '');
    if (!/^(09\d{9}|0\d{9,10}|\+?\d{10,14})$/.test(cleanPhone)) {
      setErrorMessage('لطفاً شماره موبایل یا تلفن مستقیم معتبر (مانند 09121234567) وارد نمایید.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage('فرمت ایمیل سازمانی وارد شده صحیح نیست.');
      return;
    }
    if (subject.trim().length < 3) {
      setErrorMessage('لطفاً شرح کالا، کد تعرفه یا خدمت مورد نظر را مشخص فرمایید.');
      return;
    }

    const randomDigits = Math.floor(10000 + Math.random() * 90000);
    const trackingCode = `MOLA-RFQ-2026-${randomDigits}`;

    setSubmittedDossier({
      trackingCode,
      submittedAt: new Date().toLocaleDateString('fa-IR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      companyName: companyName.trim(),
      contactName: contactName.trim(),
      phone: cleanPhone,
      email: email.trim() || 'ثبت نشده',
      subject: subject.trim(),
      incoterm,
      originHub,
      estimatedBudgetUsd,
      settlementCurrency,
    });
  };

  const handleCopyTracking = () => {
    if (!submittedDossier) return;
    navigator.clipboard?.writeText(submittedDossier.trackingCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="h-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Right Column in RTL (5 cols): Interactive Case Study Vault & Executive Offices */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-4">
        {/* Interactive Case Studies Box */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 flex-1 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <span className="text-[10px] font-mono-tabular font-bold text-[#9A7209] block">
                  VERIFIED CASE DOSSIERS · کارنامه اجرایی
                </span>
                <h2 className="font-heading-doran text-base font-extrabold text-[#0B111E]">
                  پروژه‌های کلان تحویل‌شده (کلیک کنید)
                </h2>
              </div>
              <Award className="w-5 h-5 text-[#9A7209]" />
            </div>

            {/* 3 Case Study Selector Tabs */}
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F1F5F9] border border-slate-200 rounded-xl mb-4">
              {CASE_STUDIES.map((cs) => {
                const isSelected = cs.id === selectedCaseId;
                return (
                  <button
                    key={cs.id}
                    type="button"
                    onClick={() => setSelectedCaseId(cs.id)}
                    className={`py-2 px-2 rounded-lg text-[11px] font-mono-tabular font-bold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#0B111E] text-[#D4AF37] shadow-2xs'
                        : 'text-slate-600 hover:text-[#0B111E]'
                    }`}
                  >
                    {cs.projectCode}
                  </button>
                );
              })}
            </div>

            {/* Active Case Study Display */}
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-2xl font-extrabold text-[#9A7209] font-mono-tabular">
                  {activeCase.primaryMetric}
                </span>
                <span className="text-xs font-mono-tabular font-bold text-[#0B111E]">
                  ارزش: {activeCase.contractValue}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">{activeCase.metricContext}</p>

              <h3 className="font-heading-doran text-sm font-extrabold text-[#0B111E] leading-snug">
                {activeCase.title}
              </h3>

              <p className="text-xs text-slate-600 leading-relaxed">
                {activeCase.challengeAndOutcome}
              </p>

              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5 mt-2">
                <blockquote className="text-[11px] text-slate-700 italic leading-relaxed mb-2">
                  {activeCase.testimonialQuote}
                </blockquote>
                <div className="text-[11px] font-bold text-[#0B111E]">
                  {activeCase.clientName} ·{' '}
                  <span className="font-normal text-slate-500">
                    {activeCase.clientRole} ({activeCase.clientOrganization})
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 mt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
            <span>مسیر: {activeCase.route}</span>
            <span className="font-mono-tabular font-bold text-[#0B111E]">
              {activeCase.incoterm}
            </span>
          </div>
        </div>

        {/* Direct Headquarters Contact Box */}
        <div className="bg-[#0B111E] text-white rounded-2xl p-5 space-y-2.5 text-xs shadow-sm">
          <div className="flex items-center justify-between text-[#D4AF37] font-bold">
            <span className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4" />
              دفتر مرکزی تهران و هاب‌های برون‌مرزی
            </span>
            <span className="font-mono-tabular text-[11px]">VIP DESK</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            تهران، بلوار آفریقا (جردن)، برج تجارت بین‌الملل مَلا، طبقه ۱۴ · دفاتر فعال در جبل‌علی دبی، شانگهای، استانبول و بندر شهید رجایی
          </p>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between font-mono-tabular text-xs text-[#D4AF37]">
            <span className="flex items-center gap-1.5" dir="ltr">
              <Phone className="w-3.5 h-3.5" />
              +98 (21) 8864 9200
            </span>
            <span className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              desk@molatrading.com
            </span>
          </div>
        </div>
      </div>

      {/* Left Column in RTL (7 cols): Validated Executive Deal Room Form */}
      <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 flex flex-col justify-between shadow-xs">
        {submittedDossier ? (
          <div className="space-y-5 my-auto">
            <div className="flex items-start gap-3 pb-4 border-b border-slate-200">
              <CheckCircle2 className="w-6 h-6 text-[#9A7209] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-heading-doran text-lg font-extrabold text-[#0B111E]">
                  پرونده رسمی استعلام و قرارداد شما در دبیرخانه مَلا ثبت شد
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  کارشناسان مهندسی خرید و ترخیص ظرف ۴ ساعت کاری پیش‌فاکتور رسمی را ارسال خواهند کرد · {submittedDossier.submittedAt}
                </p>
              </div>
            </div>

            <div className="bg-[#0B111E] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs text-slate-300 block mb-1">
                  کد رهگیری پرونده بازرگانی (Dossier Reference):
                </span>
                <span className="text-xl font-mono-tabular font-bold text-[#D4AF37]">
                  {submittedDossier.trackingCode}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyTracking}
                className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white flex items-center gap-2 transition-colors cursor-pointer"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-4 h-4 text-[#D4AF37]" />
                    <span>کپی شد</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-200" />
                    <span>کپی کد رهگیری</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl p-4">
              <div>
                <span className="text-slate-500 block mb-0.5">شخص حقوقی / شرکت:</span>
                <span className="text-[#0B111E] font-bold">{submittedDossier.companyName}</span>
              </div>
              <div>
                <span className="text-slate-500 block mb-0.5">درخواست‌کننده و تماس:</span>
                <span className="text-[#0B111E] font-bold">
                  {submittedDossier.contactName} ({submittedDossier.phone})
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-500 block mb-0.5">محموله / موضوع پرونده:</span>
                <span className="text-[#9A7209] font-bold">{submittedDossier.subject}</span>
              </div>
              <div>
                <span className="text-slate-500 block mb-0.5">قاعده اینکوترمز و مبدا:</span>
                <span className="text-[#0B111E] font-mono-tabular font-semibold">
                  {submittedDossier.incoterm} · {submittedDossier.originHub}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block mb-0.5">حجم برآوردی و ارز تسویه:</span>
                <span className="text-[#0B111E] font-mono-tabular font-semibold">
                  {submittedDossier.estimatedBudgetUsd} · {submittedDossier.settlementCurrency}
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSubmittedDossier(null)}
                className="px-4 py-2.5 rounded-lg border border-slate-300 hover:border-[#0B111E] text-xs font-bold text-[#0B111E] flex items-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>ثبت پرونده جدید دیگر</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={validateAndSubmit} className="space-y-4" noValidate>
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-[11px] font-mono-tabular font-bold text-[#9A7209] block">
                  EXECUTIVE DEAL ROOM · پذیرش سفارشات و صدور پروفرما
                </span>
                <h3 className="font-heading-doran text-base sm:text-lg font-extrabold text-[#0B111E]">
                  ثبت رسمی مشخصات محموله و درخواست قرارداد
                </h3>
              </div>
              {prefill && (
                <span className="text-xs font-bold text-[#9A7209]">
                  اطلاعات پنجره قبلی جایگذاری شد
                </span>
              )}
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-300 text-xs font-medium text-red-800"
              >
                {errorMessage}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="deal-company" className="block text-xs font-bold text-[#0B111E] mb-1">
                  نام شرکت / واحد صنعتی <span className="text-[#9A7209]">*</span>
                </label>
                <input
                  id="deal-company"
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="مثلاً: صنایع فولاد و تجهیزات پارس"
                  className="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg px-3 py-2 text-xs text-[#0B111E] focus:outline-none focus:border-[#9A7209]"
                />
              </div>

              <div>
                <label htmlFor="deal-contact" className="block text-xs font-bold text-[#0B111E] mb-1">
                  نام و سمت درخواست‌کننده <span className="text-[#9A7209]">*</span>
                </label>
                <input
                  id="deal-contact"
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="مثلاً: مهندس علوی - مدیر بازرگانی خارجی"
                  className="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg px-3 py-2 text-xs text-[#0B111E] focus:outline-none focus:border-[#9A7209]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="deal-phone" className="block text-xs font-bold text-[#0B111E] mb-1">
                  شماره موبایل یا خط مستقیم <span className="text-[#9A7209]">*</span>
                </label>
                <input
                  id="deal-phone"
                  type="tel"
                  dir="ltr"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09121234567"
                  className="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg px-3 py-2 text-xs text-[#0B111E] font-mono-tabular text-right focus:outline-none focus:border-[#9A7209]"
                />
              </div>

              <div>
                <label htmlFor="deal-email" className="block text-xs font-bold text-[#0B111E] mb-1">
                  ایمیل سازمانی (جهت دریافت رسمی PI)
                </label>
                <input
                  id="deal-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="procurement@company.ir"
                  className="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg px-3 py-2 text-xs text-[#0B111E] font-mono-tabular text-right focus:outline-none focus:border-[#9A7209]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="deal-subject" className="block text-xs font-bold text-[#0B111E] mb-1">
                شرح کالا، مدل همکاری یا کد تعرفه (HS Code) <span className="text-[#9A7209]">*</span>
              </label>
              <input
                id="deal-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-[#0B111E] focus:outline-none focus:border-[#9A7209]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label htmlFor="deal-incoterm" className="block text-xs font-bold text-[#0B111E] mb-1">
                  قاعده تحویل
                </label>
                <select
                  id="deal-incoterm"
                  value={incoterm}
                  onChange={(e) => setIncoterm(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg px-3 py-2 text-xs text-[#0B111E] font-mono-tabular font-bold focus:outline-none focus:border-[#9A7209]"
                >
                  <option value="CIF">CIF (بندر مقصد)</option>
                  <option value="FOB">FOB (عرشه مبدا)</option>
                  <option value="DDP">DDP (درب کارخانه)</option>
                  <option value="CFR">CFR (بهای کالا و حمل)</option>
                  <option value="DAP">DAP (پایانه مقصد)</option>
                  <option value="EXW">EXW (درب کارخانه مبدا)</option>
                </select>
              </div>

              <div>
                <label htmlFor="deal-budget" className="block text-xs font-bold text-[#0B111E] mb-1">
                  ارزش تقریبی سفارش
                </label>
                <input
                  id="deal-budget"
                  type="text"
                  value={estimatedBudgetUsd}
                  onChange={(e) => setEstimatedBudgetUsd(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg px-3 py-2 text-xs text-[#0B111E] font-mono-tabular font-bold focus:outline-none focus:border-[#9A7209]"
                />
              </div>

              <div>
                <label htmlFor="deal-currency" className="block text-xs font-bold text-[#0B111E] mb-1">
                  ارز تسویه ترجیحی
                </label>
                <select
                  id="deal-currency"
                  value={settlementCurrency}
                  onChange={(e) => setSettlementCurrency(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg px-3 py-2 text-xs text-[#0B111E] font-medium focus:outline-none focus:border-[#9A7209]"
                >
                  <option value="USD / درهم امارات (AED)">دلار / درهم امارات (AED)</option>
                  <option value="EUR (حواله یورویی SEPA)">یورو (حواله SEPA اروپا)</option>
                  <option value="CNY (یوان چین مستقیم)">یوان چین (CNY مستقیم)</option>
                  <option value="ریالی (تحویل DDP درب کارخانه)">ریالی (تحویل DDP کارخانه)</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="deal-notes" className="block text-xs font-bold text-[#0B111E] mb-1">
                جزئیات فنی، شرایط بازرسی (SGS) یا گمرک ترجیحی مقصد
              </label>
              <textarea
                id="deal-notes"
                rows={2}
                value={technicalNotes}
                onChange={(e) => setTechnicalNotes(e.target.value)}
                className="w-full bg-[#F8FAFC] border border-slate-300 rounded-lg px-3 py-2 text-xs text-[#0B111E] focus:outline-none focus:border-[#9A7209]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-xl bg-[#0B111E] hover:bg-[#1E293B] text-[#D4AF37] font-extrabold text-xs transition-colors cursor-pointer"
            >
              ثبت نهایی پرونده و صدور کد رهگیری بازرگانی
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
