import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
  worker: {
    name: "nikomaru-portfolio-headless",
    compatibilityDate: "2025-09-02",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/worker.ts",
    workersDev: true,
    previewUrls: true,
    observability: {
      enabled: true,
    },
    env: {
      SLIDE_BUCKET: bindings.r2({
        name: "slide-nikomaru",
      }),
    },
  },
});
