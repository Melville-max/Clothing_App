# OAKORY — Luxury Clothing & Fashion E-Commerce

OAKORY is a premium luxury clothing and fashion store: cinematic full-screen
fashion photography, GSAP/Lenis scroll-driven storytelling, and a complete
e-commerce experience (products, size/colour/quantity selection, wishlist,
cart drawer with localStorage persistence, checkout).

This repository contains **two deliverables in one project**:

1. **The responsive website** — React + Vite + TypeScript + Tailwind CSS,
   running in any modern browser on phone, tablet and desktop.
2. **The Android application** — the same website packaged with Capacitor into
   a native Android project that opens, runs and builds in Android Studio.

## Tech stack

| Concern        | Choice |
| -------------- | ------ |
| UI             | React 19 + TypeScript |
| Build          | Vite 7 (`vite-plugin-singlefile`) |
| Styling        | Tailwind CSS 4, locked OAKORY palette |
| Motion         | GSAP 3 + ScrollTrigger + SplitText |
| Smooth scroll  | Lenis |
| Native shell   | Capacitor 8 (`@capacitor/app` for back-button handling) |
| Android        | Gradle 8.14, AGP 8.13, minSdk 24 / targetSdk 36 |

## Brand palette

| Token | Colour | Hex |
| ----- | ------ | --- |
| Deep Navy | primary | `#0D1B2A` |
| Dark Navy | panels | `#1B263B` |
| Slate Blue | accents | `#415A77` |
| Muted Sage | soft sections | `#778D7A` |
| Warm Beige | highlights | `#D4C4A8` |
| Ivory Cream | backgrounds | `#F4F1DE` |

Typography: serif display headings (Libre Caslon Display) with a clean
sans-serif body (Albert Sans), both bundled locally.

## Quick start (website)

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build -> dist/
npm run preview    # serve the production build
npm run typecheck  # TypeScript check
```

## Mobile responsiveness

The site was tested at 320 / 360 / 375 / 390 / 414 / 480 / 768 / 1024 / 1440 px
with an automated Playwright harness (`scripts/test_responsive.py`):

- **Mobile navigation** — OAKORY wordmark, hamburger menu, search, wishlist
  and bag icons (with live cart count), animated drawer, scroll lock while
  open, touch-friendly targets everywhere.
- **Mobile hero** — portrait-composed hero with readable headline, full-width
  tap targets and safe-area padding; a shorter pin keeps it from feeling
  treadmill-like on phones.
- **Product sections** — 2-column grids on phones, 1-column on very narrow
  screens, consistent rounded corners, aspect-ratio-locked images.
- **Animations** — GSAP ScrollTrigger pins, parallax and reveals are kept but
  shortened on phones; `matchMedia` branches prevent scroll-jacking; pinned
  sections re-measure on resize/orientation change; `prefers-reduced-motion`
  degrades everything to static content without removing features.
- **Product details & cart** — swipe gallery rail, rounded size/colour
  selectors, quantity steppers, full-screen-safe cart drawer with working
  subtotal, quantity and removal.
- **No horizontal overflow, no clipped text, no overlap** at any tested width.

## Android app

### What is included

- `android/` — complete Android Studio project (Gradle, app module, resources)
- `capacitor.config.ts` — `appId: com.oakory.store`, `appName: OAKORY`,
  `webDir: dist`
- OAKORY launcher icons (all densities + adaptive), splash screens
  (portrait + landscape), navy status/navigation bar, brand theme colours
- `@capacitor/app` wired into the React shell for correct Android back-button
  behaviour

### Open in Android Studio

1. Install the Android SDK (Android Studio handles this on first open).
2. Open the repository root in Android Studio:
   `File → Open… → select the project folder` (the folder containing
   `android/` and `capacitor.config.ts`).
   Android Studio recognises the Gradle project inside `android/`.
   Alternatively open the `android/` folder directly — either way works.
3. Wait for the Gradle sync to finish, then press **Run** (or
   `./gradlew :app:assembleDebug` in a terminal inside `android/`).

### Build an APK

```bash
# From the project root (needs Node 18+ and the Android SDK on PATH)
npm run build          # builds the website -> dist/
npm run cap:sync       # copies dist/ into android/app/src/main/assets/public
cd android
./gradlew :app:assembleDebug
```

> **WebView build target + polyfills.** Two things make the built bundle run
> on a wide range of Android WebViews:
>
> 1. `vite.config.ts` sets `build.target: "es2018"`. Vite's default target
>    (Chrome 107+) leaves ES2020 syntax (`??`, `?.`) in the single-file
>    bundle, which WebViews older than Chrome 107 reject with a `SyntaxError`
>    on the whole inlined script — the app then shows only background colours.
>    Targeting ES2018 transpiles those constructs.
> 2. `index.html` injects a small `ResizeObserver` + `IntersectionObserver`
>    polyfill as a classic `<script>` in `<head>`, running before the deferred
>    module bundle. WebViews that support ES modules but predate Chrome 64
>    (e.g. Chrome 61–63) lack `ResizeObserver`, which Lenis constructs
>    unguarded at startup — without the polyfill it throws at init and only
>    the background colour shows. The polyfill no-ops on WebViews that already
>    have these APIs.
>
> Both are applied automatically by `npm run build`; no extra step is needed.

The debug APK is written to:

```
android/app/build/outputs/apk/debug/app-debug.apk
```

For a release build, sign it with your keystore and run
`./gradlew :app:assembleRelease`.

### Android behaviour

- **Back button** — menu/search/bag/quick-view/size-guide close first, then
  the app navigates back through its history, and only exits when there is
  nowhere left to go.
- **Persistence** — cart and wishlist use localStorage, which works inside the
  Android WebView, so the bag survives app restarts.
- **Payments** — checkout is a preview; no payment integration exists and
  nothing is charged.

## Project structure

```
├── index.html              # entry HTML (viewport-fit=cover for safe areas)
├── capacitor.config.ts     # Android app configuration
├── src/
│   ├── components/         # Header, CartDrawer, Sheets, ProductCard, …
│   ├── components/home/    # Hero, NewArrivals, EssentialCollection, …
│   ├── context/            # StoreContext — cart + wishlist + panels
│   ├── lib/                # gsap, scroll (Lenis), storage, native bridge
│   ├── pages/              # Home, Shop, Product, Wishlist, Story, …
│   ├── data/               # product catalogue + image manifest
│   └── styles/             # Tailwind theme tokens + global CSS
├── android/                # Android Studio project (generated + branded)
├── scripts/
│   ├── make_android_assets.py  # regenerates icons, splash, theme colours
│   └── test_responsive.py      # Playwright responsive/interaction harness
└── tests/                  # screenshots + responsive-report.json
```

## Testing

```bash
npm run build
npm run preview &          # serves dist on :4173
python3 scripts/test_responsive.py
```

The harness checks every viewport for horizontal overflow, clipped text and
out-of-viewport elements, then drives the menu, search, quick view, cart and
wishlist flows. Screenshots land in `tests/screenshots/`, the report in
`tests/responsive-report.json`.

## Notes

- Images are responsive WebP with focal points, generated by
  `scripts/build_images.py`; edit that script to change the photography.
- The site is a fashion store — all imagery is fashion photography, never
  furniture.
