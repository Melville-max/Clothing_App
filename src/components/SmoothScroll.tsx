import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import Lenis from "lenis";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap";
import { scrollToY, setLenis } from "@/lib/scroll";

/** Where each history entry was left, so Back returns to the same place. */
const positions = new Map<string, number>();

/** Runs Lenis on GSAP's ticker so scroll position and ScrollTrigger share one clock. */
export function SmoothScroll() {
  const { pathname, search, key: historyKey } = useLocation();
  // Hand-typed hash URLs all share one history key, so the path is part of ours.
  const key = `${historyKey}${pathname}`;
  const navigation = useNavigationType();
  const currentKey = useRef(key);
  const lastPath = useRef<string | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({ lerp: 0.095, wheelMultiplier: 0.95, anchors: false });
    const tick = (time: number) => lenis.raf(time * 1000);

    lenisRef.current = lenis;
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      lenisRef.current = null;
      setLenis(null);
    };
  }, []);

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    const remember = () => positions.set(currentKey.current, window.scrollY);
    window.addEventListener("scroll", remember, { passive: true });
    return () => window.removeEventListener("scroll", remember);
  }, []);

  // New page: start at the top. Filter changes on the same page keep position.
  useLayoutEffect(() => {
    currentKey.current = key;
    if (lastPath.current !== pathname) scrollToY(0, true);
  }, [pathname, key]);

  // Orientation changes and window resizing move pinned sections around, so
  // re-measure once the layout has settled. Debounced: rotating a phone can
  // fire many resize events in a row.
  useEffect(() => {
    let timer = 0;
    const recalc = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        lenisRef.current?.resize();
        ScrollTrigger.refresh();
      }, 220);
    };
    window.addEventListener("resize", recalc);
    window.addEventListener("orientationchange", recalc);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", recalc);
      window.removeEventListener("orientationchange", recalc);
    };
  }, []);

  // Re-measure once the new page and its fonts have settled, then restore on Back.
  useEffect(() => {
    let cancelled = false;
    const changedPage = lastPath.current !== pathname;
    const saved = changedPage && navigation === "POP" ? positions.get(key) : undefined;

    const frame = requestAnimationFrame(() => {
      if (cancelled) return;
      lastPath.current = pathname;
      // Pins removed with the old page leave a remembered position behind.
      if (changedPage) ScrollTrigger.clearScrollMemory();
      ScrollTrigger.refresh();
      if (changedPage) scrollToY(saved ?? 0, true);
    });
    void document.fonts?.ready.then(() => !cancelled && ScrollTrigger.refresh());
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [pathname, search, navigation, key]);

  return null;
}
