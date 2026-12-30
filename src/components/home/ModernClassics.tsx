import { useRef, useState } from "react";
import { useStore } from "@/context/StoreContext";
import type { ImageKey } from "@/data/images";
import { getCollection, getProduct } from "@/data/products";
import type { Product } from "@/data/types";
import { formatPrice } from "@/lib/format";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrollToY } from "@/lib/scroll";
import { cn } from "@/utils/cn";
import { Button, ButtonLink } from "../Button";
import { Img } from "../Img";
import { SplitReveal } from "../SplitReveal";

const LOOKS = ["solent-suit", "rowe-suit", "alder-blazer"];

/** Pinned tailoring story: scroll wipes one look over the last. */
export function ModernClassics() {
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const { setQuickViewId } = useStore();
  const looks = LOOKS.map(getProduct).filter((p): p is Product => !!p);
  const collection = getCollection("modern-classics")!;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      /** Builds the pinned look-over-look timeline; `per`/`base` shape the pin length. */
      const build = (per: number, base: number) => {
        const frames = gsap.utils.toArray<HTMLElement>("[data-look]");
        // Set the initial outfit stacking order.
        frames.forEach((frame, i) => {
          gsap.set(frame, {
            "--clip-t": i === 0 ? "0%" : "100%",
            zIndex: i + 1,
          });
        });
        const steps = frames.length - 1;
        const timeline = gsap.timeline({
          defaults: { ease: "power1.inOut", duration: 1 },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: `+=${steps * per + base}%`,
            pin: "[data-classics-stage]",
            scrub: 0.5,
            anticipatePin: 1,
            onUpdate: (self) =>
              setActive(Math.min(steps, Math.floor(self.progress * steps + 0.5))),
          },
        });
        frames.forEach((frame, i) => {
          if (i === 0) return;
          const at = (i - 1) * 1.15 + 0.15;
          timeline
            .fromTo(
              frame,
              { "--clip-t": "100%" },
              { "--clip-t": "0%" },
              at,
            )
            .fromTo(frame.firstElementChild, { yPercent: 22, scale: 1.25 }, { yPercent: 0, scale: 1 }, at)
            .to(frames[i - 1].firstElementChild, { yPercent: -14, scale: 1.12 }, at);
        });
        timeline.to({}, { duration: 0.15 });
        trigger.current = timeline.scrollTrigger ?? null;
        return () => {
          trigger.current = null;
        };
      };

      // Desktop animation
      mm.add(
        `${MOTION_OK} and (min-width: 1024px)`,
        () => build(120, 40),
      );

      // Mobile and tablet animation
      mm.add(
        `${MOTION_OK} and (max-width: 1023px)`,
        () => build(90, 30),
      );
    },
    { scope: root },
  );

  const show = (index: number) => {
    const st = trigger.current;
    if (!st) return setActive(index);
    scrollToY(st.start + (index / (looks.length - 1)) * (st.end - st.start - 2) + 1);
  };

  const current = looks[active];

  return (
    <section ref={root} aria-labelledby="modern-classics">
      <div data-classics-stage className="on-dark h-svh min-h-[32rem] p-(--gutter) lg:min-h-[38rem]">
        <div className="grid h-full grid-rows-[minmax(0,1fr)_auto] overflow-hidden rounded-panel bg-navy text-ivory lg:grid-cols-[1.05fr_1fr] lg:grid-rows-1">
          <div className="order-2 flex flex-col justify-between gap-5 px-5 pt-1 pb-6 md:px-(--page) lg:order-1 lg:pt-[calc(var(--header-h)+3vh)] lg:pb-14">
            <div className="max-lg:contents">
              <SplitReveal id="modern-classics" className="type-title max-lg:text-[2.5rem]">
                Modern Classics
              </SplitReveal>
              <p className="mt-6 max-w-[40ch] text-lg text-ivory/85 max-lg:hidden">
                {collection.intro}
              </p>
            </div>

            <div>
              <ul className="flex flex-wrap gap-x-5 gap-y-1 lg:block">
                {looks.map((look, i) => (
                  <li key={look.id}>
                    <button
                      type="button"
                      aria-pressed={active === i}
                      onClick={() => show(i)}
                      className={cn(
                        "min-h-12 py-1.5 text-left font-display text-base leading-tight transition-[color,translate] duration-500 ease-lux hover:text-ivory lg:text-[clamp(1.75rem,3vw,3rem)]",
                        active === i
                          ? "text-beige lg:translate-x-3"
                          : "text-ivory/55",
                      )}
                    >
                      {look.name}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4 lg:mt-8">
                <p className="text-lg tabular-nums" aria-live="polite">
                  <span className="sr-only">{current.name}, </span>
                  {formatPrice(current.price)}
                </p>
                <div className="flex gap-3">
                  <Button
                    tone="beige"
                    aria-label={`Choose size for ${current.name}`}
                    onClick={() => setQuickViewId(current.id)}
                    className="px-5"
                  >
                    Choose size
                  </Button>
                  <ButtonLink
                    tone="outline-light"
                    to="/shop?collection=modern-classics"
                    className="px-5"
                  >
                    See all
                  </ButtonLink>
                </div>
              </div>
            </div>
          </div>

          <div className="relative order-1 m-3 lg:order-2">
            {looks.map((look, i) => (
              <div
                key={look.id}
                data-look
                className={cn(
                  "clip-window absolute inset-0 overflow-hidden rounded-card",
                  active !== i && "motion-reduce:hidden",
                )}
              >
                <div className="absolute inset-0 will-change-transform">
                  <Img name={look.images[0] as ImageKey} sizes="(min-width: 1024px) 50vw, 95vw" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
