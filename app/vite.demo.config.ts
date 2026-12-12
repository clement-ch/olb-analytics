import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// Construit la page de démonstration du design system en UN SEUL fichier HTML
// (scripts, styles et polices intégrés) : dist-demo/design-system.html.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: {
    outDir: "dist-demo",
    emptyOutDir: true,
    target: "es2022",
    assetsInlineLimit: 100_000_000,
    rollupOptions: { input: "design-system.html" },
  },
});
