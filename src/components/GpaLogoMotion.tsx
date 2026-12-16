import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { SiteLanguage } from '../config/siteConfig';

interface GpaLogoMotionProps {
  language?: SiteLanguage;
  variant?: 'hero-dark' | 'royal-light' | 'ivory-card' | 'modal';
  replayKey?: string | number;
  className?: string;
  compact?: boolean;
  /** کنترل هماهنگ نمایش اسکلت و گذار نرم هنگام بارگذاری اولیه دارایی‌های هیرو */
  isReady?: boolean;
}

const HARDWARE_SPRING = {
  stiffness: 210,
  damping: 22,
  mass: 0.65,
} as const;

const MAGNETIC_SPRING = {
  stiffness: 260,
  damping: 17,
  mass: 0.55,
} as const;

const GLINT_SPRING = {
  stiffness: 185,
  damping: 24,
  mass: 0.45,
} as const;

/**
 * کامپوننت موشن‌گرافیک لوگوی گوهران پارس اروند (GPA — GOHARAN PARS ARVAND)
 * بدون کادر و بدون بک‌گراند (کاملاً Transparent)
 * دارای قاب قفل‌شده (aspect-[940/640])، اسکلت برنجی/طلایی (Zero-CLS)،
 * جاذبه مغناطیسی فنری (whileHover Magnetic Pull)، شیب سه‌بعدی و لایه SVG بازتاب نور برنج صیقلی
 */
export const GpaLogoMotion: React.FC<GpaLogoMotionProps> = ({
  language = 'fa',
  className = '',
  isReady,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const rawUid = useId().replace(/:/g, '');
  const brassClipId = `gpa-brass-clip-${rawUid}`;
  const brassStreakId = `gpa-brass-streak-${rawUid}`;
  const brassHotspotId = `gpa-brass-hotspot-${rawUid}`;

  const [fontsReady, setFontsReady] = useState<boolean>(() => {
    if (typeof document === 'undefined' || !('fonts' in document)) return true;
    try {
      return document.fonts.check('800 48px "Playfair Display"');
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (fontsReady || typeof document === 'undefined' || !('fonts' in document)) return;
    let active = true;
    const finish = () => {
      if (active) setFontsReady(true);
    };
    const fallbackTimer = window.setTimeout(finish, 260);
    document.fonts.ready.then(finish, finish);
    return () => {
      active = false;
      window.clearTimeout(fallbackTimer);
    };
  }, [fontsReady]);

  // مقادیر حرکتی Framer Motion برای شیب سه‌بعدی + کشش مغناطیسی فنری به سمت مکان‌نما
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const hoverState = useMotionValue(0);

  const rotateX = useSpring(
    useTransform(pointerY, [-0.5, 0.5], [12, -12]),
    HARDWARE_SPRING
  );
  const rotateY = useSpring(
    useTransform(pointerX, [-0.5, 0.5], [-14, 14]),
    HARDWARE_SPRING
  );
  // کشش مغناطیسی نرم به سمت مکان‌نما (Magnetic Attraction)
  const magneticX = useSpring(
    useTransform(pointerX, [-0.5, 0.5], [-14, 14]),
    MAGNETIC_SPRING
  );
  const magneticY = useSpring(
    useTransform(pointerY, [-0.5, 0.5], [-11, 11]),
    MAGNETIC_SPRING
  );

  // جابه‌جایی سایه و بازتاب نور فلز برنجی صیقلی (Polished Brass Specular Highlight)
  const shadowX = useSpring(
    useTransform(pointerX, [-0.5, 0.5], [12, -12]),
    GLINT_SPRING
  );
  const shadowY = useSpring(
    useTransform(pointerY, [-0.5, 0.5], [16, 4]),
    GLINT_SPRING
  );
  const glintOpacity = useSpring(
    useTransform(hoverState, [0, 1], [0, 0.5]),
    GLINT_SPRING
  );
  const specularSvgOpacity = useSpring(
    useTransform(hoverState, [0, 1], [0, 0.92]),
    GLINT_SPRING
  );
  const glintPosX = useSpring(
    useTransform(pointerX, [-0.5, 0.5], [20, 80]),
    GLINT_SPRING
  );
  const glintPosY = useSpring(
    useTransform(pointerY, [-0.5, 0.5], [18, 82]),
    GLINT_SPRING
  );
  // مختصات پویا برای بازتاب نور برنج صیقلی در سیستم مختصات SVG (viewBox: 200 90 940 640)
  const brassBandX = useSpring(
    useTransform(pointerX, [-0.5, 0.5], [-430, 430]),
    GLINT_SPRING
  );
  const brassBandY = useSpring(
    useTransform(pointerY, [-0.5, 0.5], [-110, 110]),
    GLINT_SPRING
  );
  const brassSpotX = useSpring(
    useTransform(pointerX, [-0.5, 0.5], [240, 1100]),
    GLINT_SPRING
  );
  const brassSpotY = useSpring(
    useTransform(pointerY, [-0.5, 0.5], [130, 650]),
    GLINT_SPRING
  );

  const dynamicDropShadow = useMotionTemplate`drop-shadow(${shadowX}px ${shadowY}px 18px rgba(3, 8, 16, 0.84))`;
  const specularHighlight = useMotionTemplate`radial-gradient(240px circle at ${glintPosX}% ${glintPosY}%, rgba(252, 228, 142, 0.22) 0%, rgba(221, 180, 123, 0.08) 38%, rgba(8, 17, 28, 0) 70%)`;

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (prefersReducedMotion || e.pointerType === 'touch') return;
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
      const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
      pointerX.set(nx);
      pointerY.set(ny);
      hoverState.set(1);
    },
    [prefersReducedMotion, pointerX, pointerY, hoverState]
  );

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (prefersReducedMotion || e.pointerType === 'touch') return;
      hoverState.set(1);
    },
    [prefersReducedMotion, hoverState]
  );

  const handlePointerLeave = useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
    hoverState.set(0);
  }, [pointerX, pointerY, hoverState]);

  const effectiveReady = isReady !== undefined ? isReady && fontsReady : fontsReady;
  const titleText = language === 'fa' ? 'GOHARAN PARS ARVAND' : 'GPA UNIVERSE';

  return (
    <motion.div
      ref={rootRef}
      dir="ltr"
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      whileHover={
        prefersReducedMotion
          ? undefined
          : {
              scale: 1.04,
              transition: {
                type: 'spring',
                stiffness: 320,
                damping: 18,
                mass: 0.55,
              },
            }
      }
      transition={{
        type: 'spring',
        stiffness: 240,
        damping: 22,
        mass: 0.65,
      }}
      style={{
        direction: 'ltr',
        background: 'transparent',
        zIndex: 30,
        isolation: 'isolate',
        mixBlendMode: 'normal',
        perspective: '960px',
      }}
      className={`gpa-logo-motion-root ${
        effectiveReady ? 'gpa-motion-play' : ''
      } relative z-30 isolate mix-blend-normal flex items-center justify-center bg-transparent select-none aspect-[940/640] w-full ${className}`}
    >
      {/* اسکلت لوکس با تناسب دقیق (940/640) جهت حفظ هندسه فضا و حذف کامل Layout Shift پیش از آماده‌شدن فونت و تصویر */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 flex flex-col items-center justify-center pointer-events-none transition-all duration-500 ease-out ${
          effectiveReady ? 'opacity-0 scale-[0.97] invisible' : 'opacity-100 scale-100 visible'
        }`}
      >
        <div className="relative w-full h-full flex flex-col items-center justify-center gap-3 px-4 py-3">
          {/* هاله سرمه‌ای-طلایی بسیار ظریف در مرکز */}
          <div className="absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(221,180,123,0.12)_0%,rgba(8,17,28,0)_72%)]" />
          {/* طرح شبح حروف GPA + قوس و الماس مرکزی با شیمر شامپاینی */}
          <div className="relative flex items-end justify-center gap-3.5 w-[78%]">
            <div className="h-14 sm:h-16 w-[28%] rounded-xl bg-white/[0.06] border border-[#DDB47B]/20 hero-identity-shimmer" />
            <div className="h-16 sm:h-20 w-[26%] rounded-xl bg-[#DDB47B]/12 border border-[#DDB47B]/35 hero-identity-shimmer" />
            <div className="h-14 sm:h-16 w-[28%] rounded-xl bg-white/[0.06] border border-[#DDB47B]/20 hero-identity-shimmer" />
          </div>
          {/* شبح قوس هلالی و الماس */}
          <div className="relative w-[76%] flex flex-col items-center gap-2">
            <div className="w-full h-1.5 rounded-full bg-[#DDB47B]/25 hero-identity-shimmer" />
            <div className="w-7 h-7 rotate-45 rounded-[4px] bg-[#DDB47B]/15 border border-[#DDB47B]/35 hero-identity-shimmer" />
          </div>
          {/* شبح خط طلایی و تیتر برند پایین لوگو */}
          <div className="relative w-[68%] flex flex-col items-center gap-2 pt-1">
            <div className="w-full h-[2px] rounded-full bg-[#DDB47B]/25" />
            <div className="w-[84%] h-4 sm:h-5 rounded-md bg-white/[0.08] border border-white/10 hero-identity-shimmer" />
          </div>
        </div>
      </div>

      {/* لایه تعاملی سه‌بعدی Framer Motion با کشش مغناطیسی فنری و شیب سخت‌افزاری */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                x: magneticX,
                y: magneticY,
                filter: dynamicDropShadow,
                transformStyle: 'preserve-3d',
              }
        }
        className="relative w-full h-full flex items-center justify-center will-change-transform"
      >
        {/* بازتاب نرم نور شامپاینی دنبال‌کننده مکان‌نما (بدون قاب یا پس‌زمینه) */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{
              opacity: glintOpacity,
              background: specularHighlight,
              transform: 'translateZ(16px)',
            }}
            className="pointer-events-none absolute -inset-3 rounded-full"
          />
        )}

        <svg
          viewBox="200 90 940 640"
          width="940"
          height="640"
          role="img"
          aria-label={language === 'fa' ? 'گوهران پارس اروند — GPA' : 'GPA UNIVERSE'}
          direction="ltr"
          style={{
            direction: 'ltr',
            overflow: 'visible',
            zIndex: 30,
            mixBlendMode: 'normal',
            transform: 'translateZ(24px)',
          }}
          className={`gpa-svg-elevated relative z-30 mix-blend-normal w-full h-full block overflow-visible transition-all duration-500 ease-out ${
            effectiveReady ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.98]'
          }`}
        >
        <defs>
          <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f7d569" />
            <stop offset=".35" stopColor="#d9a126" />
            <stop offset=".7" stopColor="#b98010" />
            <stop offset="1" stopColor="#fce48e" />
          </linearGradient>

          {/* گرادینت سرمه‌ای سلطنتی عمیق با وضوح بالا روی تصاویر روشن و تیره */}
          <linearGradient id="royalNavy" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1e4299" />
            <stop offset=".55" stopColor="#122a68" />
            <stop offset="1" stopColor="#0b1a45" />
          </linearGradient>

          {/* خط دور فلز برنجی/طلایی ظریف (Specular Rim) برای تفکیک حروف سرمه‌ای از پس‌زمینه‌های تیره */}
          <linearGradient id="goldRim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fae396" stopOpacity="0.95" />
            <stop offset=".5" stopColor="#ddb47b" stopOpacity="0.76" />
            <stop offset="1" stopColor="#f3cf6a" stopOpacity="0.95" />
          </linearGradient>

          {/* هاله عمق سرمه‌ای ملایم بدون مرز برای حفظ کنتراست روی عکس‌های روشن و تیره (بدون غلظت طلایی پشت لوگو) */}
          <radialGradient id="gpaAmbientBacklight" cx="50%" cy="44%" r="50%">
            <stop offset="0%" stopColor="#060d18" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#091526" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#060d18" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="sg" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".5" stopColor="#fff" stopOpacity=".94" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>

          <radialGradient id="fl">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".25" stopColor="#f6d77a" />
            <stop offset="1" stopColor="#f6d77a" stopOpacity="0" />
          </radialGradient>

          {/* فیلتر سایه سه‌بعدی تیره برای حروف سرمه‌ای و الماس */}
          <filter id="gpaDeepShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="12" stdDeviation="11" floodColor="#02060d" floodOpacity="0.88" />
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#000000" floodOpacity="0.82" />
            <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#ddb47b" floodOpacity="0.06" />
          </filter>

          {/* فیلتر SVG اختصاصی درخشش بسیار ملایم و ظریف فلز برنجی (Subtle Brass Metallic Luster) */}
          <filter id="gpaBrassMetallicGlow" x="-25%" y="-25%" width="150%" height="150%">
            {/* سایه پایه تیره برای عمق سه‌بعدی */}
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#02060d" floodOpacity="0.84" />
            {/* لایه اول جلای ظریف لبه برنجی */}
            <feGaussianBlur in="SourceAlpha" stdDeviation="4.5" result="brassBlurInner" />
            <feFlood floodColor="#f2c44e" floodOpacity="0.16" result="brassColorInner" />
            <feComposite
              in="brassColorInner"
              in2="brassBlurInner"
              operator="in"
              result="brassGlowInner"
            />
            {/* لایه دوم هاله بسیار کم‌رنگ برنجی */}
            <feGaussianBlur in="SourceAlpha" stdDeviation="10" result="brassBlurOuter" />
            <feFlood floodColor="#d69e26" floodOpacity="0.07" result="brassColorOuter" />
            <feComposite
              in="brassColorOuter"
              in2="brassBlurOuter"
              operator="in"
              result="brassGlowOuter"
            />
            <feMerge>
              <feMergeNode in="brassGlowOuter" />
              <feMergeNode in="brassGlowInner" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* فیلتر سایه اختصاصی برای متن سفید جهت خوانایی روی پس‌زمینه‌های روشن و تیره */}
          <filter id="gpaWhiteTitleShadow" x="-20%" y="-30%" width="140%" height="160%">
            <feDropShadow dx="0" dy="5" stdDeviation="7" floodColor="#02060d" floodOpacity="0.94" />
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000000" floodOpacity="0.90" />
            <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#ddb47b" floodOpacity="0.08" />
          </filter>

          <clipPath id="gc">
            <text className="gpa-serif" x="585" y="375" fontSize="330">
              P
            </text>
            <path d="M262 527C420 470 520 370 700 368C850 366 990 470 1095 527C960 490 850 410 700 400C540 395 420 480 262 527Z" />
          </clipPath>
        </defs>

        {/* لایه عمق نوری سرمه‌ای ملایم در پشت لوگو برای تضمین خوانایی روی اسلایدهای روشن و تیره */}
        <ellipse
          cx="660"
          cy="435"
          rx="420"
          ry="240"
          fill="url(#gpaAmbientBacklight)"
          className="pointer-events-none"
        />

        <circle className="gpa-ring" cx="646" cy="480" r="30" />
        <g className="gpa-el gpa-gem" filter="url(#gpaDeepShadow)">
          <polygon
            fill="url(#royalNavy)"
            stroke="url(#goldRim)"
            strokeWidth="2.5"
            strokeLinejoin="round"
            points="604,425 688,425 718,462 646,545 574,462"
          />
          <path
            stroke="#fff"
            strokeWidth="5"
            fill="none"
            strokeLinejoin="round"
            d="M574 462H718M604 425L624 462L646 425L668 462L688 425M624 462L646 545L668 462"
          />
        </g>
        <circle className="gpa-flare" cx="646" cy="470" r="130" fill="url(#fl)" />
        <text
          className="gpa-serif gpa-el gpa-g"
          x="228"
          y="458"
          fontSize="470"
          fill="url(#royalNavy)"
          stroke="url(#goldRim)"
          strokeWidth="3.2"
          paintOrder="stroke fill"
          filter="url(#gpaDeepShadow)"
        >
          G
        </text>

        <path
          className="gpa-el gpa-a"
          fill="url(#royalNavy)"
          stroke="url(#goldRim)"
          strokeWidth="3.2"
          strokeLinejoin="round"
          paintOrder="stroke fill"
          filter="url(#gpaDeepShadow)"
          d="M872 156C900 230 940 330 985 410C1020 470 1060 505 1095 514C1040 510 985 480 940 420C900 365 870 290 846 235L803 376L780 376Z"
        />

        {/* کمان برنجی/طلایی روی حروف G و A برای ورود به انحنای G و جایگزینی خط افقی A */}
        <g className="gpa-brass-glow-pulse">
          <path
            className="gpa-swoosh"
            fill="url(#gold)"
            filter="url(#gpaBrassMetallicGlow)"
            d="M262 527C420 470 520 370 700 368C850 366 990 470 1095 527C960 490 850 410 700 400C540 395 420 480 262 527Z"
          />
        </g>

        {/* حرف P برنجی/طلایی با فیلتر SVG درخشش محو فلز برنجی */}
        <g className="gpa-brass-glow-pulse">
          <text
            className="gpa-serif gpa-el gpa-p"
            x="585"
            y="375"
            fontSize="330"
            fill="url(#gold)"
            filter="url(#gpaBrassMetallicGlow)"
          >
            P
          </text>
        </g>
        <rect
          className="gpa-rule gpa-brass-glow-pulse"
          x="330"
          y="574"
          width="620"
          height="3.5"
          fill="url(#gold)"
          filter="url(#gpaBrassMetallicGlow)"
        />
        <text
          className="gpa-serif gpa-title"
          x="640"
          y="660"
          textAnchor="middle"
          fontSize={language === 'fa' ? '78' : '92'}
          letterSpacing={language === 'fa' ? '2' : '8'}
          fill="#ffffff"
          stroke="#060d18"
          strokeWidth="2"
          paintOrder="stroke fill"
          filter="url(#gpaWhiteTitleShadow)"
        >
          {titleText}
        </text>
        <g clipPath="url(#gc)">
          <rect className="gpa-shine" x="0" y="100" width="220" height="480" fill="url(#sg)" />
        </g>
        <path
          className="gpa-spark"
          fill="#f3cf6a"
          d="M700 392l7 22 22 7-22 7-7 22-7-22-22-7 22-7z"
        />
        <path
          className="gpa-spark gpa-s2"
          fill="#fff"
          stroke="#c9961e"
          strokeWidth="2"
          d="M742 430l5 15 15 5-15 5-5 15-5-15-15-5 15-5z"
        />
        </svg>

        {/* لایه SVG پویای بازتاب نور (Specular Highlight) شبیه‌ساز سطح فلز برنج صیقلی، دقیقاً برش‌خورده روی هندسه لوگو */}
        {!prefersReducedMotion && effectiveReady && (
          <motion.svg
            viewBox="200 90 940 640"
            width="940"
            height="640"
            aria-hidden="true"
            direction="ltr"
            style={{
              direction: 'ltr',
              opacity: specularSvgOpacity,
              mixBlendMode: 'screen',
              transform: 'translateZ(30px)',
            }}
            className="pointer-events-none absolute inset-0 z-40 w-full h-full block overflow-visible"
          >
            <defs>
              {/* ماسک دقیق سطح لوگو تا بازتاب نور صرفاً روی بدنه فلزی و حروف بیفتد */}
              <clipPath id={brassClipId}>
                <text className="gpa-serif" x="228" y="458" fontSize="470">
                  G
                </text>
                <text className="gpa-serif" x="585" y="375" fontSize="330">
                  P
                </text>
                <path d="M872 156C900 230 940 330 985 410C1020 470 1060 505 1095 514C1040 510 985 480 940 420C900 365 870 290 846 235L803 376L780 376Z" />
                <path d="M262 527C420 470 520 370 700 368C850 366 990 470 1095 527C960 490 850 410 700 400C540 395 420 480 262 527Z" />
                <polygon points="604,425 688,425 718,462 646,545 574,462" />
                <rect x="330" y="574" width="620" height="3.5" />
                <text
                  className="gpa-serif"
                  x="640"
                  y="660"
                  textAnchor="middle"
                  fontSize={language === 'fa' ? '78' : '92'}
                  letterSpacing={language === 'fa' ? '2' : '8'}
                >
                  {titleText}
                </text>
              </clipPath>

              {/* نوار باریک و تیز درخشش فلز برنج صیقلی (Polished Brass Anisotropic Streak) */}
              <linearGradient id={brassStreakId} x1="0%" y1="0%" x2="100%" y2="28%">
                <stop offset="0%" stopColor="#FCE48E" stopOpacity="0" />
                <stop offset="32%" stopColor="#E9B949" stopOpacity="0.18" />
                <stop offset="47%" stopColor="#FFF7DA" stopOpacity="0.62" />
                <stop offset="53%" stopColor="#FFFFFF" stopOpacity="0.72" />
                <stop offset="68%" stopColor="#E6B444" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#C9961E" stopOpacity="0" />
              </linearGradient>

              {/* نقطه کانونی بازتاب نور روی سطح صیقلی */}
              <radialGradient id={brassHotspotId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFDF2" stopOpacity="0.7" />
                <stop offset="34%" stopColor="#FCE48E" stopOpacity="0.34" />
                <stop offset="72%" stopColor="#D9A126" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#D9A126" stopOpacity="0" />
              </radialGradient>
            </defs>

            <g clipPath={`url(#${brassClipId})`}>
              {/* پرتو مورب لغزنده روی سطح برنج متناسب با حرکت ماوس */}
              <motion.g style={{ x: brassBandX, y: brassBandY }}>
                <rect
                  x="530"
                  y="40"
                  width="260"
                  height="740"
                  transform="skewX(-22)"
                  fill={`url(#${brassStreakId})`}
                />
              </motion.g>

              {/* هاله بازتاب کانونی دنبال‌کننده مکان‌نما روی حروف و وجوه الماس */}
              <motion.circle
                cx={brassSpotX}
                cy={brassSpotY}
                r="230"
                fill={`url(#${brassHotspotId})`}
              />
            </g>
          </motion.svg>
        )}
      </motion.div>
    </motion.div>
  );
};
