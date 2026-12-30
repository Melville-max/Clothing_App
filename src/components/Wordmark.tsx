import { cn } from "@/utils/cn";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("-mr-[0.16em] font-display leading-none tracking-[0.16em]", className)}>
      OAKORY
    </span>
  );
}
