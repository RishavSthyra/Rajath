import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
await mkdir(".reference/refinements", { recursive: true });
const errors = [];
for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 390, height: 844 },
]) {
  const page = await browser.newPage({ viewport });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(process.env.BASE_URL || "http://localhost:3001", {
    waitUntil: "networkidle",
  });
  await page.waitForFunction(
    () => document.documentElement.dataset.ready === "true",
  );
  await page.waitForTimeout(1500);
  const journey = await page
    .locator(".cargo-journey")
    .evaluate((e) => e.getBoundingClientRect().top + scrollY);
  const headings = [];
  for (const ratio of [0.03, 0.34, 0.38, 0.43, 0.7, 0.995]) {
    if (viewport.width <= 1024) break;
    await page.evaluate(
      (y) => scrollTo(0, y),
      journey + viewport.height * 1.6 * ratio,
    );
    await page.waitForTimeout(1400);
    const heading = +(await page
      .locator(".journey-truck")
      .getAttribute("data-heading"));
    headings.push(heading);
    assert.ok(Number.isFinite(heading));
    await page.screenshot({
      path: `.reference/refinements/journey-${viewport.width}-${ratio}.png`,
    });
  }
  if (viewport.width > 1024) {
    assert.ok(
      Math.abs(headings[0]) < 0.3,
      "Cab faces down-right on the departure leg",
    );
    assert.ok(
      Math.abs(headings.at(-1) + Math.PI / 2) < 0.02,
      "Cab faces up-right on the delivery leg",
    );
    const start = await page
      .locator(".restored-service-stack")
      .evaluate(
        (e) =>
          e.getBoundingClientRect().top +
          scrollY +
          e.getBoundingClientRect().height / 2 -
          innerHeight / 2,
      );
    for (let index = 0; index < 6; index++) {
      await page.evaluate(
        (y) => scrollTo(0, y),
        start + viewport.height * 3.5 * (index / 5),
      );
      await page.waitForTimeout(2000);
      const card = page.locator(`.services__item-${index + 1}`);
      const rect = await card.boundingBox();
      assert.ok(
        rect.y >= -5 && rect.y + rect.height <= viewport.height + 5,
        `Card ${index + 1} fits viewport`,
      );
      assert.equal(await card.getAttribute("aria-hidden"), "false");
      await page.screenshot({
        path: `.reference/refinements/stack-${viewport.width}-${index + 1}.png`,
      });
    }
    await page.locator(".services__item-6 button").click();
    assert.equal(await page.locator("dialog").isVisible(), true);
    await page.keyboard.press("Escape");
  } else {
    assert.equal(
      await page.locator(".restored-service-stack").isVisible(),
      false,
    );
    await page.evaluate((y) => scrollTo(0, y), journey);
    await page.waitForTimeout(1600);
    await page.screenshot({
      path: ".reference/refinements/journey-mobile.png",
    });
    await page.getByRole("tab", { name: /Supply/ }).click();
    await page.waitForFunction(() => document.querySelector(".cargo-journey")?.getAttribute("data-stage") === "2");
    assert.equal(
      await page.locator(".cargo-journey").getAttribute("data-stage"),
      "2",
    );
    assert.equal(
      await page.locator(".mobile-service-explorer").isVisible(),
      true,
    );
  }
  assert.equal(
    await page
      .locator(".journey-status,.scene-containers,.journey-tags")
      .count(),
    0,
  );
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
    false,
  );
  console.log(
    `PASS ${viewport.width}: enlarged clean journey, correct truck heading, ${viewport.width > 1024 ? "six stacked cards and contact action" : "mobile controls and service fallback"}, no overflow.`,
  );
  await page.close();
}
await browser.close();
assert.deepEqual(errors, []);
