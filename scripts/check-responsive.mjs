import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
await mkdir(".reference/responsive", { recursive: true });
const sizes = [
  [320, 568],
  [360, 640],
  [390, 844],
  [600, 960],
  [768, 1024],
  [820, 1180],
  [1024, 768],
  [1025, 768],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
  [844, 390],
  [1280, 600],
];
const findings = [];
const strict = process.argv.includes("--strict");
async function inspect([width, height]) {
  const page = await browser.newPage({
    viewport: { width, height },
    reducedMotion: "reduce",
  });
  const tag = `${width}x${height}`;
  page.on("pageerror", (e) => findings.push(`${tag}: ${e.message}`));
  await page.goto(process.env.BASE_URL || "http://localhost:3001", {
    waitUntil: "networkidle",
  });
  await page.waitForFunction(
    () => document.documentElement.dataset.ready === "true",
  );
  // Inspect descendants as well as document width: overflow:hidden can conceal a broken layout.
  const clipped = await page.evaluate(() => {
    const selectors = [
      "h1",
      "h2",
      ".about-story p",
      ".grade-grid a",
      ".faq-list button",
      ".contact__text",
      "#contact input",
      ".footer__menu-col",
      ".footer__link",
      ".journey-tabs",
      ".route-actions",
    ];
    return [...document.querySelectorAll(selectors.join(","))]
      .filter((e) => e.getClientRects().length && !e.closest("[inert]"))
      .flatMap((e) => {
        const r = e.getBoundingClientRect();
        const textOverflow =
          e.scrollWidth > e.clientWidth + 3 && !e.querySelector(".reveal-line");
        return r.left < -2 || r.right > innerWidth + 2 || textOverflow
          ? [
              {
                element: e.className || e.tagName,
                left: r.left,
                right: r.right,
                scroll: e.scrollWidth,
                client: e.clientWidth,
              },
            ]
          : [];
      });
  });
  if (clipped.length)
    findings.push(`${tag}: clipped ${JSON.stringify(clipped)}`);
  await page.screenshot({ path: `.reference/responsive/${tag}-hero.png` });
  if (width <= 1024) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.waitForTimeout(50);
    const menu = await page.locator("#mobile-menu").evaluate((e) => {
      const r = e.getBoundingClientRect();
      return {
        scroll: e.scrollHeight,
        client: e.clientHeight,
        items: [...e.querySelectorAll("a,button")].map((x) => {
          const b = x.getBoundingClientRect();
          return {
            bottom: b.bottom,
            top: b.top,
            height: b.height,
            color: getComputedStyle(x).color,
          };
        }),
        bottom: r.bottom,
      };
    });
    if (menu.items.some((x) => x.top < 0 || x.bottom > height + 1))
      findings.push(
        `${tag}: menu items outside viewport ${JSON.stringify(menu)}`,
      );
    await page.screenshot({ path: `.reference/responsive/${tag}-menu.png` });
    await page
      .locator("#mobile-menu")
      .getByRole("button", { name: "Contact Us", exact: true })
      .click();
  } else
    await page
      .locator(".desktop-contact")
      .getByRole("button", { name: "Contact Us", exact: true })
      .click();
  const modal = await page.locator("dialog .modal").boundingBox();
  const close = await page
    .getByRole("button", { name: "Close contact dialog" })
    .boundingBox();
  if (
    modal.x < 0 ||
    modal.x + modal.width > width + 1 ||
    modal.y < 0 ||
    close.y < 0 ||
    close.x < 0
  )
    findings.push(`${tag}: clipped modal ${JSON.stringify({ modal, close })}`);
  await page.locator("dialog input[name=quantity]").fill("25");
  assert.equal(
    await page
      .locator("dialog .input.focus .input__caption")
      .evaluate((el) => getComputedStyle(el).fontSize),
    "12px",
    "Focused labels retain their size",
  );
  await page.locator("dialog button[type=submit]").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `.reference/responsive/${tag}-modal.png` });
  await page.keyboard.press("Escape");
  await page.locator("#faq-trigger-3").click();
  assert.equal(await page.locator("#faq-answer-3").isVisible(), true);
  await page
    .locator("#contact")
    .evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 20));
  await page.screenshot({ path: `.reference/responsive/${tag}-contact.png` });
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
    false,
  );
  console.log(`Checked ${tag}`);
  await page.close();
}
try {
  for (let i = 0; i < sizes.length; i += 3)
    await Promise.all(sizes.slice(i, i + 3).map(inspect));
  console.log(JSON.stringify(findings, null, 2));
  if (strict) assert.deepEqual(findings, []);
} finally {
  await browser.close();
}
