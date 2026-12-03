import js from "@eslint/js";
import react from "eslint-plugin-react";
import a11y from "eslint-plugin-jsx-a11y";
import hooks from "eslint-plugin-react-hooks";
import globals from "globals";
export default [
  { ignores: ["dist/**", "public/mockServiceWorker.js", "public/tripOffline.js", "docs/**"] },
  js.configs.recommended,
  { files: ["src/**/*.{js,jsx}"], languageOptions: { globals: globals.browser, parserOptions: { ecmaFeatures: { jsx: true } } }, plugins: { react, "jsx-a11y": a11y, "react-hooks": hooks }, settings: { react: { version: "detect" } }, rules: { ...react.configs.recommended.rules, ...a11y.configs.recommended.rules, ...hooks.configs.recommended.rules, "react/react-in-jsx-scope": "off", "react/prop-types": "off", "jsx-a11y/no-noninteractive-tabindex": ["error", { roles: ["region"] }], "react-hooks/exhaustive-deps": "error", "no-unused-vars": ["error", { argsIgnorePattern: "^_" }] } },
  { files: ["public/tripAssets.js"], languageOptions: { globals: globals.serviceworker } },
  { files: ["*.js", "scripts/**/*.js"], languageOptions: { globals: globals.node } }
];
