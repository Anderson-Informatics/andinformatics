import js from "@eslint/js";
import ts from "typescript-eslint";
import vue from "eslint-plugin-vue";

export default ts.config(
  {
    ignores: [
      "node_modules/**",
      ".nuxt/**",
      ".output/**",
      ".netlify/**",
      "test-results/**",
      "playwright-report/**",
    ],
  },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...vue.configs["flat/essential"],
  {
    files: ["**/*.vue"],
    languageOptions: {
      parserOptions: { parser: ts.parser },
      globals: { HTMLElement: "readonly" },
    },
    rules: { "no-undef": "off" },
  },
  {
    languageOptions: {
      globals: {
        process: "readonly",
        console: "readonly",
        document: "readonly",
        window: "readonly",
        fetch: "readonly",
        Response: "readonly",
        URL: "readonly",
        Buffer: "readonly",
        TextDecoder: "readonly",
        AbortSignal: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        ref: "readonly",
        reactive: "readonly",
        watch: "readonly",
        nextTick: "readonly",
        onBeforeUnmount: "readonly",
        onMounted: "readonly",
        useId: "readonly",
        useTemplateRef: "readonly",
        useRuntimeConfig: "readonly",
        defineNuxtConfig: "readonly",
      },
    },
  },
);
