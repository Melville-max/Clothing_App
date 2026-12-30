import { useEffect } from "react";
import { HashRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MenuSheet } from "@/components/MenuSheet";
import { Notice } from "@/components/Notice";
import { QuickView } from "@/components/QuickView";
import { SearchSheet } from "@/components/SearchSheet";
import { SizeGuide } from "@/components/SizeGuide";
import { SmoothScroll } from "@/components/SmoothScroll";
import { StoreProvider, useStore } from "@/context/StoreContext";
import { trackBackButton } from "@/lib/native";
import { CheckoutPage } from "@/pages/CheckoutPage";
import { HomePage } from "@/pages/HomePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { ProductPage } from "@/pages/ProductPage";
import { ServicesPage } from "@/pages/ServicesPage";
import { ShopPage } from "@/pages/ShopPage";
import { StoryPage } from "@/pages/StoryPage";
import { WishlistPage } from "@/pages/WishlistPage";

const titles: Record<string, string> = {
  "/": "OAKORY | Luxury clothing and outerwear",
  "/shop": "Shop | OAKORY",
  "/wishlist": "Wishlist | OAKORY",
  "/story": "Our story | OAKORY",
  "/services": "Client services | OAKORY",
  "/checkout": "Checkout | OAKORY",
};

function Shell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { quickViewId, setQuickViewId, sizeGuideOpen, setSizeGuideOpen, panel, setPanel } =
    useStore();

  useEffect(() => {
    if (titles[pathname]) document.title = titles[pathname];
  }, [pathname]);

  // Android hardware back: close whatever is open first, then go back in the
  // app's history, and only exit when there is nowhere left to go.
  useEffect(() => {
    let dispose: (() => void) | undefined;
    let cancelled = false;
    trackBackButton(async () => {
      if (quickViewId) {
        setQuickViewId(null);
        return true;
      }
      if (sizeGuideOpen) {
        setSizeGuideOpen(false);
        return true;
      }
      if (panel) {
        setPanel(null);
        return true;
      }
      if (window.history.state && window.history.state.idx > 0) {
        navigate(-1);
        return true;
      }
      return false;
    }).then((release) => {
      if (cancelled) release();
      else dispose = release;
    });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [quickViewId, sizeGuideOpen, panel, navigate, setQuickViewId, setSizeGuideOpen, setPanel]);

  return (
    <>
      <SmoothScroll />
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
        className="fixed top-4 left-4 z-50 -translate-y-24 rounded-control bg-navy px-5 py-3 text-ivory focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/story" element={<StoryPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer key={pathname} />
      <CartDrawer />
      <MenuSheet />
      <SearchSheet />
      <QuickView />
      <SizeGuide />
      <Notice />
    </>
  );
}

/** Hash routing lets the build run from any static host without rewrites. */
export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </StoreProvider>
  );
}
