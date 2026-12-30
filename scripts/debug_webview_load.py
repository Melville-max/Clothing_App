#!/usr/bin/env python3
"""Reproduce the WebView load: serve the built page from http and file:// and
capture console errors + rendered content, to isolate build vs WebView issues."""
import time
from playwright.sync_api import sync_playwright


def check(label, url):
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage"])
        ctx = b.new_context(
            viewport={"width": 390, "height": 844},
            is_mobile=True,
            has_touch=True,
        )
        pg = ctx.new_page()
        errors = []
        pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        pg.on("pageerror", lambda e: errors.append(f"PAGEERROR: {e}"))
        try:
            pg.goto(url, wait_until="networkidle", timeout=30000)
        except Exception as exc:
            print(f"[{label}] navigation failed: {exc}")
            b.close()
            return
        time.sleep(2.0)
        text = pg.evaluate("document.body.innerText.slice(0, 200)")
        root_children = pg.evaluate("document.getElementById('root')?.childElementCount")
        imgs = pg.evaluate("document.images.length")
        print(f"[{label}] root children={root_children}, images={imgs}")
        print(f"  text: {text[:120]!r}")
        if errors:
            print("  console errors:", errors[:4])
        else:
            print("  console: clean")
        b.close()


check("http preview", "http://localhost:4173/")
check("file:// dist", "file:///home/user/dist/index.html")
check("file:// android assets", "file:///home/user/android/app/src/main/assets/public/index.html")
