import React from 'react';
import type { SiteLanguage } from '../config/siteConfig';

interface VaultAuthenticityPlateProps {
  code: string;
  language: SiteLanguage;
  certificateLabel?: string;
}

/**
 * پلاک هولوگرام امنیتی + مهر برنجی برجسته گوهران پارس اروند
 * با انیمیشن ظاهرشدن نرم هنگام تایید کد اصالت در بخش استعلام
 */
export const VaultAuthenticityPlate: React.FC<VaultAuthenticityPlateProps> = ({
  code,
  language,
  certificateLabel,
}) => {
  const isEn = language === 'en';

  return (
    <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
      {/* پلاک هولوگرام امنیتی */}
      <div className="gpa-hologram-plate flex-1 min-w-0 rounded-xl border border-[#DDB47B]/40 px-3.5 py-2.5">
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#DDB47B] shrink-0" />
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#F3D5A5] truncate">
                {isEn ? 'HOLOGRAM SECURITY PLATE' : 'پلاک هولوگرام اصالت · GPA'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
              <span className="font-mono text-xs sm:text-sm font-bold text-white tracking-wider">
                {code}
              </span>
              <span className="text-[10px] text-[#DDB47B]/90 font-medium truncate">
                {certificateLabel ||
                  (isEn
                    ? 'Authenticated · Vault Registry'
                    : 'تأییدشده در آرشیو رسمی خزانه')}
              </span>
            </div>
          </div>

          {/* میکرو-الگوی منشوری ظریف روی پلاک */}
          <svg
            viewBox="0 0 36 36"
            className="w-7 h-7 shrink-0 text-[#F3D5A5]/80 hidden sm:block"
            aria-hidden="true"
          >
            <polygon
              points="18,3 31,11 31,25 18,33 5,25 5,11"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <polygon
              points="18,8 26,13 26,23 18,28 10,23 10,13"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.9"
              opacity="0.7"
            />
            <path
              d="M18 3 L18 33 M5 11 L31 25 M31 11 L5 25"
              stroke="currentColor"
              strokeWidth="0.65"
              opacity="0.45"
            />
          </svg>
        </div>
      </div>

      {/* مهر برنجی برجسته با انیمیشن نشستن آرام */}
      <div
        className="gpa-brass-seal-wrap shrink-0 w-16 h-16 sm:w-[68px] sm:h-[68px] flex items-center justify-center select-none"
        aria-label={
          isEn
            ? 'Certified GPA Brass Seal'
            : 'مهر برنجی اصالت گوهران پارس اروند'
        }
      >
        <span
          aria-hidden="true"
          className="gpa-brass-seal-pulse pointer-events-none absolute inset-0 rounded-full border border-[#DDB47B]/60"
        />
        <svg viewBox="0 0 88 88" className="w-full h-full">
          <defs>
            <radialGradient id="gpaBrassCoinGrad" cx="35%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#F8E2BC" />
              <stop offset="48%" stopColor="#D6A969" />
              <stop offset="85%" stopColor="#9E7138" />
              <stop offset="100%" stopColor="#724E22" />
            </radialGradient>
            <linearGradient id="gpaBrassRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FBEAD0" />
              <stop offset="50%" stopColor="#B88746" />
              <stop offset="100%" stopColor="#F3D5A5" />
            </linearGradient>
          </defs>

          {/* بدنه دایره‌ای مهر برنجی */}
          <circle
            cx="44"
            cy="44"
            r="40"
            fill="url(#gpaBrassCoinGrad)"
            stroke="url(#gpaBrassRimGrad)"
            strokeWidth="2"
          />
          {/* حلقه حکاکی ظریف داخلی */}
          <circle
            cx="44"
            cy="44"
            r="34"
            fill="none"
            stroke="#3B270F"
            strokeWidth="0.9"
            strokeDasharray="2.5 2.5"
            opacity="0.7"
          />
          <circle
            cx="44"
            cy="44"
            r="27"
            fill="none"
            stroke="#FFF4DD"
            strokeWidth="0.75"
            opacity="0.55"
          />

          {/* نشان تراش گوهرسنگ در مرکز مهر */}
          <polygon
            points="44,23 55,33 50,51 38,51 33,33"
            fill="none"
            stroke="#241606"
            strokeWidth="1.5"
            strokeLinejoin="round"
            opacity="0.85"
          />
          <path
            d="M33 33 L55 33 M44 23 L38 33 L44 51 L50 33 Z"
            fill="none"
            stroke="#241606"
            strokeWidth="0.95"
            opacity="0.7"
          />

          {/* تیک اصالت مرکزی */}
          <path
            d="M39.5 41.5 L42.8 44.8 L49 38"
            fill="none"
            stroke="#FFF8E8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* حکاکی برند پایین مهر */}
          <text
            x="44"
            y="64"
            textAnchor="middle"
            fill="#241606"
            fontSize="7.2"
            fontWeight="800"
            letterSpacing="1.6"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          >
            GPA LAB
          </text>
        </svg>
      </div>
    </div>
  );
};
