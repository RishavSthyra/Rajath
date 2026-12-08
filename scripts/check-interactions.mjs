import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
const issues = [];
for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  const page = await browser.newPage({
    viewport,
    reducedMotion: "reduce",
    isMobile: viewport.width < 1025,
    hasTouch: viewport.width < 1025,
  });
  page.on("pageerror", (error) => issues.push(error.message));
  const externalWrites = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && !request.url().includes("localhost"))
      externalWrites.push(request.url());
  });
  await page.goto(
    `${process.env.BASE_URL || "http://localhost:3001"}/en/main-en/`,
    {
      waitUntil: "networkidle",
    },
  );
  await page.waitForFunction(
    () => document.documentElement.dataset.ready === "true",
  );
  assert.equal(
    await page.locator("h1").textContent(),
    "We deliver more than cargo — we deliver peace of mind.",
  );
  assert.equal(await page.locator(".service-row").count(), 6);
  assert.equal(await page.locator(".journey-tabs [role=tab]").count(), 3);
  assert.equal(
    await page
      .locator('.partner-set:not([aria-hidden="true"]) .partner-logo')
      .count(),
    5,
  );

  await page.getByRole("button", { name: "Choose language" }).click();
  assert.equal(
    await page.getByRole("link", { name: "Ukr", exact: true }).isVisible(),
    true,
  );
  await page.getByRole("button", { name: "Choose language" }).click();

  if (viewport.width < 1025) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.waitForTimeout(1600);
    assert.equal(
      await page.locator("#mobile-menu").getAttribute("inert"),
      null,
    );
    await page
      .locator("#mobile-menu")
      .getByRole("button", { name: "Contact Us", exact: true })
      .click();
  } else {
    await page
      .locator(".desktop-contact")
      .getByRole("button", { name: "Contact Us", exact: true })
      .click();
  }
  const dialog = page.locator("dialog");
  assert.equal(await dialog.isVisible(), true);
  await dialog
    .getByRole("button", { name: "Send a request", exact: true })
    .click();
  assert.equal(await dialog.locator("input:invalid").count(), 2);
  await dialog.getByLabel("Full name:").fill("UI Test");
  await dialog.getByLabel("Phone number:").fill("+48 123 456 789");
  await dialog.getByLabel("E-mail:").fill("ui-test@example.com");
  await dialog
    .getByRole("button", { name: "Send a request", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "Thank you for contacting us!" })
    .waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await dialog.isVisible(), false);
  assert.equal(externalWrites.length, 0);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > innerWidth,
  );
  assert.equal(overflow, false);
  console.log(
    `PASS ${viewport.width}px: content, language, menu/modal, form validation, success, Escape, local-only submission.`,
  );
  await page.close();
}
await browser.close();
assert.deepEqual(issues, [], "No browser runtime errors");
