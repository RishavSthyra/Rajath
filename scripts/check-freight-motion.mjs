import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true, executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
try {
  for (const [width, height] of [[390, 844], [320, 568], [1440, 900]]) {
    const mobile = width < 600;
    const page = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(process.env.BASE_URL || "http://localhost:3001", { waitUntil: "networkidle" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "true");
    await page.waitForFunction(() => document.querySelector(".hero__video").currentTime > 0.1);
    const media = await page.locator("video").evaluateAll((videos) => videos.map((v) => ({
      sources: Array.from(v.querySelectorAll("source"), (s) => s.src), poster: v.poster,
    })));
    assert.equal(media.length, 3);
    assert.ok(media.every((v) => v.sources.every((s) => s.includes("/assets/video/ocean-")) && v.poster.includes("/assets/video/ocean-")));
    const hero = page.locator(".hero__video");
    assert.ok((await hero.evaluate((v) => v.currentSrc)).endsWith(mobile ? "ocean-freight-mobile.mp4" : "ocean-freight.mp4"));
    await page.screenshot({ path: `.reference/responsive/${width}x${height}-ocean-hero.png` });
    const section = page.locator(".cargo-journey");
    const start = await section.evaluate((el) => el.getBoundingClientRect().top + scrollY);
    const distance = Math.max(height * 1.6, 900);
    await page.evaluate((y) => scrollTo(0, y), start + distance * 0.1);
    await page.waitForTimeout(1800);
    const motion = await page.evaluate(async ({ start, distance }) => {
      const truck = document.querySelector(".journey-truck");
      const original = truck.querySelector("[data-truck-face]");
      let childChanges = 0;
      const observer = new MutationObserver((records) => { childChanges += records.filter((r) => r.type === "childList").length; });
      observer.observe(truck, { childList: true, subtree: true });
      const values = [];
      const layouts = [];
      const frames = [];
      let previous = performance.now();
      scrollTo(0, start + distance * 0.8);
      for (let i = 0; i < 100; i++) {
        await new Promise(requestAnimationFrame);
        const now = performance.now();
        frames.push(now - previous);
        previous = now;
        values.push(Number(truck.getAttribute("data-progress")));
        layouts.push(document.querySelector(".journey-visual").getBoundingClientRect().height);
      }
      observer.disconnect();
      return { values, childChanges, sameNode: original === truck.querySelector("[data-truck-face]"),
        layoutChange: Math.max(...layouts) - Math.min(...layouts), maxFrame: Math.max(...frames) };
    }, { start, distance });
    assert.equal(motion.childChanges, 0, "No SVG DOM rebuilds while moving/changing chapters");
    assert.ok(motion.sameNode);
    const maxStep = Math.max(...motion.values.slice(1).map((v, i) => Math.abs(v - motion.values[i])));
    assert.ok(maxStep < 0.2, `Scroll changes ease through intermediate positions (${maxStep})`);
    assert.ok(motion.values.at(-1) > 0.78);
    assert.ok(motion.layoutChange < 1, `Chapter changes don't resize scene (${motion.layoutChange})`);
    assert.ok(await hero.evaluate((v) => v.paused), "Offscreen hero is paused");
    await page.screenshot({ path: `.reference/responsive/${width}x${height}-smooth-journey.png` });
    assert.deepEqual(errors, []);
    console.log(`PASS ${width}x${height}: ship video, eased motion max-step=${maxStep.toFixed(3)}, stable SVG nodes/layout; slowest sampled frame=${motion.maxFrame.toFixed(1)}ms`);
    await page.close();
  }
} finally {
  await browser.close();
}
