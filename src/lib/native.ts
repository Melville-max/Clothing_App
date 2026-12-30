import { App } from "@capacitor/app";
import { Capacitor, type PluginListenerHandle } from "@capacitor/core";

/** True when running inside the OAKORY Android (or iOS) app, not a browser. */
export function isNativePlatform(): boolean {
  return Capacitor.isNativePlatform();
}

/**
 * Android hardware back handling.
 *
 * The web app decides what "back" means first — an open menu, search, bag,
 * quick view or size guide is closed — and only falls through to navigating
 * the in-app history when nothing is open, exiting the app as the last step.
 *
 * In a browser this is a no-op, so the same code path serves the website and
 * the app.
 */
export async function trackBackButton(onBack: () => boolean | Promise<boolean>): Promise<() => void> {
  if (!Capacitor.isNativePlatform()) return () => {};

  const handle: PluginListenerHandle = await App.addListener("backButton", async () => {
    const handled = await onBack();
    if (!handled) await App.exitApp();
  });

  return () => {
    void handle.remove();
  };
}
