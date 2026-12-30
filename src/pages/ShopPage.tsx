import { useSearchParams } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/Button";
import { FilterChips } from "@/components/FilterChips";
import { PageIntro } from "@/components/PageIntro";
import { ProductCard } from "@/components/ProductCard";
import { ProductGrid } from "@/components/ProductGrid";
import { categories, getCollection, products } from "@/data/products";
import type { CollectionId } from "@/data/types";
import { plural } from "@/lib/format";

const departments = ["Everyone", "Women", "Men"] as const;
const sorts = {
  featured: "Featured",
  "price-asc": "Price, low to high",
  "price-desc": "Price, high to low",
} as const;

export function ShopPage() {
  const [params, setParams] = useSearchParams();
  const collection = getCollection(params.get("collection") as CollectionId);
  const category = params.get("category") ?? "All clothing";
  const department = params.get("for") ?? "Everyone";
  const sort = (params.get("sort") ?? "featured") as keyof typeof sorts;

  const update = (key: string, value: string, fallback: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value === fallback) next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true },
    );

  const shown = products
    .filter((p) => !collection || p.collections.includes(collection.id))
    .filter((p) => category === "All clothing" || p.category === category)
    .filter((p) => department === "Everyone" || p.department === department)
    .sort((a, b) =>
      sort === "price-asc" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : 0,
    );

  return (
    <>
      <PageIntro title={collection?.name ?? "All clothing"}>
        <p>
          {collection?.intro ??
            "Coats, tailoring, knitwear, shirts and dresses, made to be worn together."}
        </p>
      </PageIntro>

      <div className="px-page flex flex-wrap items-center gap-x-8 gap-y-4 pb-10">
        <FilterChips
          label="Category"
          options={["All clothing", ...categories]}
          value={category}
          onChange={(v) => update("category", v, "All clothing")}
        />
        <FilterChips
          label="Department"
          options={departments}
          value={department as (typeof departments)[number]}
          onChange={(v) => update("for", v, "Everyone")}
        />
        <label className="relative ml-auto flex min-h-11 items-center rounded-control inset-ring inset-ring-navy/25 max-md:ml-0">
          <span className="sr-only">Sort by</span>
          <select
            value={sort}
            onChange={(e) => update("sort", e.target.value, "featured")}
            className="h-11 appearance-none rounded-control bg-transparent pr-10 pl-4 text-[0.9375rem]"
          >
            {Object.entries(sorts).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            strokeWidth={1.7}
            aria-hidden
            className="pointer-events-none absolute right-3.5"
          />
        </label>
      </div>

      <section aria-label="Products" className="px-page min-h-[50vh] pb-28">
        <p role="status" className="mb-6 text-[0.9375rem] text-slate">
          {plural(shown.length, "piece")}
        </p>
        {shown.length ? (
          <ProductGrid
            revealKey={params.toString()}
            className="grid-cols-2 gap-x-3 gap-y-10 md:gap-x-6 md:gap-y-16 lg:grid-cols-3 xl:grid-cols-4"
          >
            {shown.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ProductGrid>
        ) : (
          <div className="grid justify-items-start gap-6 rounded-panel bg-beige/40 p-8 md:p-14">
            <p className="type-heading max-w-[22ch]">Nothing here matches those choices.</p>
            <Button onClick={() => setParams({})}>Show all clothing</Button>
          </div>
        )}
      </section>
    </>
  );
}
