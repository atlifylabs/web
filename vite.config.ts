import path from "node:path";
import { defineConfig } from "vite";
import solidPlugin from "vite-plugin-solid";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [solidPlugin(), tailwindcss()],
  resolve: {
    alias: {
      "@atlify/ui": path.resolve(__dirname, "packages/ui/src/index.ts"),
    },
  },
  build: {
    target: "esnext",
  },
});
