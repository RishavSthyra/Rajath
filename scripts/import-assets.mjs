import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

// Import the authorized homepage's original visual assets; no runtime hotlinks.
const base = "https://mvplogistics.eu/wp-content/themes/mvp/assets/";
const source = await readFile(".reference/original-main.css", "utf8");
const homepageCss = source.slice(0, source.indexOf(".hero-about {"));
const assets = new Set(
  [...homepageCss.matchAll(/url\(\.\.\/([^)]*)\)/g)].map((m) => m[1]),
);
for (const file of [
  "img/logo.svg",
  "img/logo_white.svg",
  "img/home/videos/hero.mp4",
  "img/home/videos/footer.mp4",
  "img/home/videos/hero-poster.png",
  ...["foxtrot", "presto", "euro-forwarding", "boxline", "zammler"].map(
    (name) => `img/home/clients/${name}.svg`,
  ),
  "img/team/modal-photo-1.png",
  "img/team/modal-photo-2.png",
])
  assets.add(file);

const queue = [...assets];
await Promise.all(
  Array.from({ length: 5 }, async () => {
    while (queue.length) {
      const asset = queue.shift();
      const destination = path.join("public/assets", asset);
      await mkdir(path.dirname(destination), { recursive: true });
      const response = await fetch(base + asset, {
        signal: AbortSignal.timeout(120000),
      });
      if (!response.ok) throw new Error(`${asset}: ${response.status}`);
      const data = Buffer.from(await response.arrayBuffer());
      await writeFile(destination, data);
      console.log(`${asset}: ${data.length} bytes`);
    }
  }),
);

// Mechanical extraction: preserve the original homepage measurements and breakpoints.
await writeFile(
  "src/app/reference.css",
  "/* Original homepage styles, localized for this authorized UI test. */\n" +
    homepageCss.replaceAll("url(../", "url(/assets/"),
);
console.log(`Imported ${assets.size} assets and homepage-only CSS.`);
