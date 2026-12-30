import type { CapacitorConfig } from "@capacitor/cli";

/**
 * OAKORY Android app configuration.
 *
 * The web build is written to `dist/` (vite-plugin-singlefile inlines the JS
 * and CSS into index.html) and Capacitor copies it into the Android app's
 * assets, where the local WebView serves it. Run `npm run build` before
 * `npx cap sync`.
 */
const config: CapacitorConfig = {
  appId: "com.oakory.store",
  appName: "OAKORY",
  webDir: "dist",
  bundledWebRuntime: false,
  backgroundColor: "#0D1B2A",
  android: {
    backgroundColor: "#0D1B2A",
  },
  server: {
    androidScheme: "https",
  },
};

export default config;
