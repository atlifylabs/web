import { apps, installer } from "./scripts/installers.mjs";
import path from "node:path";
import { defineConfig } from "vite";
import solidPlugin from "vite-plugin-solid";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    solidPlugin(),
    tailwindcss(),
    {
      name: "atlify-installers",
      configureServer(server) {
        for (const app of apps) {
          server.middlewares.use(`/${app}.sh`, (_req, res) => {
            res.setHeader("Content-Type", "text/plain; charset=utf-8");
            res.end(installer(app));
          });
        }
      },
      generateBundle() {
        for (const app of apps) {
          this.emitFile({ type: "asset", fileName: `${app}.sh`, source: installer(app) });
        }
      },
    },
  ],
  resolve: {
    alias: {
      "@atlify/ui": path.resolve(__dirname, "packages/ui/src/index.ts"),
    },
  },
  build: {
    target: "esnext",
  },
});
