import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "/Users/apple/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs";

const htmlPath = "/Users/apple/Desktop/shake/06 运营类/永湖五村联动项目/outputs/yonghu_summer_html/index.html";
const outDir = "/Users/apple/Desktop/shake/06 运营类/永湖五村联动项目/outputs/yonghu_summer_html/qa";
await fs.mkdir(outDir, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});

async function checkPage(name, viewport) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  const failed = [];
  page.on("requestfailed", (req) => failed.push(req.url()));
  await page.goto(`file://${htmlPath}`, { waitUntil: "load" });
  await page.waitForTimeout(600);
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    scrollHeight: document.documentElement.scrollHeight,
    imgs: [...document.images].map((img) => ({
      src: img.getAttribute("src"),
      ok: img.complete && img.naturalWidth > 0,
      w: img.naturalWidth,
      h: img.naturalHeight,
    })),
  }));
  await page.screenshot({ path: path.join(outDir, `${name}.png`), fullPage: true });
  await page.close();
  return { name, viewport, failed, metrics };
}

const results = [
  await checkPage("desktop", { width: 1440, height: 1200 }),
  await checkPage("mobile", { width: 390, height: 900 }),
];

await browser.close();
await fs.writeFile(path.join(outDir, "render-check.json"), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
