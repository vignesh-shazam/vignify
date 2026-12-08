import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],

  // Load .env.local from the mobile app root
  envDir: projectRoot,

  root: path.resolve(projectRoot, "src/entry"),
  base: "./",

  resolve: {
    alias: {
      "@": path.resolve(projectRoot, "src"),
      "@vignify/shared": path.resolve(projectRoot, "../../packages/shared/src/index.ts"),
    },
  },

  publicDir: path.resolve(projectRoot, "public"),

  build: {
    outDir: path.resolve(projectRoot, "capacitor-web"),
    emptyOutDir: true,
    assetsDir: "assets",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/three")) {
            return "vendor-three";
          }
          if (
            id.includes("node_modules/@react-three") ||
            id.includes("node_modules/three-stdlib")
          ) {
            return "vendor-r3f";
          }
          if (id.includes("node_modules/@supabase")) {
            return "vendor-supabase";
          }
          if (id.includes("node_modules/lucide-react")) {
            return "vendor-icons";
          }
          return undefined;
        },
      },
    },
  },
});
