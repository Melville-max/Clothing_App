import { useRef } from "react";
import { Heart } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { Product } from "@/data/types";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/utils/cn";

interface WishlistButtonProps {
  product: Product;
  className?: string;
  withLabel?: boolean;
}

export function WishlistButton({ product, className, withLabel = false }: WishlistButtonProps) {
  const { wishlist, toggleWishlist } = useStore();
  const icon = useRef<SVGSVGElement>(null);
  const saved = wishlist.includes(product.id);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={withLabel ? undefined : `Save ${product.name} to wishlist`}
      onClick={() => {
        toggleWishlist(product.id);
        if (!prefersReducedMotion()) {
          gsap.fromTo(icon.current, { scale: 0.6 }, { scale: 1, duration: 0.7, ease: "back.out(3)" });
        }
      }}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center gap-2.5 rounded-control bg-ivory text-navy transition-colors duration-300 hover:bg-navy hover:text-ivory",
        className,
      )}
    >
      <Heart
        ref={icon}
        size={18}
        strokeWidth={1.6}
        fill={saved ? "currentColor" : "transparent"}
        aria-hidden
      />
      {withLabel && (saved ? "Saved to wishlist" : "Save to wishlist")}
    </button>
  );
}
