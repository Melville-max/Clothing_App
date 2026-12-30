import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  server: { watch: { ignored: ["**/.cache/**", "**/dist/**"] } },
  preview: {
    // Accept the platform's proxied preview host as well as localhost.
    host: true,
    allowedHosts: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  // Capacitor renders the built bundle inside an Android WebView. Vite's
  // default build target is baseline-widely-available (Chrome 107+), which
  // leaves ES2020 syntax (?? and ?.) in the bundle. WebViews older than
  // Chrome 107 throw a SyntaxError on the entire inlined <script> and the
  // app renders nothing (only background colours). Target ES2018 so those
  // constructs are transpiled and the app runs on a wide range of WebViews.
  build: {
    target: "es2018",
  },
});
