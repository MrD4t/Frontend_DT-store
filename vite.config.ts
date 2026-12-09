import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "github-pages-spa-files",
      closeBundle() {
        const outDir = path.resolve(__dirname, "docs");
        const indexHtml = path.join(outDir, "index.html");
        if (fs.existsSync(indexHtml)) {
          fs.copyFileSync(indexHtml, path.join(outDir, "404.html"));
        }
        fs.writeFileSync(path.join(outDir, ".nojekyll"), "");
      },
    },
  ],

  base: "/dt-st-test/",

  build: {
    outDir: "docs",
    emptyOutDir: true,

    rollupOptions: {
      output: {
        entryFileNames: "assets/index-v1-[hash].js",
        chunkFileNames: "assets/[name]-v1-[hash].js",
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith(".css")) {
            return "assets/index-v1-[hash][extname]";
          }

          return "assets/[name]-v1-[hash][extname]";
        },
      },
    },
  },

  server: {
    host: true,
    port: 5173,
    strictPort: false,
  },

  preview: {
    host: true,
    port: 4173,
  },
});
