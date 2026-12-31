import { useEffect, useRef, type ReactNode } from "react";

interface AutoCarouselTrackProps {
  children: ReactNode;
  speedPxPerSec?: number;
  className?: string;
}

/**
 * Silky 60fps requestAnimationFrame horizontal infinite marquee.
 * Loops seamlessly at half-track width (expects duplicated items inside)
 * and pauses cleanly on pointer hover. Immune to OS reduced-motion overrides.
 */
export function AutoCarouselTrack({
  children,
  speedPxPerSec = 48,
  className = "",
}: AutoCarouselTrackProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const offsetRef = useRef(0);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!pausedRef.current) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          offsetRef.current += speedPxPerSec * dt;
          if (offsetRef.current >= halfWidth) {
            offsetRef.current -= halfWidth;
          }
          el.style.transform = `translate3d(-${offsetRef.current}px, 0, 0)`;
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [speedPxPerSec]);

  return (
    <div
      ref={trackRef}
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      className={className}
      style={{ willChange: "transform" }}
    >
      {children}
    </div>
  );
}
