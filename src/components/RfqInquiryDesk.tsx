import React, { useState, useEffect } from 'react';
import { CheckCircle2, Copy, Check, RotateCcw, Building2, Phone, Mail, Globe } from 'lucide-react';

export interface RfqPrefillData {
  subject: string;
  incoterm: string;
  originHub: string;
  estimatedBudgetUsd: string;
  technicalNotes: string;
}

interface RfqInquiryDeskProps {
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

export const RfqInquiryDesk: React.FC<RfqInquiryDeskProps> = ({ prefill }) => {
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
    <section
      id="rfq-desk"
      className="py-20 lg:py-28 border-b border-slate-200/80 bg-white"
    >
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Right Column in RTL (5 cols): Direct Executive Channels & Offices */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-xs font-bold text-[#9A7209] tracking-wide mb-3">
                میز پذیرش سفارشات کلان و صدور پروفرما · پاسخگویی ظرف ۴ ساعت کاری
              </p>
              <h2 className="font-heading-doran text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B111E] leading-tight mb-4">
                ثبت استعلام رسمی بازرگانی (RFQ) و رزرو جلسه تخصصی
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                مشخصات فنی محموله، پارت‌نامبر یا کد تعرفه (HS Code) مورد نظر خود را ثبت کنید. کارشناسان مهندسی خرید و حق‌العمل‌کاران رسمی گمرک مَلا پس از بررسی، پیش‌فاکتور رسمی (PI) و جدول زمان‌بندی حمل و ترخیص را ارسال می‌کنند.
              </p>
            </div>

            {/* Regional Offices Directory */}
            <div className="bg-[#F8FAFC] border border-slate-200/90 rounded-2xl p-6 space-y-5">
              <h3 className="font-heading-doran text-sm font-extrabold text-[#0B111E] pb-3 border-b border-slate-200">
                دفاتر عملیاتی و هاب‌های تجاری هلدینگ مَلا
              </h3>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <Building2 className="w-4 h-4 text-[#9A7209] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[#0B111E]">دفتر مرکزی تهران</div>
                    <div className="text-slate-600 mt-0.5 leading-relaxed">
                      بلوار آفریقا (جردن)، بالاتر از چهارراه جهان‌کودک، برج تجارت بین‌الملل مَلا، طبقه ۱۴ (دپارتمان بازرگانی خارجی و ارزی)
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Globe className="w-4 h-4 text-[#9A7209] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[#0B111E]">دفاتر منطقه‌ای و انبارهای باندد</div>
                    <div className="text-slate-600 mt-0.5 leading-relaxed">
                      دبی (منطقه آزاد جبل‌علی و Business Bay) · شانگهای (Pudong New Area) · استانبول (Levent) · بندرعباس (مجتمع بندری شهید رجایی)
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 text-[#0B111E] font-semibold">
                    <Phone className="w-4 h-4 text-[#9A7209] shrink-0" />
                    <span className="font-mono-tabular" dir="ltr">+98 (21) 8864 9200</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#0B111E] font-semibold">
                    <Mail className="w-4 h-4 text-[#9A7209] shrink-0" />
                    <span className="font-mono-tabular">desk@molatrading.com</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Left Column in RTL (7 cols): Interactive Validated Form or Confirmation Dossier */}
          <div className="lg:col-span-7 bg-[#F8FAFC] border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs">
            {submittedDossier ? (
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-[#9A7209] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-heading-doran text-lg font-extrabold text-[#0B111E]">
                        پرونده استعلام بازرگانی شما با موفقیت ثبت شد
                      </h3>
                      <p className="text-xs text-slate-600 mt-1">
                        پرونده به دپارتمان مهندسی خرید و ترخیص ارجاع گردید · تاریخ ثبت: {submittedDossier.submittedAt}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tracking Code Box */}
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
                    className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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

                {/* Summary Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-white border border-slate-200 rounded-xl p-4">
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
                    <span className="text-slate-500 block mb-0.5">محموله / موضوع استعلام:</span>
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

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSubmittedDossier(null)}
                    className="px-4 py-2.5 rounded-lg border border-slate-300 hover:border-[#0B111E] text-xs font-bold text-[#0B111E] flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>ثبت استعلام جدید دیگر</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={validateAndSubmit} className="space-y-5" noValidate>
                <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                  <h3 className="font-heading-doran text-base font-extrabold text-[#0B111E]">
                    فرم مشخصات محموله و درخواست پیش‌فاکتور (Proforma Invoice)
                  </h3>
                  {prefill && (
                    <span className="text-xs font-bold text-[#9A7209]">
                      اطلاعات انتخابی شما جایگذاری شد
                    </span>
                  )}
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-red-50 border border-red-300 text-xs font-medium text-red-800"
                  >
                    {errorMessage}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="rfq-company" className="block text-xs font-bold text-[#0B111E] mb-1.5">
                      نام شرکت / واحد صنعتی <span className="text-[#9A7209]">*</span>
                    </label>
                    <input
                      id="rfq-company"
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="مثلاً: صنایع فولاد و تجهیزات پارس"
                      className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs text-[#0B111E] placeholder:text-slate-400 focus:outline-none focus:border-[#9A7209]"
                    />
                  </div>

                  <div>
                    <label htmlFor="rfq-contact" className="block text-xs font-bold text-[#0B111E] mb-1.5">
                      نام و سمت درخواست‌کننده <span className="text-[#9A7209]">*</span>
                    </label>
                    <input
                      id="rfq-contact"
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="مثلاً: مهندس علوی - مدیر بازرگانی خارجی"
                      className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs text-[#0B111E] placeholder:text-slate-400 focus:outline-none focus:border-[#9A7209]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="rfq-phone" className="block text-xs font-bold text-[#0B111E] mb-1.5">
                      شماره موبایل یا خط مستقیم <span className="text-[#9A7209]">*</span>
                    </label>
                    <input
                      id="rfq-phone"
                      type="tel"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="09121234567"
                      className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs text-[#0B111E] font-mono-tabular text-right placeholder:text-slate-400 focus:outline-none focus:border-[#9A7209]"
                    />
                  </div>

                  <div>
                    <label htmlFor="rfq-email" className="block text-xs font-bold text-[#0B111E] mb-1.5">
                      ایمیل سازمانی (جهت ارسال رسمی PI)
                    </label>
                    <input
                      id="rfq-email"
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="procurement@company.ir"
                      className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs text-[#0B111E] font-mono-tabular text-right placeholder:text-slate-400 focus:outline-none focus:border-[#9A7209]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="rfq-subject" className="block text-xs font-bold text-[#0B111E] mb-1.5">
                    شرح کالا، گرید فنی یا کد تعرفه گمرکی (HS Code) <span className="text-[#9A7209]">*</span>
                  </label>
                  <input
                    id="rfq-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs font-medium text-[#0B111E] focus:outline-none focus:border-[#9A7209]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="rfq-incoterm" className="block text-xs font-bold text-[#0B111E] mb-1.5">
                      قاعده تحویل (Incoterm)
                    </label>
                    <select
                      id="rfq-incoterm"
                      value={incoterm}
                      onChange={(e) => setIncoterm(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-xs text-[#0B111E] font-mono-tabular font-semibold focus:outline-none focus:border-[#9A7209]"
                    >
                      <option value="CIF">CIF (بندر مقصد)</option>
                      <option value="FOB">FOB (عرشه کشتی مبدا)</option>
                      <option value="DDP">DDP (تحویل درب کارخانه)</option>
                      <option value="CFR">CFR (بهای کالا و حمل)</option>
                      <option value="DAP">DAP (پایانه مقصد)</option>
                      <option value="EXW">EXW (درب کارخانه مبدا)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="rfq-budget" className="block text-xs font-bold text-[#0B111E] mb-1.5">
                      ارزش تقریبی سفارش
                    </label>
                    <input
                      id="rfq-budget"
                      type="text"
                      value={estimatedBudgetUsd}
                      onChange={(e) => setEstimatedBudgetUsd(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-xs text-[#0B111E] font-mono-tabular font-semibold focus:outline-none focus:border-[#9A7209]"
                    />
                  </div>

                  <div>
                    <label htmlFor="rfq-currency" className="block text-xs font-bold text-[#0B111E] mb-1.5">
                      ارز تسویه ترجیحی
                    </label>
                    <select
                      id="rfq-currency"
                      value={settlementCurrency}
                      onChange={(e) => setSettlementCurrency(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-xs text-[#0B111E] font-medium focus:outline-none focus:border-[#9A7209]"
                    >
                      <option value="USD / درهم امارات (AED)">دلار / درهم امارات (AED)</option>
                      <option value="EUR (حواله یورویی SEPA)">یورو (حواله SEPA اروپا)</option>
                      <option value="CNY (یوان چین مستقیم)">یوان چین (CNY مستقیم)</option>
                      <option value="ریالی (تحویل DDP درب کارخانه)">ریالی (تحویل DDP کارخانه)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="rfq-notes" className="block text-xs font-bold text-[#0B111E] mb-1.5">
                    ملاحظات فنی، تناژ دقیق یا شرایط بازرسی مورد نیاز (SGS / COI)
                  </label>
                  <textarea
                    id="rfq-notes"
                    rows={3}
                    value={technicalNotes}
                    onChange={(e) => setTechnicalNotes(e.target.value)}
                    placeholder="جزئیات بسته‌بندی، گواهی آنالیز مورد نیاز یا گمرک ترجیحی مقصد (شهید رجایی / فرودگاه امام / بازرگان)..."
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs text-[#0B111E] placeholder:text-slate-400 focus:outline-none focus:border-[#9A7209]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-lg bg-[#0B111E] hover:bg-[#1E293B] text-[#D4AF37] font-bold text-xs transition-colors cursor-pointer"
                >
                  ثبت رسمی استعلام و دریافت پیش‌فاکتور (PI)
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
