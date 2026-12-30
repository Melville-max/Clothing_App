import { getCollection, inCollection } from "@/data/products";
import { ButtonLink } from "../Button";
import { ParallaxImage } from "../ParallaxImage";
import { ProductCard } from "../ProductCard";
import { ProductGrid } from "../ProductGrid";
import { SplitReveal } from "../SplitReveal";

export function EssentialCollection() {
  const collection = getCollection("essential")!;
  return (
    <section aria-labelledby="essential" className="px-(--gutter)">
      <div className="px-page rounded-panel bg-beige/55 py-20 md:py-28">
        <div className="mb-12 grid gap-6 md:mb-16 lg:grid-cols-2 lg:items-end">
          <SplitReveal id="essential" className="type-title">
            Essential Collection
          </SplitReveal>
          <div className="lg:justify-self-end">
            <p className="max-w-[42ch] text-lg">{collection.intro}</p>
            <ButtonLink tone="outline" to="/shop?collection=essential" className="mt-6">
              Shop essentials
            </ButtonLink>
          </div>
        </div>

        <div className="grid gap-x-[3.2vw] gap-y-12 lg:grid-cols-[1.08fr_1fr]">
          <div className="lg:sticky lg:top-(--gutter) lg:h-[calc(100svh-2*var(--gutter))]">
            <ParallaxImage
              name="essential-lead"
              sizes="(min-width: 1024px) 48vw, 92vw"
              className="aspect-[4/5] h-full w-full lg:aspect-auto"
            />
          </div>
          <ProductGrid className="grid-cols-2 gap-x-3 gap-y-10 md:gap-x-6 md:gap-y-16 lg:py-[12vh]">
            {inCollection("essential").slice(0, 6).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ProductGrid>
        </div>
      </div>
    </section>
  );
}
