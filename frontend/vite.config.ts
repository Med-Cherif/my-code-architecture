import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // `@/` is the only alias. Every cross-feature import goes through it, so a
    // module never reaches into a sibling with `../../orders/...`.
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
