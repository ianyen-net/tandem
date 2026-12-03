import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "tandem",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-02",
    compatibilityFlags: ["nodejs_compat"],
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({
        id: "e204ebd5-2850-4731-8a31-b8822691e96c",
        name: "tandem-db",
      }),
    },
  }),
});
