import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
const errors = [];
for (const width of [1440, 390]) {
  const page = await browser.newPage({
    viewport: { width, height: width === 1440 ? 900 : 844 },
    reducedMotion: "reduce",
  });
  page.on("pageerror", (e) => errors.push(e.message));
  const writes = [];
  page.on("request", (r) => {
    if (r.method() === "POST") writes.push(r.url());
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Page.enable");
  let emailUrl = "";
  cdp.on("Page.frameRequestedNavigation", (e) => {
    if (e.url.startsWith("mailto:")) emailUrl = e.url;
  });
  await page.goto(process.env.BASE_URL || "http://localhost:3001", {
    // Streaming video may keep range requests open; UI readiness is explicit below.
    waitUntil: "domcontentloaded",
  });
  await page.waitForFunction(
    () => document.documentElement.dataset.ready === "true",
  );
  assert.match(await page.title(), /Rajath Consumables/);
  assert.equal(
    await page.locator("h1").textContent(),
    "PVC resins for the products you make.",
  );
  assert.equal(
    await page
      .locator(".section-kicker, .section-index, .partner-logo")
      .count(),
    0,
  );
  assert.match(await page.locator("#about").innerText(), /2017/);
  assert.doesNotMatch(
    await page.locator("body").innerText(),
    /M\.V\.P\.|MVP|20\+|20 years|One logistics partner|Pavlo|Bohdan/,
  );
  assert.equal(await page.locator(".grade-grid a").count(), 10);
  assert.match(
    await page.locator(".grade-draft-note").innerText(),
    /placeholders/,
  );
  assert.equal(
    await page.locator("link[rel=icon]").getAttribute("href"),
    "/assets/brand/favicon.png",
  );
  assert.equal(
    await page
      .locator(".header__logo-img")
      .evaluate((img) => img.complete && img.naturalWidth > 0),
    true,
  );
  await page.screenshot({
    path: `.reference/editorial/rajath-hero-${width}.png`,
  });
  for (const id of ["about", "grades", "faq", "contact"]) {
    await page
      .locator(`#${id}`)
      .evaluate((el) =>
        window.scrollBy(0, el.getBoundingClientRect().top - 30),
      );
    await page.waitForTimeout(400);
    await page.screenshot({
      path: `.reference/editorial/rajath-${id}-${width}.png`,
    });
  }
  await page.locator("#faq-trigger-3").click();
  assert.equal(
    await page.locator("#faq-trigger-3").getAttribute("aria-expanded"),
    "true",
  );
  assert.match(
    await page.locator("#faq-answer-3").innerText(),
    /Technical Data Sheet/,
  );
  const form = page.locator("#contact form");
  assert.equal(await form.locator("input").count(), 5);
  await form
    .getByRole("button", { name: "Prepare email enquiry", exact: true })
    .click();
  assert.equal(await form.locator("input:invalid").count(), 5);
  await form.getByLabel("Full name:").fill("Test Buyer");
  await form.getByLabel("Phone number:").fill("9663452422");
  await form.getByLabel("Email address:").fill("buyer@example.com");
  await form
    .getByLabel("Product name / grade:")
    .fill("PVC resin — requested grade");
  await form.getByLabel("Monthly quantity (metric tonnes):").fill("-1");
  assert.equal(await form.locator("input:invalid").count(), 1);
  await form.getByLabel("Monthly quantity (metric tonnes):").fill("20.5");
  await form
    .getByRole("button", { name: "Prepare email enquiry", exact: true })
    .click();
  await page.getByRole("heading", { name: "Your enquiry is ready." }).waitFor();
  await page.waitForTimeout(300);
  assert.ok(
    emailUrl.startsWith("mailto:info@rajathconsumables.com?"),
    "Enquiry targets the correct recipient",
  );
  assert.match(decodeURIComponent(emailUrl), /20\.5 metric tonnes/);
  assert.match(decodeURIComponent(emailUrl), /buyer@example.com/);
  assert.match(
    await page.locator("dialog").innerText(),
    /Nothing has been sent/,
  );
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("dialog").isVisible(), false);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  if (width < 1025) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.waitForTimeout(1700);
    await page
      .locator("#mobile-menu")
      .getByRole("button", { name: "Contact Us", exact: true })
      .click();
  } else
    await page
      .locator(".desktop-contact")
      .getByRole("button", { name: "Contact Us", exact: true })
      .click();
  assert.equal(await page.locator("dialog input").count(), 5);
  await page.screenshot({
    path: `.reference/editorial/rajath-modal-${width}.png`,
  });
  await page.keyboard.press("Escape");
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
    false,
  );
  assert.deepEqual(writes, [], "No hidden external submissions");
  console.log(
    `PASS ${width}px: branding, no old labels, FAQ, 10 draft grades, five-field validation, email recipient/payload, modal, no overflow.`,
  );
  await page.close();
}
await browser.close();
assert.deepEqual(errors, []);
