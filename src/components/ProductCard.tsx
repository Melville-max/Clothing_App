import { Link } from "react-router-dom";
import { useStore } from "@/context/StoreContext";
import type { ImageKey } from "@/data/images";
import type { Product } from "@/data/types";
import { formatPrice } from "@/lib/format";
import { cn } from "@/utils/cn";
import { Img } from "./Img";
import { WishlistButton } from "./WishlistButton";

interface ProductCardProps {
  product: Product;
  sizes?: string;
  aspect?: string;
  className?: string;
  tone?: "light" | "dark";
}

export function ProductCard({
  product,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  aspect = "aspect-[3/4]",
  className,
  tone = "light",
}: ProductCardProps) {
  const { setQuickViewId } = useStore();
  const [front, back] = product.images as ImageKey[];

  return (
    <article data-product className={cn("group/card", className)}>
      <div className={cn("clip-window relative overflow-hidden rounded-card", aspect)} data-product-frame>
        <Link
          to={`/product/${product.id}`}
          aria-label={product.name}
          tabIndex={-1}
          className="absolute inset-0 block"
        >
          <div data-product-image className="absolute inset-0">
            <Img
              name={front}
              sizes={sizes}
              className="transition-transform duration-[1200ms] ease-lux [@media(hover:hover)]:group-hover/card:scale-[1.05]"
            />
          </div>
          {back && (
            <div className="invisible absolute inset-0 opacity-0 transition-[opacity,visibility] duration-700 ease-lux [@media(hover:hover)]:group-hover/card:visible [@media(hover:hover)]:group-hover/card:opacity-100">
              <Img name={back} sizes={sizes} alt="" />
            </div>
          )}
        </Link>

        <WishlistButton product={product} className="absolute top-3 right-3" />

        <button
          type="button"
          onClick={() => setQuickViewId(product.id)}
          aria-label={`Quick view: ${product.name}`}
          className="absolute inset-x-3 bottom-3 min-h-11 rounded-control bg-ivory px-3 text-sm font-medium text-navy transition-[transform,opacity,background-color,color] duration-500 ease-lux hover:bg-navy hover:text-ivory focus-visible:translate-y-0 focus-visible:opacity-100 [@media(hover:hover)]:translate-y-3 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/card:translate-y-0 [@media(hover:hover)]:group-hover/card:opacity-100"
        >
          Quick view
        </button>
      </div>

      <div data-product-copy className="px-1 pt-4">
        <h3 className="type-name">
          <Link to={`/product/${product.id}`} className="inline-block py-2 link-draw">
            {product.name}
          </Link>
        </h3>
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="text-[0.9375rem] tabular-nums">{formatPrice(product.price)}</p>
          <ul className="flex gap-1.5" aria-label="Colours">
            {product.colours.map((c) => (
              <li
                key={c.name}
                title={c.name}
                className={cn(
                  "size-3.5 rounded-full inset-ring",
                  tone === "dark" ? "inset-ring-ivory/50" : "inset-ring-navy/25",
                )}
                style={{ backgroundColor: c.hex }}
              >
                <span className="sr-only">{c.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
