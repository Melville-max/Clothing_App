import { useRef, type ReactNode } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/utils/cn";

interface ProductGridProps {
  children: ReactNode;
  className?: string;
  /** Changing this re-runs the reveal, e.g. when a filter changes. */
  revealKey?: string;
}

/**
 * Reveals product cards progressively: each photograph is uncovered from its
 * lower edge, in step with how far its card has travelled up the screen.
 */
export function ProductGrid({ children, className, revealKey = "" }: ProductGridProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-product]", ref.current);
        const lefts = [...new Set(cards.map((c) => Math.round(c.offsetLeft)))].sort((a, b) => a - b);

        cards.forEach((card) => {
          // Cards further right begin a little later, which gives the row its stagger.
          const lag = Math.max(0, lefts.indexOf(Math.round(card.offsetLeft))) * 50;
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: card,
                start: `top bottom-=${lag}`,
                end: `top 66%-=${lag}`,
                scrub: 0.6,
              },
            })
            .fromTo(
              card.querySelector("[data-product-frame]"),
              { "--clip-t": "46%", y: 70 },
              { "--clip-t": "0%", y: 0 },
              0,
            )
            .fromTo(card.querySelector("[data-product-image]"), { scale: 1.3 }, { scale: 1 }, 0)
            .fromTo(
              card.querySelector("[data-product-copy]"),
              { autoAlpha: 0 },
              { autoAlpha: 1, duration: 0.3 },
              0.2,
            );
        });
        ScrollTrigger.refresh();
      });
    },
    { scope: ref, dependencies: [revealKey], revertOnUpdate: true },
  );

  return (
    <div ref={ref} className={cn("grid", className)}>
      {children}
    </div>
  );
}
