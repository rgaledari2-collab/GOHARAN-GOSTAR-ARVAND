import React, { useState, useEffect, useRef } from 'react';
import { Gem } from 'lucide-react';
import { resolveAssetUrl } from '../config/siteConfig';

/**
 * تصویر Placeholder دوگانه مطابق با پالت سایت (Creamy #F3F0EA / #E5DDD0 و Navy #08111C / #15263B + رگه طلایی #DDB47B)
 * برای نمایش پیش‌زمینه هماهنگ پیش از ورود تصویر به محدوده دید (IntersectionObserver)
 */
const CREAMY_NAVY_PLACEHOLDER_SVG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 60' preserveAspectRatio='none'><defs><linearGradient id='cn' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%2308111c'/><stop offset='46%' stop-color='%2315263b'/><stop offset='78%' stop-color='%23cfc5b4'/><stop offset='100%' stop-color='%23f3f0ea'/></linearGradient><radialGradient id='cr' cx='78%' cy='24%' r='62%'><stop offset='0%' stop-color='%23f3f0ea' stop-opacity='0.52'/><stop offset='55%' stop-color='%23ddb47b' stop-opacity='0.18'/><stop offset='100%' stop-color='%2308111c' stop-opacity='0'/></radialGradient></defs><rect width='80' height='60' fill='url(%23cn)'/><rect width='80' height='60' fill='url(%23cr)'/></svg>";

/**
 * کش حافظه جلسه (Session Memory Cache) برای تصاویری که دیکد شده‌اند
 */
const LOADED_IMAGE_CACHE = new Set<string>();
/**
 * کش تصاویری که حداقل یک‌بار در دید کاربر (Viewport) ظاهر شده‌اند تا در جابه‌جایی‌های بعدی بدون تأخیر نمایش داده شوند
 */
const REVEALED_IN_VIEWPORT_CACHE = new Set<string>();

/**
 * مشاهده‌گر واحد اشتراکی (Shared Singleton IntersectionObserver) برای تمام تصاویر سایت
 * به‌جای ساخت ده‌ها Observer جداگانه، یک نمونه مشترک با rootMargin بهینه کل صفحه را مدیریت می‌کند
 */
let sharedImageObserver: IntersectionObserver | null = null;
const observedCallbacks = new WeakMap<Element, () => void>();

function observeImageNode(node: Element, onEnterViewport: () => void): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    onEnterViewport();
    return () => {};
  }

  if (!sharedImageObserver) {
    sharedImageObserver = new IntersectionObserver(
      (entries, observer) => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          if (entry.isIntersecting || entry.intersectionRatio > 0) {
            const cb = observedCallbacks.get(entry.target);
            observer.unobserve(entry.target);
            observedCallbacks.delete(entry.target);
            cb?.();
          }
        }
      },
      {
        rootMargin: '240px 0px',
        threshold: 0.01,
      }
    );
  }

  observedCallbacks.set(node, onEnterViewport);
  sharedImageObserver.observe(node);

  return () => {
    sharedImageObserver?.unobserve(node);
    observedCallbacks.delete(node);
  };
}

export function preloadImageAsset(
  url: string,
  fetchPriority: 'high' | 'low' | 'auto' = 'auto'
): Promise<void> {
  const resolved = resolveAssetUrl(url);
  if (!resolved || LOADED_IMAGE_CACHE.has(resolved) || typeof window === 'undefined') {
    return Promise.resolve();
  }
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = fetchPriority === 'high' ? 'sync' : 'async';
    if ('fetchPriority' in img) {
      img.fetchPriority = fetchPriority;
    }
    const done = () => {
      LOADED_IMAGE_CACHE.add(resolved);
      resolve();
    };
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(done, done);
      } else {
        done();
      }
    };
    img.onerror = () => resolve();
    img.src = resolved;
  });
}

export interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  /** در صورت true بودن (مثلاً اسلایدهای پس‌زمینه هیرو)، بلافاصله بدون Lazy-Load بارگذاری می‌شود */
  priority?: boolean;
  /** کنترل اولویت شبکه برای تصویر LCP در برابر اسلایدهای بعدی */
  fetchPriority?: 'high' | 'low' | 'auto';
  /** حالت رمزگشایی تصویر */
  decoding?: 'sync' | 'async' | 'auto';
  /** ابعاد ذاتی برای تثبیت نسبت تصویر و جلوگیری از پرش چیدمان (Zero-CLS) */
  width?: number;
  height?: number;
  /** تم رنگی Placeholder منطبق با پالت سایت (ترکیبی کرم/سرمه‌ای، کرم روشن یا سرمه‌ای تیره) */
  placeholderTone?: 'creamy-navy' | 'creamy' | 'navy';
}

export const ResilientImage: React.FC<ResilientImageProps> = React.memo(({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  priority = false,
  fetchPriority,
  decoding,
  width,
  height,
  placeholderTone = 'creamy-navy',
}) => {
  const resolvedSrc = resolveAssetUrl(src);
  const alreadyRevealed = Boolean(
    priority || (resolvedSrc && REVEALED_IN_VIEWPORT_CACHE.has(resolvedSrc))
  );
  const alreadyCached = Boolean(resolvedSrc && LOADED_IMAGE_CACHE.has(resolvedSrc));

  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [hasError, setHasError] = useState(false);
  const [isInView, setIsInView] = useState<boolean>(alreadyRevealed);
  const [isLoaded, setIsLoaded] = useState<boolean>(alreadyRevealed && alreadyCached);

  // همگام‌سازی وضعیت هنگام تغییر آدرس تصویر (مثلاً تغییر فیلتر دسته‌بندی یا اسلاید)
  useEffect(() => {
    setHasError(false);
    if (priority) {
      setIsInView(true);
      if (resolvedSrc && LOADED_IMAGE_CACHE.has(resolvedSrc)) {
        setIsLoaded(true);
      }
      return;
    }
    if (resolvedSrc && REVEALED_IN_VIEWPORT_CACHE.has(resolvedSrc) && LOADED_IMAGE_CACHE.has(resolvedSrc)) {
      setIsInView(true);
      setIsLoaded(true);
      return;
    }
    setIsLoaded(false);
  }, [resolvedSrc, priority]);

  // سیستم Lazy-Loading با مشاهده‌گر واحد اشتراکی برای حداکثر سرعت اسکرول
  useEffect(() => {
    if (isInView || priority) return;
    const targetNode = containerRef.current || imgRef.current;
    if (!targetNode) return;

    return observeImageNode(targetNode, () => {
      setIsInView(true);
      if (resolvedSrc) {
        REVEALED_IN_VIEWPORT_CACHE.add(resolvedSrc);
      }
    });
  }, [isInView, priority, resolvedSrc]);

  // بررسی کش مرورگر به محض ورود تصویر به محدوده دید (isInView)
  useEffect(() => {
    if (!isInView || isLoaded || !resolvedSrc) return;
    if (LOADED_IMAGE_CACHE.has(resolvedSrc)) {
      // ایجاد یک فریم کوتاه برای اجرای نرم ترنزیشن Fade-in از روی Placeholder کرم/سرمه‌ای
      const rafId = window.requestAnimationFrame(() => {
        setIsLoaded(true);
      });
      return () => window.cancelAnimationFrame(rafId);
    }
    const node = imgRef.current;
    if (node && node.complete && node.naturalWidth > 0 && node.getAttribute('src') === resolvedSrc) {
      LOADED_IMAGE_CACHE.add(resolvedSrc);
      REVEALED_IN_VIEWPORT_CACHE.add(resolvedSrc);
      setIsLoaded(true);
    }
  }, [isInView, isLoaded, resolvedSrc]);

  if (hasError || !resolvedSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#08111C] via-[#15263B] to-[#F6F5F2] text-slate-100 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gem className="w-8 h-8 text-[#DDB47B] mb-3 stroke-[1.5]" />
        <span className="text-xs font-medium text-slate-100 max-w-xs drop-shadow-sm">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  // برای تصاویر با اولویت فوری (مانند تصویر LCP هیرو) تگ img مستقیم رندر می‌شود
  if (priority) {
    return (
      <img
        ref={imgRef}
        src={resolvedSrc}
        alt={alt}
        width={width}
        height={height}
        loading="eager"
        fetchPriority={fetchPriority ?? 'high'}
        decoding={decoding ?? 'async'}
        referrerPolicy="no-referrer"
        onLoad={() => {
          LOADED_IMAGE_CACHE.add(resolvedSrc);
          REVEALED_IN_VIEWPORT_CACHE.add(resolvedSrc);
          setIsLoaded(true);
        }}
        onError={() => setHasError(true)}
        data-loaded="true"
        className={className}
      />
    );
  }

  const isAbsoluteLayout = /\babsolute\b/.test(className);
  const isRevealed = isInView && isLoaded;

  const placeholderToneClass =
    placeholderTone === 'creamy'
      ? 'resilient-placeholder-creamy'
      : placeholderTone === 'navy'
        ? 'resilient-placeholder-navy'
        : 'resilient-placeholder-creamy-navy';

  return (
    <div
      ref={containerRef}
      className={`${
        isAbsoluteLayout ? 'absolute inset-0' : 'relative'
      } w-full h-full overflow-hidden resilient-lazy-shell`}
    >
      {/* لایه Placeholder رنگی مطابق با پالت سایت (Creamy / Navy) که با بارگذاری تصویر به نرمی محو می‌شود */}
      <div
        aria-hidden="true"
        className={`resilient-lazy-placeholder ${placeholderToneClass} ${
          isRevealed ? 'resilient-lazy-placeholder-hidden' : 'resilient-lazy-placeholder-visible'
        }`}
      />

      <img
        ref={imgRef}
        src={isInView ? resolvedSrc : CREAMY_NAVY_PLACEHOLDER_SVG}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        fetchPriority="auto"
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => {
          if (isInView) {
            LOADED_IMAGE_CACHE.add(resolvedSrc);
            REVEALED_IN_VIEWPORT_CACHE.add(resolvedSrc);
            setIsLoaded(true);
          }
        }}
        onError={() => {
          if (isInView) {
            setHasError(true);
          }
        }}
        data-loaded={isRevealed ? 'true' : 'false'}
        className={`${className} resilient-img-blur-base ${
          isRevealed ? 'resilient-img-blur-loaded' : 'resilient-img-blur-loading'
        }`}
      />
    </div>
  );
});
