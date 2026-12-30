import { cn } from "@/utils/cn";

interface FilterChipsProps<T extends string> {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}

export function FilterChips<T extends string>({ label, options, value, onChange }: FilterChipsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={cn(
            "min-h-11 rounded-control px-4.5 text-[0.9375rem] transition-colors duration-300",
            value === option ? "bg-navy text-ivory" : "bg-beige/45 hover:bg-beige",
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
