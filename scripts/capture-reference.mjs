import { chromium } from "playwright";

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});

for (const config of [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
]) {
  const page = await browser.newPage({
    viewport: { width: config.width, height: config.height },
    deviceScaleFactor: 1,
  });

  await page.goto("https://mvplogistics.eu/en/main-en/", {
    waitUntil: "domcontentloaded",
    timeout: 60_000,
  });

  await page.waitForTimeout(6_000);

  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    window.scrollTo(0, 0);
  });

  await page.waitForTimeout(2_500);
  await page.screenshot({
    path: `.reference/original-${config.name}.png`,
    fullPage: true,
  });

  const report = await page.evaluate(() => {
    const css = (selector) => {
      const element = document.querySelector(selector);
      if (!element) return null;
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return {
        selector,
        text: element.textContent?.trim().replace(/\s+/g, " ").slice(0, 180),
        rect: [rect.x, rect.y, rect.width, rect.height],
        display: style.display,
        color: style.color,
        background: style.backgroundColor,
        fontFamily: style.fontFamily,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        lineHeight: style.lineHeight,
        letterSpacing: style.letterSpacing,
        padding: style.padding,
        margin: style.margin,
      };
    };

    return {
      title: document.title,
      size: [
        document.documentElement.scrollWidth,
        document.documentElement.scrollHeight,
      ],
      fonts: document.fonts
        ? Array.from(
            new Set(
              Array.from(document.fonts).map(
                (font) => `${font.family}|${font.weight}|${font.style}`,
              ),
            ),
          )
        : [],
      samples: [
        "body",
        "header",
        "h1",
        "h2",
        "main section",
        "footer",
        "form",
      ].map(css),
      resources: performance
        .getEntriesByType("resource")
        .map((entry) => entry.name)
        .filter((name) =>
          /\.(woff2?|ttf|otf|png|jpe?g|webp|svg)(\?|$)/i.test(name),
        ),
    };
  });

  console.log(JSON.stringify({ [config.name]: report }, null, 2));
  await page.close();
}

await browser.close();
