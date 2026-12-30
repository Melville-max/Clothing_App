import type Lenis from "lenis";

/** The single Lenis instance, shared so overlays and links can drive it. */
let instance: Lenis | null = null;
let locks = 0;

export const setLenis = (lenis: Lenis | null) => {
  instance = lenis;
  if (locks > 0) lenis?.stop();
};

export function scrollToY(target: number, immediate = false) {
  // Jumps move the window first: Lenis skips a jump it believes it already made.
  if (immediate) window.scrollTo({ top: target, behavior: "instant" });
  if (instance) {
    // Lenis measures the page lazily; a route change needs the new height now.
    instance.resize();
    instance.scrollTo(target, { immediate, force: true, duration: 1.3 });
    return;
  }
  window.scrollTo({ top: target, behavior: "auto" });
}

/** Reference counted, so stacked overlays (bag + size guide) unlock once. */
export function lockScroll() {
  locks += 1;
  instance?.stop();
  document.documentElement.style.overflow = "hidden";
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks -= 1;
    if (locks > 0) return;
    document.documentElement.style.overflow = "";
    instance?.start();
  };
}
