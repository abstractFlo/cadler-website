import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Worktrees of Claude Code sessions, each linted in itself.
    ".claude/**",
    // cadler's own model files, copied by scripts/sync-cadler.mts: not part of this app.
    "content/**",
  ]),
]);

export default eslintConfig;
