import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// Builds the preview page into one HTML file with the fonts inlined: preview/dist/index.html
export default defineConfig({
  root: "preview",
  plugins: [react(), viteSingleFile()],
  server: { fs: { allow: ["../.."] } },
  build: { outDir: "dist", emptyOutDir: true },
});
