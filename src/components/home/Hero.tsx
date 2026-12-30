import { useRef } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";
import { ButtonLink } from "../Button";
import { Img } from "../Img";

/**
 * Pinned opening. Scroll pushes the camera towards the walker, then a second
 * photograph opens out from the point where they stand.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      /** Builds the pinned scrub timeline for the given pin length. */
      const build = (end: string) => {
        // Arrival, played once. Uses inner wrappers so it never fights the scrub.
        const split = SplitText.create("[data-hero-title]", {
          type: "lines,words",
          mask: "lines",
          linesClass: "split-line",
        });
        gsap
          .timeline({ defaults: { ease: "power4.out" } })
          .from("[data-hero-settle]", { scale: 1.22, duration: 2.4, ease: "power3.out" }, 0)
          .from(split.words, { yPercent: 115, duration: 1.3, stagger: 0.07 }, 0.25)
          .from("[data-hero-foot] > *", { y: 28, autoAlpha: 0, duration: 1, stagger: 0.1 }, 0.8);

        // Everything below is driven by scroll progress.
        const scrub = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end,
            pin: "[data-hero-stage]",
            scrub: 0.6,
            anticipatePin: 1,
          },
        });
        scrub
          .to("[data-hero-zoom]", { scale: 1.75, duration: 1, ease: "power1.in" }, 0)
          .to("[data-hero-copy]", { yPercent: -46, autoAlpha: 0, duration: 0.42 }, 0.04)
          .to("[data-hero-foot]", { y: 70, autoAlpha: 0, duration: 0.28 }, 0)
          .fromTo(
            "[data-hero-second]",
            {
              "--clip-t": "63%",
              "--clip-r": "49%",
              "--clip-b": "27%",
              "--clip-l": "49%",
              "--clip-radius": "20px",
              autoAlpha: 0,
            },
            { autoAlpha: 1, duration: 0.05 },
            0.3,
          )
          .to(
            "[data-hero-second]",
            {
              "--clip-t": "0%",
              "--clip-r": "0%",
              "--clip-b": "0%",
              "--clip-l": "0%",
              "--clip-radius": "32px",
              duration: 0.62,
              ease: "power2.inOut",
            },
            0.34,
          )
          .fromTo(
            "[data-hero-second-image]",
            { scale: 1.5 },
            { scale: 1.04, duration: 0.8, ease: "power1.out" },
            0.34,
          )
          .fromTo(
            "[data-hero-second-copy] > *",
            { y: 60, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.22, stagger: 0.07, ease: "power2.out" },
            0.84,
          )
          .to({}, { duration: 0.12 });

        return () => split.revert();
      };


      // Desktop: 1024px and above
      mm.add(
        `${MOTION_OK} and (min-width: 1024px)`,
        () => build("+=300%"),
      );

      mm.add(
        `${MOTION_OK} and (max-width: 1023px)`,
        () => build("+=220%"),
      );

    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="Winter campaign">
      <div data-hero-stage className="on-dark h-svh min-h-[30rem] p-(--gutter) lg:min-h-[34rem]">
        <div className="relative h-full overflow-hidden rounded-panel bg-slate text-ivory">
          <div data-hero-zoom className="absolute inset-0 origin-[50%_62%] will-change-transform">
            <div data-hero-settle className="absolute inset-0 origin-[50%_62%]">
              <Img name="hero-walk" sizes="(min-aspect-ratio: 3/2) 100vw, 150vh" eager />
            </div>
          </div>
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-b from-navy/75 via-navy/25 via-50% to-navy/80"
          />

          <div
            data-hero-copy
            className="absolute inset-x-0 top-[calc(var(--header-h)+var(--safe-top)+3svh)] px-5 text-center"
          >
            <h1
              data-hero-title
              className="font-display text-[clamp(2.9rem,min(10.4vw,19svh),11.5rem)] leading-[0.95] tracking-[-0.03em]"
            >
              Dressed for <br />
              the long walk
            </h1>
          </div>

          <div
            data-hero-foot
            className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-5 px-6 pb-[calc(2rem+var(--safe-bottom))] text-center md:gap-6 md:pb-11"
          >
            <p className="max-w-[38ch] text-base leading-snug md:text-lg">
              Coats, tailoring and knitwear in natural cloth, cut to be worn for years.
            </p>
            <div className="flex w-full max-w-md flex-wrap justify-center gap-3">
              <ButtonLink tone="ivory" to="/shop?collection=new-arrivals" className="w-full">
                Shop new arrivals
              </ButtonLink>
              <ButtonLink tone="outline-light" to="/story" className="w-full">
                Our story
              </ButtonLink>
            </div>
          </div>

          <div
            data-hero-second
            className="clip-window absolute inset-0 overflow-hidden rounded-panel motion-reduce:hidden"
          >
            <div data-hero-second-image className="absolute inset-0 will-change-transform">
              <Img name="hero-pair" sizes="(min-aspect-ratio: 3/2) 100vw, 150vh" />
            </div>
            <div
              aria-hidden
              className="absolute inset-0 bg-linear-to-t from-navy/90 via-navy/30 via-45% to-transparent"
            />
            <div
              data-hero-second-copy
              className="px-page absolute inset-x-0 bottom-0 flex flex-col items-start gap-6 pb-[calc(2.5rem+var(--safe-bottom))] md:flex-row md:items-end md:justify-between md:pb-14"
            >
              <p className="type-title max-w-[13ch]">Cloth that softens each winter</p>
              <ButtonLink tone="ivory" to="/shop?collection=outerwear-edit">
                Shop the outerwear
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
