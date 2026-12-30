import { useState } from "react";
import { featured } from "@/data/products";
import type { Category } from "@/data/types";
import { ButtonLink } from "../Button";
import { FilterChips } from "../FilterChips";
import { ProductCard } from "../ProductCard";
import { ProductGrid } from "../ProductGrid";
import { SplitReveal } from "../SplitReveal";

type Filter = "Everything" | Category;

export function FeaturedProducts() {
  const [filter, setFilter] = useState<Filter>("Everything");
  const options: Filter[] = ["Everything", ...new Set(featured.map((p) => p.category))];
  const shown = featured.filter((p) => filter === "Everything" || p.category === filter);

  return (
    <section aria-labelledby="featured" className="px-page py-24 md:py-36">
      <div className="mb-12 flex flex-col gap-8 md:mb-16 lg:flex-row lg:items-end lg:justify-between">
        <SplitReveal id="featured" className="type-title max-w-[12ch]">
          Pieces we reach for first
        </SplitReveal>
        <FilterChips label="Filter by category" options={options} value={filter} onChange={setFilter} />
      </div>
      <ProductGrid
        revealKey={filter}
        className="min-h-[30rem] grid-cols-2 gap-x-3 gap-y-10 md:gap-x-6 md:gap-y-16 lg:grid-cols-4"
      >
        {shown.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </ProductGrid>
      <div className="mt-14 flex justify-center">
        <ButtonLink to="/shop">Shop all clothing</ButtonLink>
      </div>
    </section>
  );
}
