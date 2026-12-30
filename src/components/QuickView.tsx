import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "@/context/StoreContext";
import type { ImageKey } from "@/data/images";
import { getProduct } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { Img } from "./Img";
import { PurchaseForm } from "./PurchaseForm";
import { CloseButton, Sheet } from "./Sheet";

export function QuickView() {
  const { quickViewId, setQuickViewId } = useStore();
  // Keep the last product on screen while the modal animates away.
  const [shownId, setShownId] = useState(quickViewId);
  useEffect(() => {
    if (quickViewId) setShownId(quickViewId);
  }, [quickViewId]);

  const product = getProduct(quickViewId ?? shownId ?? "");
  const close = () => setQuickViewId(null);

  return (
    <Sheet
      open={!!quickViewId}
      onClose={close}
      placement="center"
      label={product ? `Quick view: ${product.name}` : "Quick view"}
    >
      {product && (
        <>
          <CloseButton onClick={close} className="absolute top-4 right-4 z-10 bg-ivory" />
          <div className="grid overflow-y-auto overscroll-contain md:grid-cols-2">
            <div className="p-3 md:sticky md:top-0 md:h-fit">
              <div className="aspect-[4/5] overflow-hidden rounded-card max-md:max-h-[46dvh] max-md:w-full">
                <Img
                  name={product.images[0] as ImageKey}
                  sizes="(min-width: 768px) 520px, 95vw"
                />
              </div>
            </div>
            <div className="px-5 pt-3 pb-8 md:px-8 md:pt-14">
              <h2 className="type-heading pr-10">{product.name}</h2>
              <p className="mt-3 text-lg tabular-nums">{formatPrice(product.price)}</p>
              <p className="mt-4 mb-8 max-w-[44ch] text-slate">{product.summary}</p>
              <PurchaseForm key={product.id} product={product} />
              <Link
                to={`/product/${product.id}`}
                onClick={close}
                className="inline-flex min-h-11 items-center mt-7 link-draw is-on text-[0.9375rem]"
              >
                View full details
              </Link>
            </div>
          </div>
        </>
      )}
    </Sheet>
  );
}
