import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  base: "/",
  server: {
    // The AI chat runs in the Worker: start `npx wrangler dev` (port 8787) next to `npm run dev`.
    proxy: {
      "/api/": {
        target: "http://127.0.0.1:8787",
        configure: (proxy) =>
          proxy.on("error", (_err, _req, res) => {
            res.writeHead(503, { "content-type": "application/json" });
            res.end(JSON.stringify({ error: { code: "unavailable", message: "The local AI server is not running. In a second terminal run: npm run build, then npx wrangler dev" } }));
          }),
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        entryFileNames: "assets/[name]-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash].[ext]",
        manualChunks(id) {
          if (id.includes("node_modules")) {
            return "vendor";
          }
        },
      },
    },
  },
});