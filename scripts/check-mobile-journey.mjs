import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
try {
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [844, 390]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(process.env.BASE_URL || "http://localhost:3001", { waitUntil: "networkidle" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "true");
    await page.waitForTimeout(1200);
    const section = page.locator(".cargo-journey");
    const start = await section.evaluate((el) => el.getBoundingClientRect().top + scrollY);
    const distance = Math.max(height * 1.6, 900);
    let previous = "";
    for (const [stage, ratio] of [0.1, 0.5, 0.9].entries()) {
      await page.evaluate((y) => window.scrollTo(0, y), start + distance * ratio);
      await page.waitForTimeout(1000);
      assert.equal(await section.getAttribute("data-stage"), String(stage));
      assert.ok(Math.abs((await section.boundingBox()).y) < 3, "Panel stays pinned");
      const position = await page.locator(".journey-truck").getAttribute("transform");
      assert.notEqual(position, previous, "Scrolling moves the truck");
      previous = position;
      for (const selector of [".journey-heading", ".journey-tabs", "#journey-panel", ".freight-scene", ".route-actions"]) {
        const rect = await page.locator(selector).boundingBox();
        assert.ok(rect.y >= -1 && rect.y + rect.height <= height + 1, `${selector} fits ${width}x${height}`);
      }
      assert.ok((await page.locator(".header__container").boundingBox()).y < -20, "Header does not cover the pinned content");
    }
    await page.screenshot({ path: `.reference/responsive/${width}x${height}-touch-journey.png` });
    // A real touch gesture must drive native scrolling, not only scripted scrollTo.
    await page.evaluate((y) => window.scrollTo(0, y), start + distance * 0.4);
    await page.waitForTimeout(300);
    const before = await page.locator(".journey-truck").getAttribute("data-progress");
    const cdp = await page.context().newCDPSession(page);
    const x = Math.round(width * 0.7);
    const y = Math.round(height * 0.7);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let step = 1; step <= 12; step++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - step * 12 }] });
      await page.waitForTimeout(35);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(500);
    assert.ok(Number(await page.locator(".journey-truck").getAttribute("data-progress")) > Number(before), "Touch swipe advances truck");
    await page.evaluate((y) => window.scrollTo(0, y), start + distance + 120);
    await page.waitForTimeout(700);
    assert.ok((await section.boundingBox()).y < -80, "Pin releases after final chapter");
    assert.deepEqual(errors, []);
    console.log(`PASS ${width}x${height}: touch swipe, three scroll chapters, visible controls and pin release`);
    await page.close();
  }
} finally {
  await browser.close();
}
