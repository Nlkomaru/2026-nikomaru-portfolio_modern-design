import { bindings, defineConfig } from "cf/config";

try {
  process.loadEnvFile();
} catch {
  // .env is optional (e.g. in CI where env vars are injected by secret-manager)
}

export default defineConfig({
  accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
  worker: {
    name: "nikomaru-portfolio-headless",
    compatibilityDate: "2025-09-02",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/worker.ts",
    domains: ["modern.nikomaru.dev"],
    workersDev: true,
    previewUrls: true,
    observability: {
      enabled: true,
    },
    env: {
      SLIDE_BUCKET: bindings.r2({
        name: "slide-nikomaru",
      }),
      OMOIDE_API_KEY: bindings.secret(),
    },
  },
});
