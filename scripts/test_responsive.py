#!/usr/bin/env python3
"""OAKORY responsive + interaction test harness.

Loads the built site at each viewport width, scrolls the full page, checks for
horizontal overflow, clipped text and elements outside the viewport, and
exercises the key interactions (menu, cart, product quick view, add to bag).
Saves viewport screenshots and a JSON report.
"""
import json
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = "http://localhost:4173"
OUT = Path(__file__).resolve().parent.parent / "tests" / "screenshots"
OUT.mkdir(parents=True, exist_ok=True)

WIDTHS = [320, 360, 375, 390, 414, 480, 768, 1024, 1440]

report = {"widths": [], "interactions": []}


def measure(page):
    """Return overflow + element-outside-viewport + clipped-text diagnostics."""
    page.evaluate("window.scrollTo(0, 0)")
    time.sleep(0.3)
    return page.evaluate(
        """() => {
      const docW = document.documentElement.clientWidth;
      const issues = [];
      const overflowPx = Math.max(0, Math.round(Number(document.documentElement.scrollWidth) - Number(docW)));
      if (overflowPx > 0) issues.push(`page horizontal overflow: ${overflowPx}px`);

      const offenders = [];
      const clippedByAncestor = (el) => {
        let node = el.parentElement;
        while (node && node !== document.body) {
          const ox = getComputedStyle(node).overflowX;
          if (ox === 'hidden' || ox === 'clip' || ox === 'auto' || ox === 'scroll') return true;
          node = node.parentElement;
        }
        return false;
      };
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (clippedByAncestor(el)) continue;
        if (r.right > docW + 1 || r.left < -1) {
          const cls = (el.className && typeof el.className === 'string') ? el.className.slice(0, 48) : el.tagName;
          offenders.push(`${el.tagName}.${cls} left=${Math.round(r.left)} right=${Math.round(r.right)}`);
        }
        if (offenders.length > 8) break;
      }

      const clipped = [];
      for (const el of document.querySelectorAll('body *')) {
        if (el.closest('.clip-window') || el.classList.contains('sr-only')) continue;
        if (!el.textContent || !el.textContent.trim()) continue;
        const kids = Array.from(el.children);
        if (kids.length && kids.every((k) => getComputedStyle(k).position === 'absolute')) continue;
        if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === 'hidden') {
          const cls = (el.className && typeof el.className === 'string') ? el.className.slice(0, 48) : el.tagName;
          clipped.push(`${el.tagName}.${cls} (${el.scrollWidth}>${el.clientWidth})`);
        }
        if (clipped.length > 6) break;
      }
      return { docW, overflowPx, offenders, clipped, issues };
    }"""
    )


def scroll_through(page, steps=24, pause=0.22):
    height = page.evaluate("document.body.scrollHeight")
    step = max(height // steps, 300)
    for y in range(0, height + 1, step):
        page.evaluate(f"window.scrollTo(0, {y})")
        time.sleep(pause)


def viewport_shots(page, name, positions=(0, 0.35, 0.7, 1.0)):
    height = page.evaluate("document.body.scrollHeight")
    vh = page.evaluate("window.innerHeight")
    for frac in positions:
        y = min(int(height * frac), max(height - vh, 0))
        page.evaluate(f"window.scrollTo(0, {y})")
        time.sleep(0.3)
        try:
            page.screenshot(path=str(OUT / f"{name}-{int(frac * 100)}.png"), animations="disabled")
        except Exception as exc:  # noqa: BLE001
            print(f"  [warn] screenshot failed {name}@{frac}: {exc}")


def main():
    with sync_playwright() as p:
        for w in WIDTHS:
            h = 900 if w >= 768 else 800
            browser = p.chromium.launch(
                args=["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"]
            )
            ctx = browser.new_context(
                viewport={"width": w, "height": h},
                device_scale_factor=1,
                is_mobile=True,
                has_touch=w < 768,
            )
            page = ctx.new_page()
            try:
                page.goto(f"{BASE}/", wait_until="networkidle")
                time.sleep(1.2)

                entry = {"width": w, "height": h, "overflow": {}, "screenshots": []}
                entry["overflow"] = measure(page)
                scroll_through(page)
                entry["overflow_after_scroll"] = measure(page)
                viewport_shots(page, f"home-{w}")
                entry["screenshots"] = [f"home-{w}-{int(f * 100)}.png" for f in (0, 0.35, 0.7, 1.0)]
                report["widths"].append(entry)
                print(f"[done] width {w}: overflow before={entry['overflow']['overflowPx']}px after={entry['overflow_after_scroll']['overflowPx']}px clipped={entry['overflow_after_scroll']['clipped']}")
            finally:
                ctx.close()
                browser.close()

        # ---- interactions at 375x812 (iPhone-class) ----
        browser = p.chromium.launch(
            args=["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"]
        )
        ctx = browser.new_context(
            viewport={"width": 375, "height": 812},
            device_scale_factor=1,
            is_mobile=True,
            has_touch=True,
        )
        page = ctx.new_page()

        def step(name, ok, note=""):
            report["interactions"].append({"test": name, "ok": ok, "note": note})
            print(f"[{'PASS' if ok else 'FAIL'}] {name} {note}")

        try:
            page.goto(f"{BASE}/", wait_until="networkidle")
            time.sleep(1.2)

            # 1. Mobile menu opens and closes.
            page.locator('button[aria-label="Open menu"]').click()
            time.sleep(0.8)
            step("mobile menu opens", page.locator('dialog[aria-label="Menu"]').is_visible())
            page.screenshot(path=str(OUT / "interaction-menu-open.png"))
            page.locator('dialog[aria-label="Menu"] button[aria-label="Close"]').click()
            time.sleep(0.8)
            step("mobile menu closes", not page.locator('dialog[aria-label="Menu"]').is_visible())

            # 2. Search sheet.
            page.locator('button[aria-label="Search"]').click()
            time.sleep(0.8)
            step("search sheet opens", page.locator('dialog[aria-label="Search"]').is_visible())
            page.locator('dialog[aria-label="Search"] input').fill("coat")
            time.sleep(0.6)
            results = page.locator('dialog[aria-label="Search"] a').count()
            step("search returns results", results > 0, f"({results} results)")
            page.locator('dialog[aria-label="Search"] button[aria-label="Close"]').click()
            time.sleep(0.6)

            # 3. Quick view from a product card.
            page.locator("button[aria-label^='Quick view']").first.click()
            time.sleep(0.9)
            step("quick view opens", page.locator('dialog[aria-label^="Quick view:"]').is_visible())
            page.screenshot(path=str(OUT / "interaction-quickview.png"))
            page.locator('dialog[aria-label^="Quick view:"] button[aria-label="Close"]').click()
            time.sleep(0.6)

            # 4. Add to bag via a product page.
            page.goto(f"{BASE}/#/product/aldwyn-belted-coat", wait_until="networkidle")
            time.sleep(1.2)
            page.locator('input[type="radio"][value="M"]').first.check()
            time.sleep(0.3)
            page.locator('button[type="submit"]:has-text("Add to bag")').click()
            time.sleep(1.0)
            step("add to bag opens cart", page.locator('dialog[aria-label="Shopping bag"]').is_visible())
            page.screenshot(path=str(OUT / "interaction-cart.png"))

            # 5. Quantity + subtotal.
            page.locator('dialog[aria-label="Shopping bag"] button[aria-label="Increase quantity"]').click()
            time.sleep(0.3)
            qty = page.locator('dialog[aria-label="Shopping bag"] span[aria-live="polite"]').first.inner_text()
            step("cart quantity updates", qty == "2", f"(quantity={qty})")

            # 6. Remove line.
            page.locator('dialog[aria-label="Shopping bag"] button[aria-label^="Remove"]').first.click()
            time.sleep(0.8)
            step("remove from cart works",
                 page.locator('dialog[aria-label="Shopping bag"]:has-text("Your bag is empty")').is_visible())
            page.locator('dialog[aria-label="Shopping bag"] button[aria-label="Close"]').click()
            time.sleep(0.6)

            # 7. Wishlist toggle.
            page.goto(f"{BASE}/#/product/marlow-trench", wait_until="networkidle")
            time.sleep(1.2)
            page.locator('button[aria-label^="Save"]').first.click()
            time.sleep(0.8)
            step("wishlist toggle + notice", page.locator('[role="status"]:has-text("wishlist")').is_visible())

            # 8. No overflow on the product page.
            page.goto(f"{BASE}/#/product/aldwyn-belted-coat", wait_until="networkidle")
            time.sleep(1.2)
            scroll_through(page, steps=10)
            diag = measure(page)
            step("product page no horizontal overflow", diag["overflowPx"] <= 0, f"({diag['overflowPx']}px)")

            # 9. Shop page.
            page.goto(f"{BASE}/#/shop", wait_until="networkidle")
            time.sleep(1.2)
            scroll_through(page, steps=10)
            diag = measure(page)
            step("shop page no horizontal overflow", diag["overflowPx"] <= 0, f"({diag['overflowPx']}px)")
            viewport_shots(page, "interaction-shop-mobile")

            # 10. Tap targets: every interactive element is comfortably tappable.
            page.goto(f"{BASE}/", wait_until="networkidle")
            time.sleep(1.2)
            small = page.evaluate(
                """() => {
      const bad = [];
      for (const el of document.querySelectorAll('button, a, [role="button"], input[type="radio"], input[type="submit"]')) {
        if (el.closest('dialog[open]') || el.closest('[hidden]')) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        // Only elements currently intersecting the viewport are tappable now.
        if (r.bottom < 0 || r.top > window.innerHeight) continue;
        if (r.height < 36) {
          const cls = (el.className && typeof el.className === 'string') ? el.className.slice(0, 48) : el.tagName;
          bad.push(`${el.tagName}.${cls} h=${Math.round(r.height)}`);
        }
        if (bad.length > 10) break;
      }
      return bad;
    }"""
            )
            step("touch targets >=36px on home", not small, f"({small[:3]})")
        finally:
            ctx.close()
            browser.close()

        # ---- desktop flow at 1440x900 ----
        browser = p.chromium.launch(
            args=["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"]
        )
        ctx = browser.new_context(
            viewport={"width": 1440, "height": 900},
            device_scale_factor=1,
        )
        page = ctx.new_page()
        try:
            page.goto(f"{BASE}/", wait_until="networkidle")
            time.sleep(1.2)
            desktop_nav = page.locator('nav[aria-label="Main"] a').count()
            step("desktop nav links visible", desktop_nav >= 4, f"({desktop_nav} links)")
            hamburger = page.locator('button[aria-label="Open menu"]').is_visible()
            step("hamburger hidden on desktop", not hamburger)

            # Scroll to products and quick view + add to bag on desktop.
            page.locator("button[aria-label^='Quick view']").first.click()
            time.sleep(0.9)
            step("desktop quick view opens", page.locator('dialog[aria-label^="Quick view:"]').is_visible())
            page.locator('dialog[aria-label^="Quick view:"] button[aria-label="Close"]').click()
            time.sleep(0.6)

            page.goto(f"{BASE}/#/product/aldwyn-belted-coat", wait_until="networkidle")
            time.sleep(1.2)
            page.locator('input[type="radio"][value="M"]').first.check()
            page.locator('button[type="submit"]:has-text("Add to bag")').click()
            time.sleep(1.0)
            step("desktop add to bag opens cart", page.locator('dialog[aria-label="Shopping bag"]').is_visible())
            page.screenshot(path=str(OUT / "interaction-cart-desktop.png"))
            page.locator('dialog[aria-label="Shopping bag"] button[aria-label="Close"]').click()
        finally:
            ctx.close()
            browser.close()

    print(json.dumps(report, indent=2))
    with open(OUT.parent / "responsive-report.json", "w") as f:
        json.dump(report, f, indent=2)

    fails = [r for r in report["interactions"] if not r["ok"]]
    width_issues = [
        w
        for w in report["widths"]
        if w["overflow"]["overflowPx"] > 0
        or w["overflow_after_scroll"]["overflowPx"] > 0
        or w["overflow_after_scroll"]["offenders"]
        or w["overflow_after_scroll"]["clipped"]
    ]
    print(f"\n== SUMMARY: {len(report['interactions']) - len(fails)}/{len(report['interactions'])} interactions passed; "
          f"{len(width_issues)} widths with layout issues ==")
    return 1 if (fails or width_issues) else 0


if __name__ == "__main__":
    sys.exit(main())
