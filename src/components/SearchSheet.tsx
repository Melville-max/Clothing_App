import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { ImageKey } from "@/data/images";
import { products } from "@/data/products";
import { formatPrice, plural } from "@/lib/format";
import { Img } from "./Img";
import { CloseButton, Sheet } from "./Sheet";

const suggestions = ["Coat", "Trench", "Knitwear", "Suit", "Navy"];

export function SearchSheet() {
  const { panel, setPanel } = useStore();
  const [query, setQuery] = useState("");
  const close = () => setPanel(null);

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return products.filter((p) => {
      const text = [p.name, p.category, p.department, p.fabric, p.summary, ...p.colours.map((c) => c.name)]
        .join(" ")
        .toLowerCase();
      return words.every((w) => text.includes(w));
    });
  }, [query]);

  return (
    <Sheet open={panel === "search"} onClose={close} label="Search" placement="top">
      <div className="flex items-center gap-3 p-4 md:p-6">
        <label className="flex h-14 flex-1 items-center gap-3 rounded-control px-4 inset-ring inset-ring-navy/25 focus-within:inset-ring-2 focus-within:inset-ring-navy">
          <Search size={19} strokeWidth={1.6} aria-hidden />
          <span className="sr-only">Search the collection</span>
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Coats, knitwear, a colour"
            className="w-full bg-transparent text-lg outline-none placeholder:text-slate"
          />
        </label>
        <CloseButton onClick={close} className="size-14" />
      </div>
      <div className="min-h-44 overflow-y-auto overscroll-contain px-4 pb-6 md:px-6">
        {!query.trim() ? (
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setQuery(s)}
                className="min-h-11 rounded-control bg-beige/45 px-5 transition-colors hover:bg-navy hover:text-ivory"
              >
                {s}
              </button>
            ))}
          </div>
        ) : (
          <>
            <p role="status" className="mb-4 text-slate">
              {results.length
                ? `${plural(results.length, "piece")} for “${query.trim()}”`
                : `Nothing matches “${query.trim()}”. Try a garment or a colour.`}
            </p>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {results.map((p) => (
                <li key={p.id}>
                  <Link
                    to={`/product/${p.id}`}
                    onClick={close}
                    className="flex items-center gap-4 rounded-card p-2 transition-colors hover:bg-beige/40"
                  >
                    <span className="h-28 w-21 shrink-0 overflow-hidden rounded-control">
                      <Img name={p.images[0] as ImageKey} sizes="90px" alt="" />
                    </span>
                    <span>
                      <span className="block font-display text-xl leading-tight">{p.name}</span>
                      <span className="mt-1 block text-[0.9375rem] tabular-nums">
                        {formatPrice(p.price)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Sheet>
  );
}
