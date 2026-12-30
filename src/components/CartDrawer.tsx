import { useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore, type Panel } from "@/context/StoreContext";
import type { ImageKey } from "@/data/images";
import { formatPrice, plural } from "@/lib/format";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { Button } from "./Button";
import { Img } from "./Img";
import { QuantityStepper } from "./QuantityStepper";
import { CloseButton, Sheet } from "./Sheet";

export function CartDrawer() {
  const { lines, count, subtotal, setQuantity, removeLine, panel, setPanel } = useStore();
  const navigate = useNavigate();
  const list = useRef<HTMLUListElement>(null);
  const close = () => setPanel(null as Panel);

  const remove = (key: string) => {
    const row = list.current?.querySelector(`[data-line="${CSS.escape(key)}"]`);
    if (!row || prefersReducedMotion()) return removeLine(key);
    gsap.to(row, {
      height: 0,
      autoAlpha: 0,
      marginBottom: 0,
      duration: 0.4,
      ease: "power3.inOut",
      onComplete: () => removeLine(key),
    });
  };

  const go = (path: string) => {
    close();
    navigate(path);
  };

  return (
    <Sheet open={panel === "bag"} onClose={close} label="Shopping bag">
      <header className="flex items-center justify-between gap-4 py-4 pr-4 pl-6">
        <h2 className="type-heading">Your bag</h2>
        <CloseButton onClick={close} />
      </header>
      <p className="sr-only" role="status">
        {plural(count, "item")} in your bag, subtotal {formatPrice(subtotal)}
      </p>

      {lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-start justify-center gap-6 px-6 pb-16">
          <p className="max-w-[26ch] font-display text-2xl leading-snug">
            Your bag is empty. A good coat is a fine place to begin.
          </p>
          <Button onClick={() => go("/shop?collection=outerwear-edit")}>Shop outerwear</Button>
        </div>
      ) : (
        <>
          <ul
            ref={list}
            className="flex-1 overflow-y-auto overscroll-contain px-3"
          >
            {lines.map((line) => (
              <li
                key={line.key}
                data-line={line.key}
                className="mb-3 overflow-hidden rounded-card bg-beige/35"
              >
                <div className="flex gap-4 p-3">
                  <Link
                    to={`/product/${line.productId}`}
                    onClick={close}
                    aria-label={line.product.name}
                    className="h-36 w-27 shrink-0 overflow-hidden rounded-control"
                  >
                    <Img name={line.product.images[0] as ImageKey} sizes="108px" alt="" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <h3 className="font-display text-xl leading-tight">
                      <Link to={`/product/${line.productId}`} onClick={close}>
                        {line.product.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm text-slate">
                      {line.colour}, size {line.size}
                    </p>
                    <p className="mt-1 text-[0.9375rem] tabular-nums">
                      {formatPrice(line.product.price * line.quantity)}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                      <QuantityStepper
                        value={line.quantity}
                        onChange={(q) => setQuantity(line.key, q)}
                        label={`Quantity of ${line.product.name}`}
                        className="h-11"
                      />
                      <button
                        type="button"
                        onClick={() => remove(line.key)}
                        aria-label={`Remove ${line.product.name}, ${line.colour}, size ${line.size}`}
                        className="self-start rounded-control px-2 py-2 min-h-11 link-draw is-on text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <footer className="grid gap-4 px-6 pt-5 pb-[calc(1.5rem+var(--safe-bottom))]">
            <div className="flex items-baseline justify-between">
              <span>Subtotal</span>
              <span className="font-display text-3xl tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            <p className="text-sm text-slate">Taxes included. Delivery is confirmed at checkout.</p>
            <Button onClick={() => go("/checkout")} className="w-full">
              Go to checkout
            </Button>
          </footer>
        </>
      )}
    </Sheet>
  );
}
