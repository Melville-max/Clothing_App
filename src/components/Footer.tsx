import { useRef } from "react";
import { Link } from "react-router-dom";
import mark from "@/assets/mark.svg";
import { collections } from "@/data/products";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { scrollToY } from "@/lib/scroll";
import { Newsletter } from "./Newsletter";

const columns = [
  {
    title: "Shop",
    links: [
      { to: "/shop", label: "All clothing" },
      ...collections.map((c) => ({ to: `/shop?collection=${c.id}`, label: c.name })),
    ],
  },
  {
    title: "Client services",
    links: [
      { to: "/services#delivery", label: "Delivery and returns" },
      { to: "/services#sizing", label: "Sizing" },
      { to: "/services#care", label: "Garment care" },
      { to: "/services#contact", label: "Contact" },
    ],
  },
  {
    title: "OAKORY",
    links: [
      { to: "/story", label: "Our story" },
      { to: "/wishlist", label: "Wishlist" },
    ],
  },
];

export function Footer() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-letter]", {
          yPercent: 105,
          stagger: 0.07,
          ease: "power2.out",
          scrollTrigger: {
            trigger: "[data-letters]",
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.5,
          },
        });
      });
    },
    { scope: ref },
  );

  return (
    <footer ref={ref} className="on-dark p-(--gutter) pt-0">
      <div className="overflow-hidden rounded-panel bg-navy text-ivory">
        <div className="px-page grid gap-16 pt-20 pb-16 lg:grid-cols-[1.15fr_1fr] lg:pt-28">
          <div>
            <h2 className="type-heading mb-8 max-w-[16ch]">Hear first when new cloth is cut</h2>
            <Newsletter />
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {columns.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h3 className="mb-3 font-sans text-[0.9375rem] tracking-normal text-beige">
                  {col.title}
                </h3>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.to}>
                      <Link to={l.to} className="inline-flex min-h-11 items-center py-1.5">
                        <span className="link-draw">{l.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="px-page flex flex-wrap items-center justify-between gap-4 pb-6 text-sm text-ivory/75">
          <p className="flex items-center gap-3">
            <img src={mark} alt="" width={36} height={36} className="rounded-chip" />© {new Date().getFullYear()} OAKORY
          </p>
          <button type="button" onClick={() => scrollToY(0)} className="inline-flex min-h-11 items-center link-draw py-2 text-ivory">
            Back to top
          </button>
        </div>

        <div
          data-letters
          aria-hidden
          className="flex justify-between overflow-hidden px-[3.2vw] font-display text-[21.5vw] leading-[0.82] text-slate select-none"
        >
          {[..."OAKORY"].map((letter, i) => (
            <span key={i} data-letter className="block pb-[0.04em]">
              {letter}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
