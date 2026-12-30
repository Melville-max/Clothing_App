import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";
import { cn } from "@/utils/cn";

interface SplitRevealProps {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** "scroll" ties the reveal to scroll progress; "load" plays it on arrival. */
  when?: "scroll" | "load";
  id?: string;
}

/** Heading whose lines rise out of a mask. */
export function SplitReveal({
  as: Tag = "h2",
  children,
  className,
  when = "scroll",
  id,
}: SplitRevealProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const split = SplitText.create(ref.current, {
          type: "lines",
          mask: "lines",
          linesClass: "split-line",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 112,
              rotate: 2,
              transformOrigin: "0% 100%",
              stagger: 0.12,
              duration: 1.1,
              ease: when === "load" ? "power4.out" : "power2.out",
              scrollTrigger:
                when === "scroll"
                  ? { trigger: ref.current, start: "top 94%", end: "top 58%", scrub: 0.7 }
                  : undefined,
            }),
        });
        return () => split.revert();
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} className={cn(className)}>
      {children}
    </Tag>
  );
}
