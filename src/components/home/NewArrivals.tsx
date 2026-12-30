import { useRef } from "react";
import { getCollection, inCollection } from "@/data/products";
import { DESKTOP, gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrollToY } from "@/lib/scroll";
import { cn } from "@/utils/cn";
import { ButtonLink } from "../Button";
import { ProductCard } from "../ProductCard";
import { SplitReveal } from "../SplitReveal";

/** Desktop: a pinned rail that travels sideways with the scroll. Touch: a swipe rail. */
export function NewArrivals() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const collection = getCollection("new-arrivals")!;
  const items = inCollection("new-arrivals");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
        const rail = track.current!;
        const distance = () => rail.scrollWidth - window.innerWidth;

        const travel = gsap.to(rail, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: "[data-rail-stage]",
            scrub: 0.5,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        gsap.utils.toArray<HTMLElement>("[data-product]", rail).forEach((card) => {
          const frame = card.querySelector("[data-product-frame]");
          const image = card.querySelector("[data-product-image]");
          gsap.fromTo(
            image,
            { xPercent: -8, scale: 1.18 },
            {
              xPercent: 8,
              scale: 1.18,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                containerAnimation: travel,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
          gsap.fromTo(
            frame,
            { "--clip-l": "42%" },
            {
              "--clip-l": "0%",
              ease: "none",
              scrollTrigger: {
                trigger: card,
                containerAnimation: travel,
                start: "left 100%",
                end: "left 68%",
                scrub: true,
              },
            },
          );
        });

        // Keyboard users: bring a focused card into view by moving the page.
        const onFocus = (event: FocusEvent) => {
          const target = event.target as HTMLElement;
          const card = target.closest<HTMLElement>("[data-rail-item]");
          const st = travel.scrollTrigger as ScrollTrigger;
          if (!card || !target.matches(":focus-visible")) return;
          const wanted = card.offsetLeft - window.innerWidth * 0.3;
          scrollToY(st.start + gsap.utils.clamp(0, distance(), wanted));
        };
        rail.addEventListener("focusin", onFocus);
        return () => rail.removeEventListener("focusin", onFocus);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="new-arrivals">
      <div
        data-rail-stage
        className="overflow-clip py-24 lg:h-svh lg:min-h-[38rem] lg:py-0"
      >
        <div
          ref={track}
          className="relative grid gap-10 px-5 lg:flex lg:h-full lg:w-max lg:items-center lg:gap-[3.2vw] lg:px-(--page)"
        >
          <div className="w-full shrink-0 lg:w-[33vw] lg:pt-(--header-h)">
            <SplitReveal id="new-arrivals" className="type-title">
              New Arrivals
            </SplitReveal>
            <p className="mt-6 max-w-[36ch] text-lg text-slate">{collection.intro}</p>
            <ButtonLink to="/shop?collection=new-arrivals" className="mt-8">
              See all new arrivals
            </ButtonLink>
          </div>

          <div className="no-scrollbar touch-rail -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 lg:contents">
            {items.map((product, i) => {
              const tall = i % 2 === 0;
              return (
                <div
                  key={product.id}
                  data-rail-item
                  className={cn(
                    "w-[74vw] max-w-88 shrink-0 snap-start lg:max-w-none",
                    tall
                      ? "lg:mt-[calc(var(--header-h)*0.7)] lg:w-[calc(66svh*0.75)]"
                      : "lg:mt-[22svh] lg:w-[calc(50svh*0.75)]",
                  )}
                >
                  <ProductCard product={product} sizes="(min-width: 1024px) 40vw, 74vw" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
