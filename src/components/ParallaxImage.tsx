import { useRef } from "react";
import type { ImageKey } from "@/data/images";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn } from "@/utils/cn";
import { Img } from "./Img";

interface ParallaxImageProps {
  name: ImageKey;
  sizes: string;
  className?: string;
  /** Percent of the image's own height it travels while crossing the screen. */
  travel?: number;
  eager?: boolean;
  alt?: string;
}

/** Rounded frame whose photograph drifts and settles as the page scrolls. */
export function ParallaxImage({
  name,
  sizes,
  className,
  travel = 7,
  eager,
  alt,
}: ParallaxImageProps) {
  const frame = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          "[data-drift]",
          { yPercent: -travel, scale: 1.10 + travel / 100 },
          {
            yPercent: travel,
            scale: 1.06 + travel / 100,
            ease: "none",
            scrollTrigger: {
              trigger: frame.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    },
    { scope: frame },
  );

  return (
    <div ref={frame} className={cn("relative overflow-hidden rounded-card", className)}>
      <div data-drift className="absolute inset-0 will-change-transform">
        <Img name={name} sizes={sizes} eager={eager} alt={alt} />
      </div>
    </div>
  );
}
