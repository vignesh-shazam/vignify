import { defineConfig } from "eslint/config";
import rootConfig from "../../eslint.config.mjs";

const mobileEslintConfig = defineConfig([
  ...rootConfig,
  {
    rules: {
      // apps/mobile is a Vite + Capacitor SPA without Next.js runtime/next/image.
      "@next/next/no-img-element": "off",
      "@next/next/no-html-link-for-pages": "off",
    },
  },
]);

export default mobileEslintConfig;
