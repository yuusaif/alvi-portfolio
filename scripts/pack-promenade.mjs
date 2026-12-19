// Rebuild the delivery assets from the original WebP artwork with Node and sharp.
import { readFile, mkdir } from "node:fs/promises";
import sharp from "sharp";

const { groups, width, height, frames } = JSON.parse(await readFile("features/afterglow/scene/sprites.json", "utf8"));
const art = "assets/promenade";
const output = "public/afterglow/scene";
await mkdir(output, { recursive: true });
for (const name of ["dhaka", "saif", "robot"]) {
  const image = sharp(`${art}/${name}.webp`);
  if (name !== "dhaka") image.resize({ height: 420 });
  await image.webp({ quality: name === "dhaka" ? 80 : 88, effort: 6 }).toFile(`${output}/${name}.webp`);
}

// Each source cell is 176×200. Drop 34 transparent columns from each side
// before scaling, retaining the center and a gutter between adjacent frames.
const rows = [];
for (let sheet = 0; sheet < 4; sheet++) {
  const { data, info } = await sharp(`${art}/walkers-${sheet}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let row = 0; row < info.height / 200; row++) {
    const pixels = Buffer.alloc(frames * 108 * 200 * 4);
    for (let y = 0; y < 200; y++) {
      for (let frame = 0; frame < frames; frame++) {
        const source = ((row * 200 + y) * info.width + frame * 176 + 34) * 4;
        data.copy(pixels, (y * frames + frame) * 108 * 4, source, source + 108 * 4);
      }
    }
    rows.push(await sharp(pixels, { raw: { width: frames * 108, height: 200, channels: 4 } })
      .resize(frames * width, height).raw().toBuffer());
  }
}

async function pack(name, data, columns, count) {
  await sharp(Buffer.concat(data), { raw: { width: columns * width, height: count * height, channels: 4 } })
    .webp({ quality: 78, alphaQuality: 70, effort: 6 }).toFile(`${output}/${name}.webp`);
}
for (const [index, group] of groups.entries()) {
  await pack(`walkers-${index}`, group.map(row => rows[row]), frames, group.length);
}
// A single pose per actor is sufficient when the visitor prefers reduced motion.
const poses = rows.map((row, index) => {
  const frame = (index * 7 + 2) % frames;
  return Buffer.concat(Array.from({ length: height }, (_, y) => {
    const start = (y * frames + frame) * width * 4;
    return row.subarray(start, start + width * 4);
  }));
});
await pack("poses", poses, 1, rows.length);
