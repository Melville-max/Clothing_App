import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import { getProduct } from "@/data/products";
import type { CartLine, Product } from "@/data/types";
import { readStored, writeStored } from "@/lib/storage";

const BAG_KEY = "oakory.bag.v1";
const WISHLIST_KEY = "oakory.wishlist.v1";
export const MAX_QUANTITY = 10;

/* ------------------------------------------------------------------ cart */

type CartAction =
  | { type: "add"; line: Omit<CartLine, "key"> }
  | { type: "quantity"; key: string; quantity: number }
  | { type: "remove"; key: string }
  | { type: "replace"; lines: CartLine[] };

const clampQuantity = (n: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.round(n)));
const lineKey = (l: Omit<CartLine, "key">) => [l.productId, l.colour, l.size].join("|");

function cartReducer(lines: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case "add": {
      const key = lineKey(action.line);
      const existing = lines.find((l) => l.key === key);
      if (!existing) {
        return [{ ...action.line, key, quantity: clampQuantity(action.line.quantity) }, ...lines];
      }
      return lines.map((l) =>
        l.key === key ? { ...l, quantity: clampQuantity(l.quantity + action.line.quantity) } : l,
      );
    }
    case "quantity":
      return lines.map((l) =>
        l.key === action.key ? { ...l, quantity: clampQuantity(action.quantity) } : l,
      );
    case "remove":
      return lines.filter((l) => l.key !== action.key);
    case "replace":
      return action.lines;
  }
}

/** Drops anything stored that no longer matches the catalogue. */
function parseBag(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((entry: Partial<CartLine>) => {
    const product = getProduct(String(entry?.productId));
    if (!product) return [];
    const { colour, size, quantity } = entry;
    if (!product.colours.some((c) => c.name === colour)) return [];
    if (!size || !product.sizes.includes(size)) return [];
    const line = {
      productId: product.id,
      colour: colour as string,
      size,
      quantity: clampQuantity(Number(quantity) || 1),
    };
    return [{ ...line, key: lineKey(line) }];
  });
}

const parseWishlist = (raw: unknown): string[] =>
  Array.isArray(raw) ? raw.filter((id): id is string => !!getProduct(String(id))) : [];

/* --------------------------------------------------------------- context */

export type Panel = "bag" | "menu" | "search" | null;

interface StoreValue {
  lines: Array<CartLine & { product: Product }>;
  count: number;
  subtotal: number;
  addToBag: (line: Omit<CartLine, "key">) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeLine: (key: string) => void;
  clearBag: () => void;

  wishlist: string[];
  toggleWishlist: (id: string) => void;

  panel: Panel;
  setPanel: (panel: Panel) => void;
  quickViewId: string | null;
  setQuickViewId: (id: string | null) => void;
  sizeGuideOpen: boolean;
  setSizeGuideOpen: (open: boolean) => void;
  notice: { id: number; text: string } | null;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [bag, dispatch] = useReducer(cartReducer, null, () => readStored(BAG_KEY, parseBag, []));
  const [wishlist, setWishlist] = useState(() => readStored(WISHLIST_KEY, parseWishlist, []));
  const [panel, setPanel] = useState<Panel>(null);
  const [quickViewId, setQuickViewId] = useState<string | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [notice, setNotice] = useState<StoreValue["notice"]>(null);

  useEffect(() => writeStored(BAG_KEY, bag), [bag]);
  useEffect(() => writeStored(WISHLIST_KEY, wishlist), [wishlist]);

  // Keep other open tabs in step.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === BAG_KEY) {
        dispatch({ type: "replace", lines: readStored(BAG_KEY, parseBag, []) });
      }
      if (event.key === WISHLIST_KEY) setWishlist(readStored(WISHLIST_KEY, parseWishlist, []));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const addToBag = useCallback((line: Omit<CartLine, "key">) => {
    dispatch({ type: "add", line });
    setQuickViewId(null);
    setPanel("bag");
  }, []);
  const setQuantity = useCallback(
    (key: string, quantity: number) => dispatch({ type: "quantity", key, quantity }),
    [],
  );
  const removeLine = useCallback((key: string) => dispatch({ type: "remove", key }), []);
  const clearBag = useCallback(() => dispatch({ type: "replace", lines: [] }), []);

  const toggleWishlist = useCallback(
    (id: string) => {
      const saved = wishlist.includes(id);
      const name = getProduct(id)?.name ?? "Item";
      setWishlist(saved ? wishlist.filter((w) => w !== id) : [id, ...wishlist]);
      setNotice({
        id: Date.now(),
        text: saved ? `${name} removed from your wishlist` : `${name} saved to your wishlist`,
      });
    },
    [wishlist],
  );

  const value = useMemo<StoreValue>(() => {
    const lines = bag.flatMap((line) => {
      const product = getProduct(line.productId);
      return product ? [{ ...line, product }] : [];
    });
    return {
      lines,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      subtotal: lines.reduce((n, l) => n + l.quantity * l.product.price, 0),
      addToBag,
      setQuantity,
      removeLine,
      clearBag,
      wishlist,
      toggleWishlist,
      panel,
      setPanel,
      quickViewId,
      setQuickViewId,
      sizeGuideOpen,
      setSizeGuideOpen,
      notice,
    };
  }, [
    bag, wishlist, panel, quickViewId, sizeGuideOpen, notice,
    addToBag, setQuantity, removeLine, clearBag, toggleWishlist,
  ]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside <StoreProvider>");
  return store;
}
