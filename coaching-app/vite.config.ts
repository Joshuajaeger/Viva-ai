import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import hosting from "./vercel.json" with { type: "json" };

// The preview server sends the production headers, so the browser tests run under the real CSP.
const headers = Object.fromEntries(hosting.headers[0]!.headers.map((h) => [h.key, h.value]));

export default defineConfig({
  base: "./",
  plugins: [react()],
  preview: { headers },
});
