import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { Img } from "@/components/Img";
import { ParallaxImage } from "@/components/ParallaxImage";
import { ProductCard } from "@/components/ProductCard";
import { ProductGrid } from "@/components/ProductGrid";
import { PurchaseForm } from "@/components/PurchaseForm";
import { SplitReveal } from "@/components/SplitReveal";
import type { ImageKey } from "@/data/images";
import { getProduct, relatedTo } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { cn } from "@/utils/cn";
import { NotFoundPage } from "./NotFoundPage";

export function ProductPage() {
  const { id = "" } = useParams();
  const product = getProduct(id);

  useEffect(() => {
    if (product) document.title = `${product.name} | OAKORY`;
  }, [product]);

  if (!product) return <NotFoundPage />;

  const [lead, ...rest] = product.images as ImageKey[];
  const facts = [
    { title: "Details", body: product.details },
    { title: "Fabric", body: [product.fabric] },
    { title: "Care", body: [product.care] },
  ];

  return (
    <div key={product.id}>
      <div className="grid gap-x-[4vw] px-(--gutter) pt-[calc(var(--header-h)+2*var(--gutter))] lg:grid-cols-[1.25fr_1fr] lg:pr-(--page)">
        {/* Swipe rail on small screens, scrolling column on large ones. */}
        <div className="no-scrollbar touch-rail flex snap-x snap-mandatory gap-(--gutter) overflow-x-auto lg:grid lg:grid-cols-2 lg:overflow-visible">
          <div className="aspect-[4/5] w-[88vw] shrink-0 snap-center overflow-hidden rounded-card lg:col-span-2 lg:aspect-[5/6] lg:w-auto">
            <Img name={lead} sizes="(min-width: 1024px) 54vw, 88vw" eager />
          </div>
          {rest.map((name) => (
            <ParallaxImage
              key={name}
              name={name}
              travel={4}
              sizes="(min-width: 1024px) 54vw, 88vw"
              className={cn(
                "aspect-[4/5] w-[88vw] shrink-0 snap-center lg:w-auto",
                rest.length % 2 === 1 && "lg:last:col-span-2",
              )}
            />
          ))}
        </div>

        <div className="px-3 pt-8 pb-16 md:px-5 lg:px-0 lg:pt-6">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2.5rem)]">
            <nav aria-label="Breadcrumb" className="text-sm text-slate">
              <Link to="/shop" className="inline-block py-1 link-draw">
                All clothing
              </Link>
              <span aria-hidden className="px-2">
                /
              </span>
              <Link to={`/shop?category=${product.category}`} className="inline-block py-1 link-draw">
                {product.category}
              </Link>
            </nav>
            <SplitReveal
              as="h1"
              when="load"
              className="mt-5 font-display text-[clamp(2.4rem,4.2vw,4.25rem)] leading-none"
            >
              {product.name}
            </SplitReveal>
            <p className="mt-4 text-xl tabular-nums">{formatPrice(product.price)}</p>
            <p className="mt-5 mb-9 max-w-[48ch] text-lg leading-relaxed text-slate">
              {product.description}
            </p>
            <PurchaseForm key={product.id} product={product} />

            <div className="mt-10 grid gap-2">
              {facts.map((f, i) => (
                <details
                  key={f.title}
                  open={i === 0}
                  className="group/facts rounded-card bg-beige/35 px-5"
                >
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-display text-xl [&::-webkit-details-marker]:hidden">
                    {f.title}
                    <ChevronDown
                      size={18}
                      strokeWidth={1.6}
                      aria-hidden
                      className="transition-transform duration-500 ease-lux group-open/facts:rotate-180"
                    />
                  </summary>
                  <ul className="grid gap-1.5 pb-5">
                    {f.body.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>

      <section aria-labelledby="related" className="px-page py-20 md:py-28">
        <SplitReveal id="related" className="type-heading mb-10">
          Wear it with
        </SplitReveal>
        <ProductGrid
          revealKey={product.id}
          className="grid-cols-2 gap-x-3 gap-y-10 md:gap-x-6 lg:grid-cols-4"
        >
          {relatedTo(product).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </ProductGrid>
      </section>
    </div>
  );
}
