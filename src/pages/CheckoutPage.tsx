import { useId, useState, type FormEvent, type InputHTMLAttributes } from "react";
import { Button, ButtonLink } from "@/components/Button";
import { Img } from "@/components/Img";
import { PageIntro } from "@/components/PageIntro";
import { useStore } from "@/context/StoreContext";
import type { ImageKey } from "@/data/images";
import { formatPrice, plural } from "@/lib/format";
import { scrollToY } from "@/lib/scroll";
import { cn } from "@/utils/cn";

type FieldName = "name" | "email" | "phone" | "address" | "city" | "pin";

const rules: Record<FieldName, { test: RegExp; message: string }> = {
  name: { test: /\S{2,}/, message: "Enter your full name." },
  email: { test: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, message: "Enter a full email address." },
  phone: { test: /^[+\d][\d\s-]{8,}$/, message: "Enter a phone number with at least 9 digits." },
  address: { test: /\S.{4,}/, message: "Enter your street address." },
  city: { test: /\S{2,}/, message: "Enter your city." },
  pin: { test: /^\d{6}$/, message: "Enter a six digit PIN code." },
};

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  name: FieldName;
  label: string;
  error?: string;
}

function Field({ label, error, className, ...props }: FieldProps) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-[0.9375rem]">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          "h-13 w-full rounded-control bg-transparent px-4 inset-ring outline-none focus:inset-ring-2 focus:inset-ring-navy",
          error ? "inset-ring-2 inset-ring-slate" : "inset-ring-navy/30",
        )}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm font-medium text-slate">
          {error}
        </p>
      )}
    </div>
  );
}

export function CheckoutPage() {
  const { lines, count, subtotal, clearBag } = useStore();
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [placed, setPlaced] = useState<{ name: string; total: number } | null>(null);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const next: typeof errors = {};
    (Object.keys(rules) as FieldName[]).forEach((name) => {
      if (!rules[name].test.test(String(data.get(name) ?? "").trim())) next[name] = rules[name].message;
    });
    setErrors(next);
    const firstBad = Object.keys(next)[0];
    if (firstBad) {
      form.querySelector<HTMLInputElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }
    setPlaced({ name: String(data.get("name")).trim().split(" ")[0], total: subtotal });
    clearBag();
    scrollToY(0, true);
  };

  if (placed) {
    return (
      <div className="min-h-[80vh]">
        <PageIntro title={`Thank you, ${placed.name}`}>
          <p>
            Your request for {formatPrice(placed.total)} is complete. This is a preview store, so no
            payment has been taken and nothing will be sent.
          </p>
          <ButtonLink to="/shop" className="mt-6">
            Continue shopping
          </ButtonLink>
        </PageIntro>
      </div>
    );
  }

  if (!lines.length) {
    return (
      <div className="min-h-[80vh]">
        <PageIntro title="Your bag is empty">
          <p>Add a piece to your bag and come back to check out.</p>
          <ButtonLink to="/shop" className="mt-6">
            Shop all clothing
          </ButtonLink>
        </PageIntro>
      </div>
    );
  }

  const field = (name: FieldName) => ({
    name,
    error: errors[name],
    onChange: () => errors[name] && setErrors({ ...errors, [name]: undefined }),
  });

  return (
    <>
      <PageIntro title="Checkout" />
      <div className="px-page grid gap-10 pb-28 lg:grid-cols-[1.3fr_1fr] lg:gap-[6vw]">
        <form onSubmit={submit} noValidate className="grid h-fit gap-5 sm:grid-cols-2">
          <h2 className="type-heading mb-2 sm:col-span-2">Where should we send it?</h2>
          <Field {...field("name")} label="Full name" autoComplete="name" className="sm:col-span-2" />
          <Field {...field("email")} label="Email" type="email" autoComplete="email" />
          <Field {...field("phone")} label="Phone" type="tel" autoComplete="tel" />
          <Field {...field("address")} label="Address" autoComplete="street-address" className="sm:col-span-2" />
          <Field {...field("city")} label="City" autoComplete="address-level2" />
          <Field {...field("pin")} label="PIN code" inputMode="numeric" autoComplete="postal-code" />
          <div className="mt-3 sm:col-span-2">
            <Button type="submit" className="w-full sm:w-auto">
              Place order
            </Button>
            <p className="mt-4 max-w-[52ch] text-sm text-slate">
              Preview store: payment is not connected, so you will not be charged.
            </p>
          </div>
        </form>

        <aside aria-label="Order summary" className="h-fit rounded-panel bg-beige/40 p-5 md:p-8">
          <h2 className="type-heading mb-6">{plural(count, "piece")}</h2>
          <ul className="grid gap-4">
            {lines.map((l) => (
              <li key={l.key} className="flex items-center gap-4">
                <span className="h-24 w-18 shrink-0 overflow-hidden rounded-control">
                  <Img name={l.product.images[0] as ImageKey} sizes="80px" alt="" />
                </span>
                <span className="flex-1">
                  <span className="block font-display text-lg leading-tight">{l.product.name}</span>
                  <span className="mt-1 block text-sm text-slate">
                    {l.colour}, size {l.size}, quantity {l.quantity}
                  </span>
                </span>
                <span className="tabular-nums">{formatPrice(l.product.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 flex items-baseline justify-between">
            <span>Subtotal</span>
            <span className="font-display text-3xl tabular-nums">{formatPrice(subtotal)}</span>
          </p>
        </aside>
      </div>
    </>
  );
}
