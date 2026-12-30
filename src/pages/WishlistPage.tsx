import { ButtonLink } from "@/components/Button";
import { PageIntro } from "@/components/PageIntro";
import { ProductCard } from "@/components/ProductCard";
import { ProductGrid } from "@/components/ProductGrid";
import { useStore } from "@/context/StoreContext";
import { getProduct } from "@/data/products";
import type { Product } from "@/data/types";

export function WishlistPage() {
  const { wishlist } = useStore();
  const saved = wishlist.map(getProduct).filter((p): p is Product => !!p);

  return (
    <>
      <PageIntro title="Your wishlist">
        <p>Saved on this device, so it will be here when you come back.</p>
      </PageIntro>
      <section aria-label="Saved pieces" className="px-page min-h-[50vh] pb-28">
        {saved.length ? (
          <ProductGrid
            revealKey={wishlist.join()}
            className="grid-cols-2 gap-x-3 gap-y-10 md:gap-x-6 md:gap-y-16 lg:grid-cols-4"
          >
            {saved.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ProductGrid>
        ) : (
          <div className="grid justify-items-start gap-6 rounded-panel bg-beige/40 p-8 md:p-14">
            <p className="type-heading max-w-[22ch]">
              Nothing saved yet. Tap the heart on any piece to keep it here.
            </p>
            <ButtonLink to="/shop">Shop all clothing</ButtonLink>
          </div>
        )}
      </section>
    </>
  );
}
