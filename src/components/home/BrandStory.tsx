import { useRef } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";
import { ButtonLink } from "../Button";
import { ParallaxImage } from "../ParallaxImage";

/** The brand's statement inks in word by word as it is scrolled through. */
export function BrandStory() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const split = SplitText.create("[data-statement]", { type: "words" });
        gsap.fromTo(
          split.words,
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.12,
            scrollTrigger: {
              trigger: "[data-statement]",
              start: "top 82%",
              end: "bottom 48%",
              scrub: 0.4,
            },
          },
        );
        return () => split.revert();
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="story" className="px-(--gutter)">
      <div className="px-page rounded-panel bg-sage/30 py-24 md:py-36">
        <h2 id="story" className="sr-only">
          The OAKORY story
        </h2>
        <p
          data-statement
          className="max-w-[24ch] font-display text-[clamp(2.1rem,5.1vw,5.4rem)] leading-[1.06] tracking-[-0.02em]"
        >
          An oak takes its time, and so do we. We start with the cloth, cut for the way a body
          moves, and finish the inside as carefully as the outside.
        </p>

        <div className="mt-20 grid items-end gap-8 md:mt-32 md:grid-cols-12 md:gap-[3vw]">
          <ParallaxImage
            name="atelier-machine"
            sizes="(min-width: 768px) 55vw, 92vw"
            className="aspect-[4/5] md:col-span-7 md:aspect-[5/6]"
            travel={9}
          />
          <div className="md:col-span-5">
            <ParallaxImage
              name="atelier-needle"
              sizes="(min-width: 768px) 38vw, 92vw"
              className="aspect-[4/3]"
              travel={5}
            />
            <p className="mt-8 max-w-[44ch] text-lg">
              Every OAKORY piece is planned to be let out, taken in and mended. Seams carry spare
              cloth, and buttons are sewn to be sewn again.
            </p>
            <ButtonLink to="/story" className="mt-7">
              Read our story
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
