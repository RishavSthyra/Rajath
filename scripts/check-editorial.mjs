import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";
const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
await mkdir(".reference/editorial", { recursive: true });
const errors = [];
for (const [name, viewport, motion] of [
  ["desktop", { width: 1440, height: 900 }, "no-preference"],
  ["mobile", { width: 390, height: 844 }, "no-preference"],
  ["reduced", { width: 1440, height: 900 }, "reduce"],
  ["small", { width: 360, height: 800 }, "reduce"],
  ["tablet", { width: 820, height: 1180 }, "reduce"],
]) {
  if (process.argv[2] && !process.argv[2].split(",").includes(name)) continue;
  const page = await browser.newPage({
    viewport,
    reducedMotion: motion,
    isMobile: viewport.width <= 1024,
    hasTouch: viewport.width <= 1024,
  });
  page.on("pageerror", (error) => errors.push(`${name}: ${error.message}`));
  await page.goto(process.env.BASE_URL || "http://localhost:3001", {
    waitUntil: "networkidle",
  });
  await page.waitForFunction(
    () => document.documentElement.dataset.ready === "true",
  );
  await page.waitForTimeout(1700);
  const frames = [];
  async function goTo(selector, offset = 0) {
    await page.evaluate(
      ({ selector, offset }) => {
        const el = document.querySelector(selector);
        window.scrollBy(0, el.getBoundingClientRect().top - offset);
      },
      { selector, offset },
    );
    await page.waitForTimeout(1600);
  }
  for (const [index, selector] of [
    "#hero",
    "#about",
    "#advantages",
    "#services",
    "#grades",
    "#faq",
    "#contact",
    ".footer",
  ].entries()) {
    await page.evaluate((selector) => {
      const el = document.querySelector(selector);
      window.scrollBy(0, el.getBoundingClientRect().top);
    }, selector);
    await page.waitForTimeout(1600);
    await page.screenshot({
      path: `.reference/editorial/${name}-${index}.png`,
    });
    const buffer = await page.screenshot();
    const height = Math.round((viewport.height * 480) / viewport.width);
    frames.push({
      input: await sharp(buffer).resize(480, height).toBuffer(),
      left: (index % 2) * 480,
      top: Math.floor(index / 2) * height,
    });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
      `${name} overflow in ${selector}`,
    );
  }
  const height = Math.round((viewport.height * 480) / viewport.width);
  await sharp({
    create: {
      width: 960,
      height: height * 4,
      channels: 3,
      background: "white",
    },
  })
    .composite(frames)
    .png()
    .toFile(`.reference/editorial/${name}-sheet.png`);
  assert.equal(await page.locator(".service-row").count(), 6);
  // Chapter buttons drive the pinned sequence, or select directly with reduced motion.
  if (name !== "desktop") {
    await goTo(".journey-tabs", 150);
    await page.getByRole("tab", { name: /Supply/ }).click();
    await page.waitForFunction(() => document.querySelector(".cargo-journey")?.getAttribute("data-stage") === "2");
    assert.equal(
      await page.locator("#journey-panel h3").textContent(),
      "For your factory in India.",
    );
    await page.getByRole("tab", { name: /Supply/ }).focus();
    await page.keyboard.press("Home");
    await page.waitForFunction(() => document.querySelector(".cargo-journey")?.getAttribute("data-stage") === "0");
    assert.equal(
      await page.locator("#journey-panel h3").textContent(),
      "Your production requirement.",
    );
  }
  for (let index = 0; name !== "desktop" && index < 6; index++) {
    await goTo(`#service-trigger-${index}`, 250);
    await page.locator(`#service-trigger-${index}`).click();
    assert.equal(
      await page
        .locator(`#service-trigger-${index}`)
        .getAttribute("aria-expanded"),
      "true",
    );
    assert.equal(
      await page.locator('.service-row [role="region"]:visible').count(),
      1,
    );
    assert.equal(
      await page.locator(".service-visual-number").textContent(),
      `0${index + 1}/06`,
    );
  }
  await goTo("#faq", 100);
  await page.locator("#faq-trigger-3").click();
  assert.equal(
    await page.locator("#faq-trigger-3").getAttribute("aria-expanded"),
    "true",
  );
  console.log(
    `PASS ${name}: layouts, no overflow, six service panels, chapter navigation, FAQ interaction. ${await page.evaluate(() => document.documentElement.scrollHeight)}px document.`,
  );
  await page.close();
}
await browser.close();
assert.deepEqual(errors, []);
