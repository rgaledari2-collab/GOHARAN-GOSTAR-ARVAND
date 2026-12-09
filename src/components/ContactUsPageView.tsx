import React, { useState } from 'react';
import {
  SiteConfig,
  SiteLanguage,
  submitContactMessageToWordPress,
} from '../config/siteConfig';
import { TradeHouseRoute } from './TradeHouseHeader';
import {
  Mail,
  Phone,
  MapPin,
  Check,
  Copy,
  Send,
  ExternalLink,
  ShieldCheck,
  ClipboardList,
  AlertCircle,
  Clock,
} from 'lucide-react';

interface ContactUsPageViewProps {
  siteConfig: SiteConfig;
  language: SiteLanguage;
  onNavigate: (route: TradeHouseRoute) => void;
}

const WhatsAppBrandIcon: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
    <path
      fill="currentColor"
      d="M16.01 3.2C8.96 3.2 3.22 8.93 3.22 15.98c0 2.26.6 4.46 1.73 6.4L3.1 29.1l6.89-1.8a12.74 12.74 0 0 0 6.02 1.53h.01c7.05 0 12.79-5.73 12.79-12.78 0-3.42-1.33-6.63-3.75-9.05A12.72 12.72 0 0 0 16.01 3.2Zm0 23.47h-.01a10.6 10.6 0 0 1-5.41-1.48l-.39-.23-4.09 1.07 1.09-3.99-.25-.4a10.58 10.58 0 0 1-1.62-5.65c0-5.87 4.78-10.64 10.67-10.64 2.85 0 5.52 1.11 7.53 3.12a10.58 10.58 0 0 1 3.12 7.53c0 5.88-4.78 10.67-10.64 10.67Zm5.84-7.98c-.32-.16-1.9-.94-2.19-1.05-.3-.1-.51-.16-.72.16-.22.32-.83 1.05-1.02 1.26-.19.22-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.1-.22.05-.4-.03-.56-.08-.16-.72-1.74-.99-2.38-.26-.63-.53-.54-.72-.55l-.62-.01c-.21 0-.56.08-.85.4-.3.32-1.12 1.1-1.12 2.67s1.15 3.1 1.31 3.32c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.67.77.24 1.46.21 2.02.13.61-.09 1.9-.78 2.16-1.53.27-.75.27-1.39.19-1.53-.08-.13-.29-.21-.61-.37Z"
    />
  </svg>
);

const InstagramBrandIcon: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
    <rect
      x="4.2"
      y="4.2"
      width="23.6"
      height="23.6"
      rx="6.6"
      stroke="currentColor"
      strokeWidth="2.4"
    />
    <circle cx="16" cy="16" r="5.6" stroke="currentColor" strokeWidth="2.4" />
    <circle cx="22.8" cy="9.2" r="1.55" fill="currentColor" />
  </svg>
);

export const ContactUsPageView: React.FC<ContactUsPageViewProps> = ({
  siteConfig,
  language,
  onNavigate,
}) => {
  const isEn = language !== 'fa';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [submittedState, setSubmittedState] = useState<{
    referenceId: string;
    viaWordPress: boolean;
    mailtoHref: string;
  } | null>(null);

  const companyEmail = siteConfig.contact.email || 'info@goharanpars.com';
  const whatsappUrl = siteConfig.contact.whatsappUrl || 'https://wa.me/989120000000';
  const whatsappDisplay = siteConfig.contact.whatsappDisplay || '+98 912 000 0000';
  const instagramUrl =
    siteConfig.contact.instagramUrl || 'https://instagram.com/goharanparsarvand';
  const instagramHandle = siteConfig.contact.instagramHandle || '@goharanparsarvand';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(companyEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // fallback ignored
    }
  };

  const buildMailtoHref = (senderName: string, senderEmail: string, bodyText: string) => {
    const subject = encodeURIComponent(
      isEn
        ? `Website Inquiry from ${senderName}`
        : `پیام جدید از وب‌سایت گوهران پارس اروند — ${senderName}`
    );
    const body = encodeURIComponent(
      `${isEn ? 'Name' : 'نام'}: ${senderName}\n${isEn ? 'Email' : 'ایمیل'}: ${senderEmail}\n\n${bodyText}`
    );
    return `mailto:${companyEmail}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setErrorMsg(isEn ? 'Please enter your name.' : 'لطفاً نام و نام خانوادگی خود را وارد کنید.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg(
        isEn ? 'Please enter a valid email address.' : 'لطفاً یک نشانی ایمیل معتبر وارد کنید.'
      );
      return;
    }
    if (trimmedMessage.length < 6) {
      setErrorMsg(
        isEn
          ? 'Please write a brief message so our team can assist you.'
          : 'لطفاً متن پیام خود را (حداقل ۶ کاراکتر) وارد نمایید.'
      );
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg(
        isEn
          ? 'Please accept the general terms and conditions before submitting.'
          : 'لطفاً پیش از ارسال، تیک پذیرش قوانین و شرایط عمومی را فعال نمایید.'
      );
      return;
    }

    setSubmitting(true);
    const mailtoHref = buildMailtoHref(trimmedName, trimmedEmail, trimmedMessage);

    const result = await submitContactMessageToWordPress({
      name: trimmedName,
      email: trimmedEmail,
      message: trimmedMessage,
      acceptedTerms,
      recipientEmail: companyEmail,
      language,
    });

    const fallbackRef = `GPA-MSG-${Math.floor(100000 + Math.random() * 899999)}`;
    setSubmittedState({
      referenceId: result.referenceId || fallbackRef,
      viaWordPress: result.viaWordPress,
      mailtoHref,
    });
    setSubmitting(false);
    setName('');
    setEmail('');
    setMessage('');
    setAcceptedTerms(false);
  };

  return (
    <div className="min-h-[82vh] bg-[#FAF9F6] text-[#0E1724]">
      {/* نوار هدر رسمی صفحه تماس با ما */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#08111C] via-[#0C192A] to-[#102136] text-white border-b border-[#DDB47B]/30">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, rgba(221,180,123,0.35), transparent 55%), radial-gradient(circle at 80% 80%, rgba(221,180,123,0.22), transparent 50%)',
          }}
        />
        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
          <div className="max-w-2xl space-y-3">
            <div className="font-mono-index text-[11px] uppercase tracking-[0.22em] text-[#DDB47B] font-bold">
              {isEn ? 'GOHARAN PARS ARVAND • DIRECT CONCIERGE' : 'گوهران پارس اروند • ارتباط مستقیم'}
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
              {isEn ? 'Contact Us' : 'تماس با ما'}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {isEn
                ? 'Connect directly with our gemstone specialists via WhatsApp, Instagram, or send a direct email message to our official corporate desk.'
                : 'از طریق واتساپ، اینستاگرام یا فرم ارسال ایمیل زیر مستقیماً با کارشناسان گوهران پارس اروند در ارتباط باشید.'}
            </p>
          </div>
        </div>
      </section>

      {/* بدنه اصلی: آیکون‌های برجسته واتساپ و اینستاگرام در بالا + فرم SEND A MESSAGE مطابق طرح ارسالی */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
        {/* ردیف اول: آیکون واتساپ و آیکون اینستاگرام (برجسته و مستقیم مطابق تصویر ارسالی کاربر) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-10">
          {/* کارت واتساپ */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-white border border-[#0E1724]/12 hover:border-[#25D366] shadow-[0_12px_34px_-16px_rgba(8,17,28,0.18)] hover:shadow-[0_18px_40px_-14px_rgba(37,211,102,0.28)] transition-all duration-300"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#25D366]/12 text-[#128C7E] group-hover:bg-[#25D366] group-hover:text-white flex items-center justify-center shrink-0 transition-colors duration-300 shadow-inner">
                <WhatsAppBrandIcon className="w-8 h-8 sm:w-9 sm:h-9" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-[#128C7E]">
                  {isEn ? 'WhatsApp Direct' : 'ارتباط مستقیم واتساپ'}
                </div>
                <div className="text-lg sm:text-xl font-black text-[#08111C] group-hover:text-[#128C7E] transition-colors">
                  {isEn ? 'WhatsApp' : 'واتساپ گوهران پارس'}
                </div>
                <div className="font-mono-index text-xs sm:text-sm text-slate-600 dir-ltr text-start">
                  {whatsappDisplay}
                </div>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#FAF9F6] group-hover:bg-[#25D366] text-[#08111C] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
              <ExternalLink className="w-4 h-4" />
            </div>
          </a>

          {/* کارت اینستاگرام */}
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-white border border-[#0E1724]/12 hover:border-[#C13584] shadow-[0_12px_34px_-16px_rgba(8,17,28,0.18)] hover:shadow-[0_18px_40px_-14px_rgba(193,53,132,0.28)] transition-all duration-300"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-[#F58529]/15 via-[#DD2A7B]/15 to-[#8134AF]/15 text-[#C13584] group-hover:from-[#F58529] group-hover:via-[#DD2A7B] group-hover:to-[#8134AF] group-hover:text-white flex items-center justify-center shrink-0 transition-all duration-300 shadow-inner">
                <InstagramBrandIcon className="w-8 h-8 sm:w-9 sm:h-9" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-[#C13584]">
                  {isEn ? 'Instagram Official' : 'صفحه رسمی اینستاگرام'}
                </div>
                <div className="text-lg sm:text-xl font-black text-[#08111C] group-hover:text-[#C13584] transition-colors">
                  {isEn ? 'Instagram' : 'اینستاگرام گوهران پارس'}
                </div>
                <div className="font-mono-index text-xs sm:text-sm text-slate-600 dir-ltr text-start">
                  {instagramHandle}
                </div>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#FAF9F6] group-hover:bg-[#C13584] text-[#08111C] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
              <ExternalLink className="w-4 h-4" />
            </div>
          </a>
        </div>

        {/* ردیف دوم: فرم رسمی SEND A MESSAGE (سمت اصلی) + کارت ایمیل info@ و اطلاعات تماس شرکت */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ستون اصلی (۷ ستون): فرم SEND A MESSAGE دقیقاً مطابق اسکرین‌شات ارسالی */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#0E1724]/12 shadow-[0_20px_50px_-24px_rgba(8,17,28,0.22)] p-6 sm:p-10">
            <div className="mb-8">
              <h2 className="text-xl sm:text-2xl font-black tracking-wide text-[#08111C] uppercase">
                {isEn ? 'SEND A MESSAGE' : 'ارسال پیام (SEND A MESSAGE)'}
              </h2>
              <div className="w-12 h-0.5 bg-[#08111C] mt-3" />
              <p className="text-xs sm:text-sm text-slate-500 mt-3 leading-relaxed">
                {isEn
                  ? `Messages submitted here are routed directly to our official corporate mailbox (${companyEmail}).`
                  : `پیام‌های ثبت‌شده در این فرم مستقیماً به نشانی ایمیل رسمی شرکت (${companyEmail}) ارسال و در سیستم وردپرس ثبت می‌شوند.`}
              </p>
            </div>

            {submittedState ? (
              <div className="rounded-2xl bg-[#08111C] text-white p-6 sm:p-8 space-y-5 border border-[#DDB47B]/40">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#DDB47B] text-[#08111C] flex items-center justify-center shrink-0">
                    <Check className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-black text-[#DDB47B]">
                      {isEn ? 'Your message has been registered' : 'پیام شما با موفقیت ثبت شد'}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {submittedState.viaWordPress
                        ? isEn
                          ? `Your message has been securely delivered to our official desk (${companyEmail}). A gemological specialist will respond shortly.`
                          : `پیام شما با موفقیت به دبیرخانه رسمی مجموعه (${companyEmail}) ارسال شد. کارشناسان ما در کوتاه‌ترین زمان پاسخ خواهند داد.`
                        : isEn
                          ? `Your inquiry has been logged under the reference code below. You may also open your email client directly if you wish to attach certificates or stone photos.`
                          : `پیام شما با کد پیگیری زیر ثبت شد. همچنین در صورت تمایل به پیوست تصویر یا شناسنامه، می‌توانید هم‌اکنون از طریق برنامه ایمیل خود به صورت مستقیم پیام را ارسال کنید.`}
                    </p>
                    <div className="inline-flex items-center gap-2 pt-1 font-mono-index text-xs text-[#DDB47B]">
                      <span>{isEn ? 'Reference:' : 'کد پیگیری:'}</span>
                      <span className="font-bold">{submittedState.referenceId}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={submittedState.mailtoHref}
                    className="btn-gold-gradient px-5 py-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    <span>
                      {isEn ? `Open Email App (${companyEmail})` : `ارسال مستقیم به ${companyEmail}`}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedState(null)}
                    className="px-5 py-2.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  >
                    {isEn ? 'Send another message' : 'ارسال پیام جدید'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {/* فیلد ۱: Your Name */}
                <div className="space-y-2">
                  <label
                    htmlFor="gpa-contact-name"
                    className="block text-sm font-semibold text-slate-700"
                  >
                    {isEn ? 'Your Name' : 'نام و نام خانوادگی شما (Your Name)'}
                  </label>
                  <input
                    id="gpa-contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isEn ? 'Enter your full name' : 'نام و نام خانوادگی خود را وارد کنید'}
                    className="w-full h-12 px-4 rounded-lg border border-slate-300 bg-white text-sm text-[#08111C] placeholder:text-slate-400 focus:border-[#08111C] focus:ring-2 focus:ring-[#DDB47B]/35 outline-none transition-all"
                  />
                </div>

                {/* فیلد ۲: Your email */}
                <div className="space-y-2">
                  <label
                    htmlFor="gpa-contact-email"
                    className="block text-sm font-semibold text-slate-700"
                  >
                    {isEn ? 'Your email' : 'ایمیل شما (Your email)'}
                  </label>
                  <input
                    id="gpa-contact-email"
                    type="email"
                    required
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full h-12 px-4 rounded-lg border border-slate-300 bg-white text-sm text-[#08111C] placeholder:text-slate-400 focus:border-[#08111C] focus:ring-2 focus:ring-[#DDB47B]/35 outline-none transition-all text-left"
                  />
                </div>

                {/* فیلد ۳: Your message */}
                <div className="space-y-2">
                  <label
                    htmlFor="gpa-contact-message"
                    className="block text-sm font-semibold text-slate-700"
                  >
                    {isEn ? 'Your message' : 'پیام شما (Your message)'}
                  </label>
                  <textarea
                    id="gpa-contact-message"
                    required
                    rows={6}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Write your inquiry regarding gemstones, jewelry, gemological reports, or partnerships...'
                        : 'متن پیام، درخواست مشاوره گوهرشناسی یا پرسش خود را بنویسید...'
                    }
                    className="w-full p-4 rounded-lg border border-slate-300 bg-white text-sm text-[#08111C] placeholder:text-slate-400 focus:border-[#08111C] focus:ring-2 focus:ring-[#DDB47B]/35 outline-none transition-all resize-y"
                  />
                </div>

                {/* کادر چک‌باکس قوانین دقیقاً مطابق تصویر ارسالی */}
                <div className="border border-[#E9E6E0] rounded-lg px-4 py-3.5 bg-[#FFFFFF]">
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-400 text-[#08111C] focus:ring-[#DDB47B] cursor-pointer accent-[#08111C]"
                    />
                    <span className="text-sm text-slate-700">
                      {isEn ? (
                        <>
                          I accept the{' '}
                          <button
                            type="button"
                            onClick={() => setShowTermsModal((prev) => !prev)}
                            className="font-semibold italic underline text-[#08111C] hover:text-[#9E7334] cursor-pointer"
                          >
                            general terms and conditions.
                          </button>
                        </>
                      ) : (
                        <>
                          پذیرش{' '}
                          <button
                            type="button"
                            onClick={() => setShowTermsModal((prev) => !prev)}
                            className="font-bold underline text-[#08111C] hover:text-[#9E7334] cursor-pointer"
                          >
                            قوانین و شرایط عمومی.
                          </button>
                        </>
                      )}
                    </span>
                  </label>

                  {showTermsModal && (
                    <div className="mt-3 pt-3 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
                      {isEn
                        ? 'Your contact details are used strictly to respond to your inquiry by Goharan Pars Arvand specialists and are never shared with third parties.'
                        : 'اطلاعات تماس شما صرفاً جهت پاسخگویی کارشناسان گوهران پارس اروند به درخواست شما استفاده می‌شود و در اختیار هیچ شخص ثالثی قرار نخواهد گرفت.'}
                    </div>
                  )}
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-center gap-2.5 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* دکمه SUBMIT مشکی/سرمه‌ای دقیقاً مطابق اسکرین‌شات */}
                <div className="pt-1 flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-w-[190px] h-12 px-8 bg-[#08111C] hover:bg-[#14263D] disabled:opacity-60 text-white text-xs sm:text-sm font-bold tracking-[0.14em] uppercase rounded-md shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <Send className="w-4 h-4 text-[#DDB47B]" />
                    <span>
                      {submitting
                        ? isEn
                          ? 'SENDING...'
                          : 'در حال ارسال...'
                        : isEn
                          ? 'SUBMIT'
                          : 'ارسال پیام (SUBMIT)'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* ستون کناری (۵ ستون): ایمیل رسمی info@ شرکت + اطلاعات دفتر + لینک استعلام تجاری B2B */}
          <div className="lg:col-span-5 space-y-5">
            {/* کارت ایمیل شرکت با پیشوند info@ */}
            <div className="rounded-2xl bg-[#08111C] text-white p-6 sm:p-7 border border-[#DDB47B]/35 shadow-xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#DDB47B]/15 border border-[#DDB47B]/40 text-[#DDB47B] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#DDB47B]">
                    {isEn ? 'Official Corporate Email' : 'ایمیل رسمی شرکت (پیشوند info)'}
                  </div>
                  <a
                    href={`mailto:${companyEmail}`}
                    className="font-mono-index text-base sm:text-lg font-bold text-white hover:text-[#DDB47B] transition-colors dir-ltr inline-block mt-0.5"
                  >
                    {companyEmail}
                  </a>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {isEn
                  ? 'Official correspondence desk for certified gemstone acquisitions, gemological lab inquiries, private viewing appointments, and international gallery partnerships.'
                  : 'نشانی رسمی مکاتبات مجموعه جهت استعلام گوهرسنگ‌های دارای شناسنامه، هماهنگی بازدید خصوصی از خزانه، خدمات آزمایشگاه گوهرشناسی و همکاری با گالری‌ها.'}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/18 text-xs font-bold text-white flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#DDB47B]" />
                      <span>{isEn ? 'Copied!' : 'کپی شد!'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#DDB47B]" />
                      <span>{isEn ? 'Copy Email' : 'کپی آدرس ایمیل'}</span>
                    </>
                  )}
                </button>
                <a
                  href={`mailto:${companyEmail}`}
                  className="px-4 py-2 rounded-lg bg-[#DDB47B] hover:bg-[#e5c28d] text-[#08111C] text-xs font-bold flex items-center gap-2 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Email Directly' : 'ارسال ایمیل مستقیم'}</span>
                </a>
              </div>
            </div>

            {/* کارت اطلاعات تماس و نشانی */}
            <div className="rounded-2xl bg-white border border-[#0E1724]/12 p-6 space-y-4 shadow-sm">
              <h3 className="text-base font-black text-[#08111C] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#B48543]" />
                <span>
                  {isEn ? 'Goharan Pars Arvand Office' : 'دفتر مرکزی گوهران پارس اروند'}
                </span>
              </h3>

              <div className="space-y-3.5 text-sm text-slate-700">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#B48543] mt-1 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">
                      {isEn ? 'Commercial Desk' : 'تلفن واحد بازرگانی'}
                    </div>
                    <a
                      href={`tel:${siteConfig.contact.phoneHref}`}
                      className="font-mono-index font-bold text-[#08111C] hover:text-[#B48543] dir-ltr inline-block"
                    >
                      {siteConfig.contact.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#B48543] mt-1 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">{isEn ? 'Address' : 'نشانی'}</div>
                    <div className="font-medium text-[#08111C] leading-relaxed">
                      {siteConfig.contact.address}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#B48543] mt-1 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">
                      {isEn ? 'Response Hours' : 'ساعات پاسخگویی'}
                    </div>
                    <div className="font-medium text-[#08111C]">
                      {isEn
                        ? 'Saturday – Thursday · 09:00 – 18:00 (IRST)'
                        : 'شنبه تا پنج‌شنبه · ۰۹:۰۰ تا ۱۸:۰۰'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* لینک جانبی برای درخواست پیش‌فاکتور رسمی B2B چندکالایی */}
            <div className="rounded-2xl bg-[#F6F5F2] border border-[#E9E6E0] p-5 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-black text-[#08111C]">
                  {isEn ? 'Need a Formal B2B Trade Quotation?' : 'نیاز به استعلام رسمی تجاری (B2B) دارید؟'}
                </div>
                <p className="text-xs text-slate-600">
                  {isEn
                    ? 'Submit multi-item gemstone or export orders via our RFQ desk.'
                    : 'برای ثبت سفارش عمده یا استعلام چندکالایی از فرم استعلام رسمی استفاده کنید.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'inquiry' })}
                className="shrink-0 px-4 py-2.5 rounded-xl bg-[#08111C] hover:bg-[#14263D] text-[#DDB47B] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ClipboardList className="w-4 h-4" />
                <span>{isEn ? 'RFQ Form' : 'فرم استعلام'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactUsPageView;
