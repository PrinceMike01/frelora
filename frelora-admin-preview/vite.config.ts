import { existsSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// "npm run build" makes the design preview: one HTML file that opens with a double click.
// "npm run build:test" makes the admin that works with the accounts test, inside that folder.
// There the script, styles and fonts are separate files, because its security policy refuses scripts inside the page.
const TEST = "../frelora-accounts-test";
export default defineConfig(({ mode }) => {
  if (mode !== "live") return { plugins: [react(), viteSingleFile()], server: { host: "localhost", port: 4400 } };
  if (!existsSync(TEST)) throw new Error("Put this folder beside frelora-accounts-test first.");
  return {
    base: "/admin/",
    plugins: [react(), { name: "title", transformIndexHtml: (html: string) => html.replace(/<title>.*<\/title>/, "<title>Frelora admin</title>").replace(/<meta name="claude:search"[^>]*>\n/, "") }],
    build: { outDir: `${TEST}/admin`, emptyOutDir: true, assetsInlineLimit: 0, modulePreload: false, rolldownOptions: { output: { entryFileNames: "assets/admin.js", assetFileNames: "assets/[name][extname]" } } },
  };
});
