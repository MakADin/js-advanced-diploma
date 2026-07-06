import js from "@eslint/js";
import jestPlugin from "eslint-plugin-jest";
import globals from "globals";

export default [
  {
    ignores: ["dist/**", "node_modules/**", "coverage"],
  },

  js.configs.recommended,

  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      indent: ["error", 2],
      "no-multi-spaces": "error",
      "no-trailing-spaces": "error",
      "eol-last": ["error", "always"],
      "object-curly-spacing": ["error", "always"],
      "no-plusplus": "off",
      "no-restricted-syntax": "off",
      "no-unused-vars": "warn",
    },
  },

  {
    files: ["**/*/*.test.js", "**/*.spec.js"],
    plugins: {
      jest: jestPlugin,
    },
    languageOptions: {
      globals: {
        ...globals.jest,
      },
    },
    rules: {
      ...jestPlugin.configs.recommended.rules,
    },
  },
];
