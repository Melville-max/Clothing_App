import { useRef } from "react";
import { Link } from "react-router-dom";
import { useStore } from "@/context/StoreContext";
import type { ImageKey } from "@/data/images";
import { getCollection, getProduct } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn } from "@/utils/cn";
import { Button, ButtonLink } from "../Button";
import { Img } from "../Img";
import { SplitReveal } from "../SplitReveal";

const PANELS = [
  { id: "aldwyn-belted-coat", surface: "bg-slate text-ivory", dark: true },
  { id: "isola-coat", surface: "bg-beige text-navy", dark: false },
  { id: "harcourt-trench", surface: "bg-sage text-navy", dark: false },
  { id: "marlow-trench", surface: "bg-navy-soft text-ivory", dark: true },
];

/** Each coat pins in place while the next slides over it. */
export function OuterwearEdit() {
  const root = useRef<HTMLElement>(null);
  const { setQuickViewId } = useStore();
  const collection = getCollection("outerwear-edit")!;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const panels = gsap.utils.toArray<HTMLElement>("[data-panel]");
        const last = panels[panels.length - 1];
        panels.forEach((panel, i) => {
          const image = panel.querySelector("[data-panel-image]");
          gsap.fromTo(
            image,
            { yPercent: 6, scale: 1.08 },
            {
              yPercent: 0,
              scale: 1,
              ease: "none",
              scrollTrigger: { trigger: panel, start: "top bottom", end: "top top", scrub: true },
            },
          );
          if (panel === last) return;
          const card = panel.firstElementChild;
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: panel,
                start: "top top",
                endTrigger: last,
                end: "top top",
                pin: true,
                pinSpacing: false,
                scrub: true,
              },
            })
            // Recede over the first panel's worth of travel, whatever the total.
            .to(card, { scale: 0.93, yPercent: -2, duration: 1 }, 0)
            .to(card, { autoAlpha: i < panels.length - 2 ? 0 : 1, duration: 0.01 }, 1.05)
            .set({}, {}, panels.length - 1 - i + (i < panels.length - 2 ? 0 : 0.05));
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="outerwear" className="isolate pt-24 md:pt-36">
      <div className="px-page mb-14 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <SplitReveal id="outerwear" className="type-title">
          Outerwear Edit
        </SplitReveal>
        <div>
          <p className="max-w-[42ch] text-lg text-slate">{collection.intro}</p>
          <ButtonLink tone="outline" to="/shop?collection=outerwear-edit" className="mt-6">
            Shop the edit
          </ButtonLink>
        </div>
      </div>

      {PANELS.map(({ id, surface, dark }, i) => {
        const product = getProduct(id);
        if (!product) return null;
        return (
          <div
            key={id}
            data-panel
            style={{ zIndex: i + 1 }}
            className="relative h-svh min-h-[32rem] p-(--gutter) lg:min-h-[36rem]"
          >
            <article
              className={cn(
                "grid h-full grid-rows-[minmax(0,1fr)_auto] overflow-hidden rounded-panel will-change-transform lg:grid-cols-2 lg:grid-rows-1",
                surface,
                dark && "on-dark",
              )}
            >
              <Link
                to={`/product/${id}`}
                tabIndex={-1}
                aria-hidden
                className="relative m-3 block overflow-hidden rounded-card"
              >
                <div data-panel-image className="absolute inset-0 will-change-transform">
                  <Img name={product.images[0] as ImageKey} sizes="(min-width: 1024px) 50vw, 95vw" />
                </div>
              </Link>
              <div className="flex flex-col px-5 pt-2 pb-[calc(1.75rem+var(--safe-bottom))] md:px-(--page) lg:justify-end lg:pb-16">
                <h3 className="type-title max-lg:text-[2.25rem]">{product.name}</h3>
                <p className="mt-3 max-w-[40ch] text-lg leading-snug max-md:text-base lg:mt-6">
                  {product.summary}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4 lg:mt-9">
                  <p className="text-lg tabular-nums">{formatPrice(product.price)}</p>
                  <div className="flex gap-3">
                    <Button
                      tone={dark ? "ivory" : "navy"}
                      aria-label={`Choose size for ${product.name}`}
                      onClick={() => setQuickViewId(id)}
                      className="px-5"
                    >
                      Choose size
                    </Button>
                    <ButtonLink
                      tone={dark ? "outline-light" : "outline"}
                      to={`/product/${id}`}
                      aria-label={`View ${product.name}`}
                      className="px-5"
                    >
                      Details
                    </ButtonLink>
                  </div>
                </div>
              </div>
            </article>
          </div>
        );
      })}
    </section>
  );
}
