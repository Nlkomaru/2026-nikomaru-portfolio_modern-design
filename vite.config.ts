import { fileURLToPath, URL } from "node:url";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import viteTsConfigPaths from "vite-tsconfig-paths";

const isVitest = Boolean(process.env.VITEST);

export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 3000,
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  plugins: [
    ...(!isVitest ? [cloudflare({ viteEnvironment: { name: "ssr" } })] : []),
    viteTsConfigPaths({
      projects: ["./tsconfig.json"],
    }),
    ...(!isVitest ? [tanstackStart()] : []),
    tailwindcss(),
    viteReact(),
  ],
});
