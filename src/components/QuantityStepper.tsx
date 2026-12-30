import { Minus, Plus } from "lucide-react";
import { MAX_QUANTITY } from "@/context/StoreContext";
import { cn } from "@/utils/cn";

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  label: string;
  className?: string;
}

const step =
  "grid h-full w-11 place-items-center rounded-control transition-colors duration-300 hover:bg-navy hover:text-ivory disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-navy";

export function QuantityStepper({ value, onChange, label, className }: QuantityStepperProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex h-12 items-center rounded-control inset-ring inset-ring-navy/25",
        className,
      )}
    >
      <button
        type="button"
        className={step}
        aria-label="Decrease quantity"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={15} strokeWidth={1.8} aria-hidden />
      </button>
      <span className="w-8 text-center text-[0.9375rem] tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={step}
        aria-label="Increase quantity"
        disabled={value >= MAX_QUANTITY}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={15} strokeWidth={1.8} aria-hidden />
      </button>
    </div>
  );
}
