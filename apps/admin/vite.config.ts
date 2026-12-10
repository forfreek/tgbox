import path from "node:path";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // The SSR chunk graph contains shared schema cycles. Preserve module execution order so
  // schemas cannot call Zod constructors from a chunk that has not initialized yet.
  environments: { ssr: { build: { rolldownOptions: { output: { strictExecutionOrder: true } } } } },
  server: { port: 8789, strictPort: true, host: "127.0.0.1" },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  plugins: [
    cloudflare({
      // UI smoke tests use local D1/R2 and must not establish an AI remote proxy.
      remoteBindings: process.env.TGBOX_LOCAL_ONLY !== "1",
      viteEnvironment: { name: "ssr" },
      // Share the local D1/R2 state with the bot (`wrangler dev --persist-to ../../.data/wrangler`).
      persistState: { path: path.resolve(import.meta.dirname, "../../.data/wrangler") },
    }),
    tanstackStart(),
    viteReact(),
    tailwindcss(),
  ],
});
