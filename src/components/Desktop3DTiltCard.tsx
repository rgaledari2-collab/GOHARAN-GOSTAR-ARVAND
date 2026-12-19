import React, { useEffect, useRef } from 'react';

interface Desktop3DTiltCardProps extends React.HTMLAttributes<HTMLElement> {
  /** HTML semantic tag ('article' for product cards, 'div' or 'button' otherwise) */
  as?: 'article' | 'div';
  /** Maximum rotation angle in degrees on desktop fine-pointer devices */
  maxTilt?: number;
  /** Disable 3D tilt effect when needed */
  disabled?: boolean;
  /** Subtle sheen tint opacity */
  sheenOpacity?: number;
  children: React.ReactNode;
}

const DESKTOP_FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * کارت سه‌بعدی لوکس ویژه دسکتاپ با چرخش بسیار نرم GPU-composited و درخشش شامپاینی
 * هوشمندانه فقط روی دستگاه‌های دارای ماوس/اشاره‌گر دقیق (hover: hover and pointer: fine) فعال می‌شود
 * تا تجربه موبایل کاملاً روان، سبک و بدون لگ باقی بماند.
 */
export const Desktop3DTiltCard: React.FC<Desktop3DTiltCardProps> = ({
  as = 'article',
  maxTilt = 4.6,
  disabled = false,
  sheenOpacity = 0.22,
  className = '',
  children,
  onPointerMove,
  onPointerLeave,
  onPointerEnter,
  style,
  ...rest
}) => {
  const cardRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const enabledRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined' || disabled) {
      enabledRef.current = false;
      return;
    }

    const pointerMq = window.matchMedia(DESKTOP_FINE_POINTER_QUERY);
    const motionMq = window.matchMedia(REDUCED_MOTION_QUERY);

    const sync = () => {
      enabledRef.current = pointerMq.matches && !motionMq.matches;
    };

    sync();
    pointerMq.addEventListener?.('change', sync);
    motionMq.addEventListener?.('change', sync);

    return () => {
      pointerMq.removeEventListener?.('change', sync);
      motionMq.removeEventListener?.('change', sync);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [disabled]);

  const resetTilt = (node: HTMLElement | null) => {
    if (!node) return;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    node.classList.remove('is-tilting');
    node.style.setProperty('--tilt-rx', '0deg');
    node.style.setProperty('--tilt-ry', '0deg');
    node.style.setProperty('--tilt-gx', '50%');
    node.style.setProperty('--tilt-gy', '50%');
    node.style.setProperty('--tilt-glow', '0');
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLElement>) => {
    if (enabledRef.current && e.pointerType === 'mouse' && cardRef.current) {
      cardRef.current.classList.add('is-tilting');
    }
    onPointerEnter?.(e);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    onPointerMove?.(e);
    if (!enabledRef.current || e.pointerType !== 'mouse') return;

    const node = cardRef.current;
    if (!node) return;

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = window.requestAnimationFrame(() => {
      const rect = node.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const relX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const relY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

      const rotateY = (relX - 0.5) * 2 * maxTilt;
      const rotateX = (0.5 - relY) * 2 * maxTilt;

      node.style.setProperty('--tilt-rx', `${rotateX.toFixed(2)}deg`);
      node.style.setProperty('--tilt-ry', `${rotateY.toFixed(2)}deg`);
      node.style.setProperty('--tilt-gx', `${(relX * 100).toFixed(1)}%`);
      node.style.setProperty('--tilt-gy', `${(relY * 100).toFixed(1)}%`);
      node.style.setProperty('--tilt-glow', String(sheenOpacity));
      rafRef.current = null;
    });
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse' || enabledRef.current) {
      resetTilt(cardRef.current);
    }
    onPointerLeave?.(e);
  };

  const mergedStyle = {
    ['--tilt-rx' as string]: '0deg',
    ['--tilt-ry' as string]: '0deg',
    ['--tilt-gx' as string]: '50%',
    ['--tilt-gy' as string]: '50%',
    ['--tilt-glow' as string]: '0',
    ...style,
  } as React.CSSProperties;

  const combinedClassName = `gpa-tilt-card relative ${className}`;

  if (as === 'div') {
    return (
      <div
        ref={(el) => {
          cardRef.current = el;
        }}
        className={combinedClassName}
        style={mergedStyle}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        {...rest}
      >
        {children}
        <span aria-hidden="true" className="gpa-tilt-sheen" />
      </div>
    );
  }

  return (
    <article
      ref={(el) => {
        cardRef.current = el;
      }}
      className={combinedClassName}
      style={mergedStyle}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...rest}
    >
      {children}
      <span aria-hidden="true" className="gpa-tilt-sheen" />
    </article>
  );
};
