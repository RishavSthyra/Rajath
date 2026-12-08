import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
await page.goto(process.env.BASE_URL || "http://localhost:3001", {
  waitUntil: "networkidle",
});
await page.waitForFunction(
  () => document.documentElement.dataset.ready === "true",
);
await page.waitForTimeout(1500);
const dockChecks = await page.evaluate(() => {
  const route = document.querySelector("#cargo-route");
  const screenPoint = (path, distance) => {
    const p = path.getPointAtLength(distance);
    return new DOMPoint(p.x, p.y).matrixTransform(path.getScreenCTM());
  };
  return [".origin-dock-threshold", ".destination-dock-threshold"].map(
    (selector, index) => {
      const dock = document.querySelector(selector);
      const point = screenPoint(dock, dock.getTotalLength() / 2);
      const endpoint = screenPoint(route, index ? route.getTotalLength() : 0);
      return Math.hypot(point.x - endpoint.x, point.y - endpoint.y);
    },
  );
});
assert.ok(
  dockChecks.every((distance) => distance < 0.1),
  "Road connects exactly to both loading-bay thresholds",
);
assert.equal(
  await page.locator(".journey-road").getAttribute("d"),
  await page.locator("#cargo-route").getAttribute("d"),
);
const start = await page
  .locator(".cargo-journey")
  .evaluate((el) => el.getBoundingClientRect().top + scrollY);
let previous = "";
for (const [index, ratio] of [0.1, 0.5, 0.9].entries()) {
  await page.evaluate((y) => window.scrollTo(0, y), start + 900 * 1.6 * ratio);
  await page.waitForTimeout(1800);
  assert.equal(
    await page.locator(".cargo-journey").getAttribute("data-stage"),
    `${index}`,
  );
  const position = await page
    .locator(".journey-truck")
    .getAttribute("transform");
  assert.notEqual(position, previous);
  previous = position;
  const rect = await page.locator(".cargo-journey").boundingBox();
  assert.ok(Math.abs(rect.y) < 3, `Pinned journey stays in view, y=${rect.y}`);
  const copy = await page.locator(".journey-copy-column").boundingBox();
  const visual = await page.locator(".journey-visual").boundingBox();
  assert.ok(
    copy.x + copy.width <= visual.x + 1,
    "Left content and right animation do not overlap",
  );
  assert.ok(
    Math.abs(copy.width - visual.width) < 1,
    "Journey uses an exact 50/50 split",
  );
  await page.screenshot({
    path: `.reference/editorial/journey-stage-${index}.png`,
  });
}
await page.getByRole("tab", { name: /Specify/ }).click();
await page.waitForTimeout(2000);
assert.equal(
  await page.locator(".cargo-journey").getAttribute("data-stage"),
  "0",
);
await page.getByRole("tab", { name: /Supply/ }).click();
await page.waitForTimeout(2000);
assert.equal(
  await page.locator(".cargo-journey").getAttribute("data-stage"),
  "2",
);
await page
  .getByRole("button", { name: "Explore collection", exact: true })
  .click();
await page.waitForTimeout(2000);
assert.equal(
  await page.locator(".cargo-journey").getAttribute("data-stage"),
  "0",
);
assert.equal(await page.locator(".loading-aprons path").count(), 2);
assert.ok(
  (await page.locator("#cargo-route").evaluate((el) => el.getTotalLength())) >
    850,
  "Longer route provides room for the journey",
);
await page.getByRole("button", { name: /Play journey/ }).click();
await page.waitForTimeout(1500);
const movingProgress = Number(
  await page.locator(".journey-truck").getAttribute("data-progress"),
);
assert.ok(movingProgress > 0.05 && movingProgress < 0.4);
await page.getByRole("button", { name: /Pause journey/ }).click();
const pausedPosition = await page
  .locator(".journey-truck")
  .getAttribute("transform");
await page.waitForTimeout(300);
assert.equal(
  await page.locator(".journey-truck").getAttribute("transform"),
  pausedPosition,
);
await page.getByRole("button", { name: /Play journey/ }).click();
await page
  .getByRole("button", { name: /Replay journey/ })
  .waitFor({ timeout: 15000 });
assert.equal(
  await page.locator(".cargo-journey").getAttribute("data-stage"),
  "2",
);
assert.equal(
  await page.locator(".journey-truck").getAttribute("data-progress"),
  "1.0000",
);
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(1200);
await page.evaluate(() => {
  const el = document.querySelector(".journey-tabs");
  window.scrollBy(0, el.getBoundingClientRect().top - 150);
});
await page.waitForTimeout(1600);
await page.getByRole("tab", { name: /Source/ }).click();
await page.waitForTimeout(1800);
assert.equal(
  await page.locator(".cargo-journey").getAttribute("data-stage"),
  "1",
);
assert.equal(
  await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
  false,
);
await page.getByRole("button", { name: /Play journey/ }).click();
await page.waitForTimeout(800);
await page.getByRole("button", { name: /Pause journey/ }).click();
const mobilePaused = await page
  .locator(".journey-truck")
  .getAttribute("transform");
await page.waitForTimeout(300);
assert.equal(
  await page.locator(".journey-truck").getAttribute("transform"),
  mobilePaused,
);
await page.screenshot({
  path: ".reference/editorial/journey-mobile-current.png",
});
assert.deepEqual(errors, []);
console.log(
  "PASS: pinned scroll chapters, truck/route movement, chapter click navigation, desktop-to-mobile resize, no runtime errors.",
);
await browser.close();
