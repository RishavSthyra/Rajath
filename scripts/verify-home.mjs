import { chromium } from "playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
await mkdir(".reference/verification", { recursive: true });
let reports = JSON.parse(
  await readFile(".reference/verification/report.json", "utf8").catch(
    () => "[]",
  ),
);
const mode = process.argv[2] || "both";
const configs = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
].filter((config) => !process.argv[3] || config.name === process.argv[3]);
for (const config of configs) {
  for (const site of mode === "local" ? ["local"] : ["reference", "local"]) {
    const page = await browser.newPage({
      viewport: config,
      deviceScaleFactor: 1,
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    if (site === "reference") {
      await page.route("https://mvplogistics.eu/en/main-en/", (route) =>
        route.fulfill({
          path: path.resolve(".reference/original.html"),
          contentType: "text/html; charset=utf-8",
        }),
      );
      // Identical files from the original, served from disk for reliable capture.
      await page.route("**/wp-content/themes/mvp/assets/**", async (route) => {
        const relative = new URL(route.request().url()).pathname.split(
          "/assets/",
        )[1];
        if (relative === "css/main.css" || relative === "js/main.js") {
          await route.fulfill({
            path: path.resolve(
              `.reference/original-main.${relative.endsWith(".css") ? "css" : "js"}`,
            ),
          });
          return;
        }
        if (relative.startsWith("img/") || relative.startsWith("fonts/")) {
          try {
            await route.fulfill({
              path: path.resolve("public/assets", relative),
            });
            return;
          } catch {}
        }
        await route.continue();
      });
      await page.route("**/traffic-assets/**", (route) => route.abort());
    }
    await page.goto(
      site === "reference"
        ? "https://mvplogistics.eu/en/main-en/"
        : "http://localhost:3001",
      { waitUntil: "domcontentloaded", timeout: 60000 },
    );
    await page.waitForTimeout(19000);
    await page.evaluate(() => {
      document.querySelectorAll("video").forEach((video) => {
        video.pause();
        if (innerWidth <= 1024) return;
        video.style.opacity = "0";
        const src = video.classList.contains("hero__video")
          ? "hero-poster.png"
          : "footer-mobile.png";
        const prefix =
          location.hostname === "localhost"
            ? "/assets/"
            : "https://mvplogistics.eu/wp-content/themes/mvp/assets/";
        video.parentElement.style.backgroundImage = `url(${prefix}img/home/videos/${src})`;
        video.parentElement.style.backgroundSize = "cover";
        video.parentElement.style.backgroundPosition = "center";
      });
      const slider = document.querySelector(".hero-slider").swiper;
      if (slider) {
        slider.autoplay.stop();
        slider.slideTo(0, 0);
      }
      const ticker = document.querySelector(".ticker");
      ticker.style.animation = "none";
    });
    await page.waitForTimeout(500);
    const geometry = await page.evaluate(() => {
      const selectors = [
        ".header__logo",
        ".header__menu",
        ".hero__head",
        ".hero__title",
        ".hero-slider",
        ".about",
        ".advantages",
        ".services",
        ".clients",
        ".contact",
        ".footer",
      ];
      return {
        titleHtml: document.querySelector("h1").innerHTML,
        titleChars: Array.from(document.querySelectorAll("h1 .char"))
          .slice(0, 30)
          .map((e) => ({
            text: e.textContent,
            x: e.getBoundingClientRect().x,
            y: e.getBoundingClientRect().y,
            w: e.getBoundingClientRect().width,
          })),
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
        elements: selectors.map((selector) => {
          const e = document.querySelector(selector);
          const r = e.getBoundingClientRect();
          return {
            selector,
            x: r.x,
            y: r.y,
            width: r.width,
            height: r.height,
            font: getComputedStyle(e).fontSize,
          };
        }),
      };
    });
    await page.screenshot({
      path: `.reference/verification/${site}-${config.name}-hero.png`,
    });
    const positions =
      config.name === "desktop"
        ? [2200, 5000, 10000, 14000, 16500]
        : [1000, 1750, 2350, 3400, 4450];
    for (const y of positions) {
      await page.evaluate((y) => window.scrollTo(0, y), y);
      await page.waitForTimeout(4000);
      await page.screenshot({
        path: `.reference/verification/${site}-${config.name}-${y}.png`,
      });
    }
    reports = reports.filter(
      (report) => report.site !== site || report.viewport.name !== config.name,
    );
    reports.push({ site, viewport: config, errors, geometry });
    console.log(
      JSON.stringify(
        {
          site,
          viewport: config,
          errors,
          width: geometry.width,
          height: geometry.height,
        },
        null,
        2,
      ),
    );
    await page.close();
  }
}
await writeFile(
  ".reference/verification/report.json",
  JSON.stringify(reports, null, 2),
);
await browser.close();
