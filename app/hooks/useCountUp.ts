import { useEffect, useState } from "react";

interface UseCountUpOptions {
  duration?: number;
}

export function useCountUp(
  target: number,
  options?: UseCountUpOptions,
): number {
  const duration = options?.duration ?? 900;
  const [value, setValue] = useState(target);

  useEffect(() => {
    // Check for prefers-reduced-motion
    let prefersReduced = false;
    try {
      prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
    } catch {
      // matchMedia not available in test environment, default to false
      prefersReduced = false;
    }

    if (prefersReduced) {
      setValue(target);
      return;
    }

    // Start from 0 and animate to target
    setValue(0);

    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Apply cubic-bezier(.2,.7,.1,1) easing
      const eased = cubicBezier(progress, 0.2, 0.7, 0.1, 1);
      const current = Math.round(target * eased);

      setValue(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [target, duration]);

  return value;
}

// Cubic Bezier easing function
function cubicBezier(
  t: number,
  p0: number,
  p1: number,
  p2: number,
  p3: number,
): number {
  const mt = 1 - t;
  return (
    mt * mt * mt * p0 +
    3 * mt * mt * t * p1 +
    3 * mt * t * t * p2 +
    t * t * t * p3
  );
}
