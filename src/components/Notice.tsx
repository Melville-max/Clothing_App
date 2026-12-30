import { useRef } from "react";
import { useStore } from "@/context/StoreContext";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

/** Short confirmation for wishlist changes. */
export function Notice() {
  const { notice } = useStore();
  const ref = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      if (!notice || !ref.current || prefersReducedMotion()) return;
      gsap.fromTo(ref.current, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5 });
    },
    { dependencies: [notice?.id] },
  );

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(1.25rem+var(--safe-bottom))] z-50 flex justify-center"
    >
      {notice && (
        <p
          ref={ref}
          className="rounded-control bg-navy px-5 py-3 text-center text-sm text-ivory shadow-[0_16px_40px_-12px_rgb(13_27_42/0.6)] inset-ring inset-ring-ivory/15"
        >
          {notice.text}
        </p>
      )}
    </div>
  );
}
