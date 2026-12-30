import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { lockScroll } from "@/lib/scroll";
import { cn } from "@/utils/cn";

type Placement = "right" | "left" | "center" | "top";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  label: string;
  placement?: Placement;
  className?: string;
  children: ReactNode;
}

const placements: Record<Placement, { panel: string; from: gsap.TweenVars }> = {
  right: { panel: "inset-y-2 right-2 w-[min(29rem,calc(100vw-1rem))]", from: { xPercent: 104 } },
  left: { panel: "inset-y-2 left-2 w-[min(29rem,calc(100vw-1rem))]", from: { xPercent: -104 } },
  top: { panel: "inset-x-2 top-2 max-h-[calc(100dvh-1rem)]", from: { yPercent: -104 } },
  center: {
    panel:
      "inset-0 m-auto h-fit max-h-[calc(100dvh-1.5rem)] w-[min(68rem,calc(100vw-1.5rem))]",
    from: { y: 48, autoAlpha: 0, scale: 0.97 },
  },
};

/**
 * Drawer and modal shell. Built on <dialog>, so the browser supplies the focus
 * trap, Escape handling and focus return; GSAP supplies the movement.
 */
export function Sheet({
  open,
  onClose,
  label,
  placement = "right",
  className,
  children,
}: SheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const [rendered, setRendered] = useState(open);

  if (open && !rendered) setRendered(true);

  useLayoutEffect(() => {
    const node = dialog.current;
    if (!open || !node) return;

    const release = lockScroll();
    if (!node.open) node.showModal();

    const { from } = placements[placement];
    const time = prefersReducedMotion() ? 0 : 1;
    const targets = [panel.current, backdrop.current];
    gsap.killTweensOf(targets);
    gsap.fromTo(backdrop.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45 * time });
    gsap.fromTo(panel.current, from, {
      xPercent: 0,
      yPercent: 0,
      y: 0,
      scale: 1,
      autoAlpha: 1,
      duration: 0.7 * time,
      ease: "power4.out",
    });

    return () => {
      release();
      gsap.killTweensOf(targets);
      gsap.to(backdrop.current, { autoAlpha: 0, duration: 0.3 * time });
      gsap.to(panel.current, {
        ...from,
        duration: 0.38 * time,
        ease: "power3.in",
        onComplete: () => {
          node.close();
          setRendered(false);
        },
      });
    };
  }, [open, placement, rendered]);

  if (!rendered) return null;

  return createPortal(
    <dialog
      ref={dialog}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-navy backdrop:bg-transparent"
    >
      <div
        ref={backdrop}
        onClick={onClose}
        className="invisible absolute inset-0 bg-navy/60"
        aria-hidden
      />
      <div
        ref={panel}
        data-lenis-prevent
        className={cn(
          "absolute flex flex-col overflow-hidden rounded-panel bg-ivory shadow-[0_30px_80px_-20px_rgb(13_27_42/0.55)]",
          placements[placement].panel,
          placement === "top" ? "pt-[var(--safe-top)]" : "pb-[var(--safe-bottom)]",
          className,
        )}
      >
        {children}
      </div>
    </dialog>,
    document.body,
  );
}

export function CloseButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Close"
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-control bg-navy/6 text-navy transition-colors duration-300 hover:bg-navy hover:text-ivory",
        className,
      )}
    >
      <X size={19} strokeWidth={1.6} aria-hidden />
    </button>
  );
}
