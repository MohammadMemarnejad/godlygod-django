import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/static/",
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    origin: "http://localhost:5173",
  },
  build: {
    outDir: resolve(__dirname, "../backend/static_built"),
    emptyOutDir: true,
    manifest: "manifest.json",
    rollupOptions: {
      input: {
        main: resolve(__dirname, "src/entries/main.ts"),
        landing: resolve(__dirname, "src/entries/landing.ts"),
      },
    },
  },
});
