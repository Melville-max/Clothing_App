import { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { plural } from "@/lib/format";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/utils/cn";
import { Wordmark } from "./Wordmark";

export const primaryLinks = [
  { to: "/shop", label: "Shop all" },
  { to: "/shop?collection=new-arrivals", label: "New arrivals" },
  { to: "/shop?collection=outerwear-edit", label: "Outerwear" },
  { to: "/story", label: "Our story" },
];

function Count({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(
    () => {
      if (value > 0 && !prefersReducedMotion()) {
        gsap.fromTo(ref.current, { scale: 0.4 }, { scale: 1, duration: 0.6, ease: "back.out(2.6)" });
      }
    },
    { dependencies: [value] },
  );
  if (value === 0) return null;
  return (
    <span
      ref={ref}
      aria-hidden
      className="absolute top-1 right-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-beige px-1 text-[0.6875rem] leading-none font-semibold text-navy tabular-nums"
    >
      {value}
    </span>
  );
}

const iconButton =
  "relative grid size-11 place-items-center rounded-control transition-colors duration-300 hover:bg-current/12 max-[360px]:size-10";

export function Header() {
  const { count, wishlist, setPanel } = useStore();
  const { pathname, search } = useLocation();
  const [atTop, setAtTop] = useState(true);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const directionTravel = useRef(0);
  const lastDirection = useRef(0);
  const overlay = pathname === "/" && atTop;


  useGSAP(() => {
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const y = self.scroll();
        const direction = self.direction;
        const delta = Math.abs(y - lastY.current);

        setAtTop(y < 40);

        if (direction !== lastDirection.current) {
          directionTravel.current = 0;
          lastDirection.current = direction;
        }

        directionTravel.current += delta;
        lastY.current = y;

        // Always show the header at the top.
        if (y < 40) {
          setHidden(false);
          directionTravel.current = 0;
          return;
        }

        // Hide after scrolling down.
        if (y > 160 && direction === 1 && directionTravel.current > 25) {
          setHidden(true);
        }

        // Show gently after scrolling up.
        if (direction === -1 && directionTravel.current > 25) {
          setHidden(false);
        }
      },
    });
  });


  return (
    <header
      className={cn(
        "fixed inset-x-(--gutter) top-[calc(var(--gutter)+var(--safe-top))] z-40 rounded-card transition-[translate,background-color,color,box-shadow] duration-700 ease-out will-change-[translate] focus-within:translate-y-0",
        overlay
          ? "on-dark text-ivory"
          : "bg-ivory text-navy shadow-[0_14px_40px_-22px_rgb(13_27_42/0.45)]",
        hidden && "-translate-y-[calc(100%+var(--gutter)+var(--safe-top)+20px)]",
      )}
    >
      <div className="grid h-(--header-h) grid-cols-[1fr_auto_1fr] items-center gap-3 px-3 md:gap-4 md:px-6">
        <div className="flex items-center">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setPanel("menu")}
            className={cn(iconButton, "lg:hidden")}
          >
            <Menu size={21} strokeWidth={1.5} aria-hidden />
          </button>
          <nav aria-label="Main" className="hidden gap-7 pl-2 text-[0.9375rem] lg:flex">
            {primaryLinks.map((l) => {
              const current = pathname + search === l.to;
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  aria-current={current ? "page" : undefined}
                  className="link-draw whitespace-nowrap"
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <Link to="/" aria-label="OAKORY, home" className="px-2 py-2">
          <Wordmark className="text-[1.15rem] max-[360px]:text-[1rem] md:text-[1.75rem]" />
        </Link>

        <div className="flex items-center justify-end">
          <button
            type="button"
            aria-label="Search"
            onClick={() => setPanel("search")}
            className={iconButton}
          >
            <Search size={19} strokeWidth={1.5} aria-hidden />
          </button>
          <Link
            to="/wishlist"
            aria-label={`Wishlist, ${plural(wishlist.length, "item")}`}
            className={iconButton}
          >
            <Heart size={19} strokeWidth={1.5} aria-hidden />
            <Count value={wishlist.length} />
          </Link>
          <button
            type="button"
            aria-label={`Open bag, ${plural(count, "item")}`}
            onClick={() => setPanel("bag")}
            className={iconButton}
          >
            <ShoppingBag size={19} strokeWidth={1.5} aria-hidden />
            <Count value={count} />
          </button>
        </div>
      </div>
    </header>
  );
}
