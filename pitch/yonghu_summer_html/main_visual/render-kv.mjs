import { chromium } from "/Users/apple/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs";

const html = "/Users/apple/Desktop/shake/06 运营类/永湖五村联动项目/outputs/yonghu_summer_html/main_visual/kv-composite.html";
const out = "/Users/apple/Desktop/shake/06 运营类/永湖五村联动项目/outputs/yonghu_summer_html/main_visual/yonghu-main-kv-16x9-title.png";

const browser = await chromium.launch({
  headless: true,
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto(`file://${html}`, { waitUntil: "load" });
await page.screenshot({ path: out, fullPage: false });
await browser.close();
console.log(out);
