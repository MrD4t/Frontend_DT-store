import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "github-pages-spa-files",
      enforce: "post",
      generateBundle(_, bundle) {
        const indexAsset = bundle["index.html"];
        if (indexAsset && indexAsset.type === "asset") {
          this.emitFile({
            type: "asset",
            fileName: "404.html",
            source: indexAsset.source,
          });
        }
        this.emitFile({
          type: "asset",
          fileName: ".nojekyll",
          source: "",
        });
      },
    },
  ],

  base: "/Frontend_DT-store/",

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
