import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
try {
  await page.goto(process.env.BASE_URL || "http://localhost:3001", {
    waitUntil: "networkidle",
  });
  await page.waitForFunction(
    () => document.documentElement.dataset.ready === "true",
  );
  // Resize the same live page: tests orientation changes and pin cleanup, not only fresh loads.
  for (const [width, height] of [
    [1920, 1080],
    [1025, 768],
    [1280, 600],
    [844, 390],
    [320, 568],
    [390, 844],
    [1440, 900],
    [3840, 2160],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(1300);
    await page
      .locator(".cargo-journey")
      .evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top));
    await page.waitForTimeout(1600);
    await page.getByRole("tab", { name: /Supply/ }).click();
    await page.waitForTimeout(1900);
    assert.equal(
      await page.locator(".cargo-journey").getAttribute("data-stage"),
      "2",
    );
    const desktopStack = width >= 1025 && height >= 700;
    assert.equal(
      await page.locator(".restored-service-stack").isVisible(),
      desktopStack,
    );
    const layout = await page.locator(".cargo-journey").evaluate((el) => {
      const copy = el
        .querySelector(".journey-copy-column")
        .getBoundingClientRect();
      const visual = el
        .querySelector(".journey-visual")
        .getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      const controls = el
        .querySelector(".route-actions")
        .getBoundingClientRect();
      return {
        copyWidth: copy.width,
        visualWidth: visual.width,
        top: rect.top,
        height: rect.height,
        controlsBottom: controls.bottom,
      };
    });
    if (width >= 1025)
      assert.ok(Math.abs(layout.copyWidth - layout.visualWidth) < 1);
    {
      assert.ok(Math.abs(layout.top) < 3, "Journey remains pinned on every screen");
      assert.ok(layout.height <= height + 1, "Pinned panel fits vertically");
      assert.ok(
        layout.controlsBottom <= height + 1,
        "Animation controls remain in view",
      );
    }
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    await page.screenshot({
      path: `.reference/responsive/${width}x${height}-motion.png`,
    });
    console.log(
      `PASS live resize ${width}x${height}: pinned journey, chapter controls, no overflow.`,
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
