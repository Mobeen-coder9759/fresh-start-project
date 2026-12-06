import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "fresh-start-project",
    compatibilityDate: "2026-11-30",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/server.ts",
  },
});
