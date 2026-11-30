// allurerc.mjs
import { defineConfig } from "allure";

export default defineConfig({
  name: "My Playwright Tests",
  output: "./allure-report",
  historyPath: "./.allure/history.jsonl",   // enables trends and test history
  appendHistory: true,
  plugins: {
    awesome: {
      options: {
        singleFile: false,  // true = one self-contained HTML file, easy to share
        reportLanguage: "en",
      },
    },
  },
});