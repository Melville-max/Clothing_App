import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { cn } from "@/utils/cn";

type Tone = "navy" | "ivory" | "beige" | "outline" | "outline-light";

const base =
  "group/btn relative inline-flex min-h-12 items-center justify-center gap-2.5 whitespace-nowrap rounded-control px-7 text-[0.9375rem] font-medium transition-[background-color,color,box-shadow,transform] duration-300 ease-lux active:scale-[0.98] disabled:opacity-45";

const tones: Record<Tone, string> = {
  navy: "bg-navy text-ivory hover:bg-slate",
  ivory: "bg-ivory text-navy hover:bg-beige",
  beige: "bg-beige text-navy hover:bg-ivory",
  outline: "text-navy inset-ring inset-ring-navy/35 hover:bg-navy hover:text-ivory",
  "outline-light": "text-ivory inset-ring inset-ring-ivory/50 hover:bg-ivory hover:text-navy",
};

interface Shared {
  tone?: Tone;
  children: ReactNode;
}

export function Button({
  tone = "navy",
  className,
  type = "button",
  ...props
}: Shared & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={cn(base, tones[tone], className)} {...props} />;
}

export function ButtonLink({ tone = "navy", className, ...props }: Shared & LinkProps) {
  return <Link className={cn(base, tones[tone], className as string)} {...props} />;
}
