import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { collections } from "@/data/products";
import { Button } from "./Button";
import { CloseButton, Sheet } from "./Sheet";
import { Wordmark } from "./Wordmark";

export function MenuSheet() {
  const { panel, setPanel } = useStore();
  const close = () => setPanel(null);
  const large =
    "block w-full rounded-control py-2.5 font-display text-[1.75rem] leading-tight md:text-[2rem]";

  return (
    <Sheet open={panel === "menu"} onClose={close} label="Menu" placement="left">
      <header className="flex items-center justify-between py-4 pr-4 pl-6">
        <Wordmark className="text-2xl" />
        <CloseButton onClick={close} />
      </header>
      <nav
        aria-label="Menu"
        className="touch-y flex-1 overflow-y-auto overscroll-contain px-6 pt-4 pb-6"
      >
        <ul>
          <li>
            <Link to="/shop" onClick={close} className={large}>
              Shop all
            </Link>
          </li>
          {collections.map((c) => (
            <li key={c.id}>
              <Link to={`/shop?collection=${c.id}`} onClick={close} className={large}>
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-8 grid gap-1">
          {[
            ["/story", "Our story"],
            ["/wishlist", "Wishlist"],
            ["/services", "Client services"],
          ].map(([to, label]) => (
            <li key={to}>
              <Link
                to={to}
                onClick={close}
                className="inline-block w-full rounded-control py-3 min-h-12"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="p-4 pb-[calc(1rem+var(--safe-bottom))]">
        <Button onClick={() => setPanel("search")} className="w-full">
          <Search size={17} strokeWidth={1.7} aria-hidden />
          Search the collection
        </Button>
      </div>
    </Sheet>
  );
}
