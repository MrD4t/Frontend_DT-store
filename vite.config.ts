import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  base: "/dt-st-test/",

  build: {
    outDir: "docs",
    emptyOutDir: true,

    rollupOptions: {
      output: {
        entryFileNames: "assets/index-v1.js",
        chunkFileNames: "assets/[name]-v1.js",
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith(".css")) {
            return "assets/index-v1.css";
          }

          return "assets/[name]-v1[extname]";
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
