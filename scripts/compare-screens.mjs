import sharp from "sharp";
import { readdir } from "node:fs/promises";
const folder = ".reference/verification";
for (const file of (await readdir(folder)).filter(
  (file) => file.startsWith("local-") && file.endsWith(".png"),
)) {
  const local = await sharp(`${folder}/${file}`)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const reference = await sharp(
    `${folder}/${file.replace("local-", "reference-")}`,
  )
    .ensureAlpha()
    .raw()
    .toBuffer();
  if (reference.length !== local.data.length) continue;
  let changed = 0;
  const diff = Buffer.from(reference);
  for (let index = 0; index < reference.length; index += 4) {
    if (
      Math.max(
        ...[0, 1, 2].map((channel) =>
          Math.abs(reference[index + channel] - local.data[index + channel]),
        ),
      ) > 16
    ) {
      changed++;
      diff[index] = 255;
      diff[index + 1] = 0;
      diff[index + 2] = 100;
    } else {
      for (let c = 0; c < 3; c++)
        diff[index + c] = 220 + reference[index + c] * 0.13;
    }
  }
  await sharp(diff, {
    raw: { width: local.info.width, height: local.info.height, channels: 4 },
  })
    .png()
    .toFile(`${folder}/${file.replace("local-", "diff-")}`);
  console.log(
    `${file}: ${((1 - changed / (reference.length / 4)) * 100).toFixed(2)}% pixels within 16/255 RGB tolerance`,
  );
}
