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
    // Cloudflare Pages (next-on-pages) / OpenNext ビルド成果物
    ".vercel/**",
    ".open-next/**",
    // wrangler dev 実行時の中間ディレクトリ
    ".wrangler/**",
  ]),
]);

export default eslintConfig;
