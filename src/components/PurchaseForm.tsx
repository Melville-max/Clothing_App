import { useId, useRef, useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { Product } from "@/data/types";
import { formatPrice } from "@/lib/format";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/utils/cn";
import { Button } from "./Button";
import { QuantityStepper } from "./QuantityStepper";
import { WishlistButton } from "./WishlistButton";

/** Pale swatches need a dark tick, deep ones a light tick. */
const isPale = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 150;
};

/** Colour, size and quantity, used by the product page and quick view. */
export function PurchaseForm({ product }: { product: Product }) {
  const { addToBag, setSizeGuideOpen } = useStore();
  const id = useId();
  const sizeRow = useRef<HTMLDivElement>(null);
  const single = product.sizes.length === 1 ? product.sizes[0] : "";
  const [colour, setColour] = useState(product.colours[0].name);
  const [size, setSize] = useState(single);
  const [quantity, setQuantity] = useState(1);
  const [missingSize, setMissingSize] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!size) {
      setMissingSize(true);
      sizeRow.current?.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus();
      if (!prefersReducedMotion()) {
        gsap.fromTo(sizeRow.current, { x: -8 }, { x: 0, duration: 0.7, ease: "elastic.out(1.2, 0.3)" });
      }
      return;
    }
    addToBag({ productId: product.id, colour, size, quantity });
  };

  return (
    <form onSubmit={submit} className="grid gap-7" noValidate>
      <fieldset>
        <legend className="text-[0.9375rem]">
          Colour: <span className="font-medium">{colour}</span>
        </legend>
        <div className="mt-3 flex flex-wrap gap-3">
          {product.colours.map((c) => (
            <label
              key={c.name}
              title={c.name}
              className="relative size-11 rounded-control inset-ring inset-ring-navy/20 outline-offset-3 transition-shadow has-checked:ring-2 has-checked:ring-navy has-checked:ring-offset-3 has-checked:ring-offset-ivory has-focus-visible:outline-2 has-focus-visible:outline-slate"
              style={{ backgroundColor: c.hex }}
            >
              <input
                type="radio"
                name={`${id}-colour`}
                value={c.name}
                checked={colour === c.name}
                onChange={() => setColour(c.name)}
                className="peer absolute inset-0 cursor-pointer opacity-0"
              />
              <span className="sr-only">{c.name}</span>
              <Check
                aria-hidden
                size={18}
                strokeWidth={2}
                className={cn(
                  "pointer-events-none absolute inset-0 m-auto opacity-0 transition-opacity peer-checked:opacity-100",
                  isPale(c.hex) ? "text-navy" : "text-ivory",
                )}
              />
            </label>
          ))}
        </div>
        {colour !== product.colours[0].name && (
          <p className="mt-3 text-sm text-slate">
            Photographed in {product.colours[0].name}. Yours will arrive in {colour}.
          </p>
        )}
      </fieldset>

      <fieldset aria-describedby={missingSize ? `${id}-size-error` : undefined}>
        <legend className="sr-only">Size</legend>
        <div className="flex items-baseline justify-between gap-4 text-[0.9375rem]">
          <span aria-hidden>
            Size{size && ": "}
            <span className="font-medium">{size}</span>
          </span>
          <button
            type="button"
            onClick={() => setSizeGuideOpen(true)}
            className="inline-flex min-h-11 items-center link-draw is-on text-sm"
          >
            Size guide
          </button>
        </div>
        <div ref={sizeRow} className="mt-3 flex flex-wrap gap-2">
          {product.sizes.map((s) => {
            const out = product.soldOut?.includes(s);
            return (
              <label
                key={s}
                className={cn(
                  "relative grid h-12 min-w-13 place-items-center rounded-control px-3 text-[0.9375rem] tabular-nums inset-ring inset-ring-navy/25 transition-colors duration-300 has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-slate",
                  out
                    ? "cursor-not-allowed text-navy/45 line-through"
                    : "hover:inset-ring-navy has-checked:bg-navy has-checked:text-ivory",
                )}
              >
                <input
                  type="radio"
                  name={`${id}-size`}
                  value={s}
                  disabled={out}
                  checked={size === s}
                  onChange={() => {
                    setSize(s);
                    setMissingSize(false);
                  }}
                  className="absolute inset-0 cursor-[inherit] opacity-0"
                />
                {s}
                {out && <span className="sr-only"> sold out</span>}
              </label>
            );
          })}
        </div>
        <p id={`${id}-size-error`} role="alert" className="text-sm font-medium text-slate">
          {missingSize && <span className="block pt-3">Choose a size to add this to your bag.</span>}
        </p>
      </fieldset>

      <div className="grid gap-3">
        <div className="flex gap-3">
          <QuantityStepper value={quantity} onChange={setQuantity} label="Quantity" />
          <Button type="submit" className="flex-1 px-4">
            Add to bag
            <span className="tabular-nums">{formatPrice(product.price * quantity)}</span>
          </Button>
        </div>
        <WishlistButton
          product={product}
          withLabel
          className="min-h-12 bg-transparent text-[0.9375rem] inset-ring inset-ring-navy/25"
        />
      </div>
    </form>
  );
}
