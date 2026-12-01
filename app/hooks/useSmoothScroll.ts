import { useEffect, useRef } from "react";
import Lenis from "lenis";

let lenisInstance: Lenis | null = null;

export function useSmoothScroll() {
  const rafRef = useRef<number>();
  const prefersReducedMotion = useRef(false);

  useEffect(() => {
    // Check prefers-reduced-motion
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    prefersReducedMotion.current = mediaQuery.matches;

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion.current = e.matches;
      if (e.matches && lenisInstance) {
        lenisInstance.destroy();
        lenisInstance = null;
      } else if (!e.matches && !lenisInstance) {
        initLenis();
      }
    };

    mediaQuery.addEventListener("change", handleMotionChange);

    function initLenis() {
      if (prefersReducedMotion.current) return;

      lenisInstance = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        syncTouch: false,
      });

      function raf(time: number) {
        lenisInstance?.raf(time);
        rafRef.current = requestAnimationFrame(raf);
      }

      rafRef.current = requestAnimationFrame(raf);
    }

    if (!prefersReducedMotion.current) {
      initLenis();
    }

    return () => {
      mediaQuery.removeEventListener("change", handleMotionChange);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      if (lenisInstance) {
        lenisInstance.destroy();
        lenisInstance = null;
      }
    };
  }, []);

  return lenisInstance;
}

export function scrollToId(id: string) {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const element = document.getElementById(id);
  if (!element) return;

  if (prefersReducedMotion || !lenisInstance) {
    // Native fallback
    const topbarHeight =
      parseInt(
        getComputedStyle(document.documentElement).getPropertyValue(
          "--topbar-h",
        ),
      ) || 64;
    const offset = topbarHeight + 16;
    const scrollTop =
      element.getBoundingClientRect().top + window.scrollY - offset;

    window.scrollTo({
      top: scrollTop,
      behavior: "auto",
    });
  } else {
    // Lenis smooth scroll with offset
    const topbarHeight =
      parseInt(
        getComputedStyle(document.documentElement).getPropertyValue(
          "--topbar-h",
        ),
      ) || 64;
    const offset = topbarHeight + 16;
    lenisInstance.scrollTo(element, {
      offset: -offset,
    });
  }

  // Focus the first focusable child without causing a second jump
  const focusableElements = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
  );
  if (focusableElements.length > 0) {
    (focusableElements[0] as HTMLElement).focus({ preventScroll: true });
  }
}

export function stopLenis() {
  if (lenisInstance) {
    lenisInstance.stop();
  }
}

export function startLenis() {
  if (lenisInstance) {
    lenisInstance.start();
  }
}
