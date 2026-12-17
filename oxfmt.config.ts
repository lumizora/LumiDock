import { readFileSync } from "node:fs";
import { defineConfig, type OxfmtConfig } from "oxfmt";

const formatting: OxfmtConfig = JSON.parse(
  readFileSync(new URL("./.prettierrc", import.meta.url), "utf8"),
);

export default defineConfig({
  ...formatting,
  sortImports: {
    groups: ["builtin", "external", "internal", ["parent", "sibling", "index"], "unknown"],
    newlinesBetween: false,
  },
  sortPackageJson: false,
  ignorePatterns: [
    "**/*.md",
    "docs/",
    "pnpm-lock.yaml",
    "src/renderer/theme/lumi.css",
    "src/renderer/theme/lumi.css.d.ts",
    "src/renderer/theme/lumi.d.ts",
    "src/renderer/theme/lumi.js",
    "src/shared/protocol/generated-*.ts",
  ],
});
