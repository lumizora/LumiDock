import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "electron-vite";

export default defineConfig({
  main: {
    build: {
      externalizeDeps: true,
    },
  },
  preload: {
    build: {
      externalizeDeps: true,
      rollupOptions: {
        output: {
          format: "cjs",
          entryFileNames: "[name].cjs",
        },
      },
    },
  },
  renderer: {
    resolve: {
      alias: {
        "@": resolve(import.meta.dirname, "src/renderer"),
        "@shared": resolve(import.meta.dirname, "src/shared"),
      },
    },
    plugins: [react(), tailwindcss()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes("node_modules/react") ||
              id.includes("node_modules/react-dom") ||
              id.includes("node_modules/react-router")
            ) {
              return "react-vendor";
            }
            if (id.includes("node_modules/@astryxdesign")) {
              return "astryx-vendor";
            }
            if (id.includes("node_modules/lucide-react")) {
              return "lucide-vendor";
            }
            if (
              id.includes("node_modules/@codemirror") ||
              id.includes("node_modules/@uiw/react-codemirror") ||
              id.includes("node_modules/@lezer")
            ) {
              return "codemirror-vendor";
            }
            return undefined;
          },
        },
      },
    },
    server: {
      port: 5088,
      strictPort: true,
    },
  },
});
