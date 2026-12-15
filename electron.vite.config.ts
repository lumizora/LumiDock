import fs from "node:fs";
import path, { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "electron-vite";
import type { Plugin } from "vite";

const CESIUM_STATIC_DIRS = ["Workers", "Assets", "ThirdParty", "Widgets"] as const;
const CESIUM_MIME_TYPES: Record<string, string> = {
  ".js": "application/javascript; charset=utf-8",
  ".cjs": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".wasm": "application/wasm",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".bin": "application/octet-stream",
  ".ktx2": "image/ktx2",
  ".xml": "application/xml",
};

/**
 * 为 Vite 8 + Electron 提供零额外依赖的 Cesium 静态资产（Workers / Assets / ThirdParty / Widgets）
 * 开发态直出中间件与构建态拷贝，确保 window.CESIUM_BASE_URL 在 http:// 与 file:// 下均稳定加载。
 */
function cesiumStaticPlugin(): Plugin {
  const cesiumBuildDir = resolve(import.meta.dirname, "node_modules/cesium/Build/Cesium");
  let outDir = resolve(import.meta.dirname, "out/renderer");

  return {
    name: "lumidock-cesium-static",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use("/cesiumStatic", (req, res, next) => {
        const rawUrl = (req.url ?? "/").split("?")[0] ?? "/";
        const relPath = decodeURIComponent(rawUrl).replace(/^\/+/, "");
        const absPath = resolve(cesiumBuildDir, relPath);
        if (!absPath.startsWith(cesiumBuildDir)) {
          next();
          return;
        }
        try {
          if (fs.existsSync(absPath) && fs.statSync(absPath).isFile()) {
            const ext = path.extname(absPath).toLowerCase();
            res.setHeader("Content-Type", CESIUM_MIME_TYPES[ext] ?? "application/octet-stream");
            res.setHeader("Cache-Control", "public, max-age=3600");
            fs.createReadStream(absPath).pipe(res);
            return;
          }
        } catch {
          /* fall through to next middleware */
        }
        next();
      });
    },
    writeBundle() {
      if (!fs.existsSync(cesiumBuildDir)) return;
      const targetRoot = resolve(outDir, "cesiumStatic");
      fs.mkdirSync(targetRoot, { recursive: true });
      for (const dirName of CESIUM_STATIC_DIRS) {
        const src = resolve(cesiumBuildDir, dirName);
        if (fs.existsSync(src)) {
          fs.cpSync(src, resolve(targetRoot, dirName), { recursive: true, force: true });
        }
      }
    },
  };
}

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
    plugins: [react(), tailwindcss(), cesiumStaticPlugin()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("node_modules/cesium") || id.includes("node_modules/@cesium")) {
              return "cesium-vendor";
            }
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
