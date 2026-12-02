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
      R2_PUBLIC_URL: bindings.text(process.env.R2_PUBLIC_URL ?? "https://s3-slide.nikomaru.dev/"),
      CF_ACCESS_CLIENT_ID: bindings.secretsStoreSecret({
        storeId: "d36d5a11ea07462c83bb21a0e9ccb811",
        secretName: "shared_CLOUDFLARE_ACCESS_CLIENT_ID",
      }),
      CF_ACCESS_CLIENT_SECRET: bindings.secretsStoreSecret({
        storeId: "d36d5a11ea07462c83bb21a0e9ccb811",
        secretName: "shared_CLOUDFLARE_ACCESS_CLIENT_SECRET",
      }),
    },
  },
});
