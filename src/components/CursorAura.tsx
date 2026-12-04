import React, { useEffect, useRef } from 'react';

export const CursorAura: React.FC = () => {
  const glowRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || reducedMotion) return;

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let gx = mx;
    let gy = my;
    let rx = mx;
    let ry = my;
    let visible = false;
    let scale = 1;
    let targetScale = 1;
    let isDarkSurface = false;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      visible = true;

      const target = e.target as HTMLElement | null;
      if (target) {
        const interactive = target.closest('a, button, [role="button"], [data-cursor="tilt"], canvas, input, select');
        const onCanvas = target.tagName === 'CANVAS';
        targetScale = onCanvas ? 1.75 : interactive ? 1.45 : 1;
        isDarkSurface = Boolean(target.closest('.bg-\\[\\#2B1F14\\], .hiven-scene'));
      }
    };

    const onLeave = () => {
      visible = false;
    };

    const onDown = () => {
      targetScale = 0.82;
    };
    const onUp = () => {
      targetScale = 1.25;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });

    const tick = () => {
      gx += (mx - gx) * 0.1;
      gy += (my - gy) * 0.1;
      rx += (mx - rx) * 0.22;
      ry += (my - ry) * 0.22;
      scale += (targetScale - scale) * 0.18;

      if (glowRef.current) {
        glowRef.current.style.opacity = visible ? '1' : '0';
        glowRef.current.style.transform = `translate3d(${gx - 180}px, ${gy - 180}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.opacity = visible ? '1' : '0';
        ringRef.current.style.transform = `translate3d(${rx - 18}px, ${ry - 18}px, 0) scale(${scale})`;
        ringRef.current.style.borderColor = isDarkSurface
          ? 'rgba(246, 238, 226, 0.55)'
          : 'rgba(199, 154, 103, 0.72)';
      }
      if (dotRef.current) {
        dotRef.current.style.opacity = visible ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${mx - 3}px, ${my - 3}px, 0)`;
        dotRef.current.style.backgroundColor = isDarkSurface ? '#FAF4EC' : '#8A5F33';
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden" aria-hidden="true">
      <div
        ref={glowRef}
        className="w-[360px] h-[360px] rounded-full opacity-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle, rgba(199, 154, 103, 0.16) 0%, rgba(199, 154, 103, 0.05) 45%, transparent 72%)',
          willChange: 'transform, opacity',
        }}
      />
      <div
        ref={ringRef}
        className="fixed top-0 left-0 w-9 h-9 rounded-full border opacity-0 transition-opacity duration-200"
        style={{
          willChange: 'transform, opacity',
          boxShadow: '0 0 14px rgba(199, 154, 103, 0.18)',
        }}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full opacity-0 transition-opacity duration-150"
        style={{ willChange: 'transform, opacity' }}
      />
    </div>
  );
};
