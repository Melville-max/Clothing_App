import type { ReactNode } from "react";
import { SplitReveal } from "./SplitReveal";

/** Opening block shared by the inner pages; clears the fixed header. */
export function PageIntro({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="px-page grid gap-6 pt-[calc(var(--header-h)+clamp(3rem,9vh,7rem))] pb-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
      <SplitReveal as="h1" when="load" key={title} className="type-title">
        {title}
      </SplitReveal>
      {children && <div className="max-w-[46ch] text-lg text-slate">{children}</div>}
    </div>
  );
}
