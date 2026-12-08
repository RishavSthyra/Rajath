import { chromium } from "playwright";

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("https://mvplogistics.eu/en/main-en/", {
  waitUntil: "domcontentloaded",
  timeout: 60_000,
});
await page.waitForTimeout(8_000);

const positions = [
  0, 700, 1400, 2200, 3200, 4400, 5600, 7000, 8500, 10000, 11300,
];
for (const y of positions) {
  await page.evaluate((position) => window.scrollTo(0, position), y);
  await page.waitForTimeout(1_000);
  await page.screenshot({
    path: `.reference/scroll-${String(y).padStart(5, "0")}.png`,
  });
}

await browser.close();
