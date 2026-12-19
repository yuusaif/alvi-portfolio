import type { StreetLayout } from "./street-layout";
import sprites from "./sprites.json";

export type StreetArt = Partial<Record<"walkers-0" | "walkers-1" | "poses" | "robot" | "saif", HTMLImageElement>>;

const reflections = Array.from({ length: 74 }, (_, i) => ({
  x: 1054 / 1536 + Math.sin(i * 2.71) * .032 + Math.cos(i * 7.34) * .015,
  y: (i * 13 % 47 + 6) / 222,
  width: i % 7 + 2,
}));

export function paintSky(ctx: CanvasRenderingContext2D, layout: StreetLayout, image: HTMLImageElement, grain?: HTMLImageElement) {
  const { width, height, unit, curb } = layout;
  const railingTop = Math.round(curb - 51 * unit);
  const paving = Math.floor(curb);
  const horizonHeight = Math.min(railingTop * .3, Math.max(width * .145, 135 * unit));
  const horizonTop = Math.round(railingTop - horizonHeight);
  const visibleSky = Math.min(708, Math.max(436, horizonTop * 1536 / width * 1.28));
  const sunMiddle = horizonTop + horizonHeight * 107 / 222;
  const sunRadius = 23 * width / 1536;
  const sunTop = Math.round(sunMiddle - sunRadius);
  const sunBottom = Math.round(sunMiddle + sunRadius);
  ctx.imageSmoothingQuality = "high";

  // The source horizon is sliced around the sun to preserve its shape on tall screens.
  ctx.drawImage(image, 0, 708 - visibleSky, 1536, visibleSky, 0, 0, width, horizonTop);
  if (sunTop > horizonTop && sunBottom < railingTop) {
    ctx.drawImage(image, 0, 708, 1536, 84, 0, horizonTop, width, sunTop - horizonTop);
    ctx.drawImage(image, 0, 792, 1536, 46, 0, sunTop, width, sunBottom - sunTop);
    ctx.drawImage(image, 0, 838, 1536, 92, 0, sunBottom, width, railingTop - sunBottom);
  } else {
    ctx.drawImage(image, 0, 708, 1536, 222, 0, horizonTop, width, railingTop - horizonTop);
  }
  ctx.drawImage(image, 0, 930, 1536, 49, 0, railingTop, width, paving - railingTop);
  ctx.drawImage(image, 0, 979, 1536, 45, 0, paving, width, height - paving);

  // Blend the texture once per skyline resize, outside the animation loop.
  const texture = grain && ctx.createPattern(grain, "repeat");
  if (texture) {
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = .56;
    ctx.fillStyle = texture;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}

export function createShadow() {
  const image = document.createElement("canvas");
  image.width = image.height = 64;
  const ctx = image.getContext("2d");
  if (!ctx) return image;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(15, 9, 39, .65)");
  gradient.addColorStop(.54, "rgba(15, 9, 39, .32)");
  gradient.addColorStop(1, "rgba(15, 9, 39, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return image;
}

export function paintStreet(ctx: CanvasRenderingContext2D, layout: StreetLayout, art: StreetArt, shadow: HTMLCanvasElement, seconds: number) {
  const { width, height, unit, curb, leads, leadFeet, actors } = layout;
  ctx.clearRect(0, height * .7, width, height * .3);
  ctx.imageSmoothingQuality = "low";
  const surface = curb - 51 * unit;
  const reflectionHeight = Math.min(surface * .30, Math.max(width * .155, 140 * unit));
  const phase = seconds * Math.PI / 8;
  ctx.fillStyle = "#fffbc9";
  for (let index = 0; index < reflections.length; index++) {
    const intensity = .5 + .5 * Math.sin((index % 6 + 4) * phase + index * 34.059);
    if (intensity < .32) continue;
    ctx.globalAlpha = .56 * intensity ** 5;
    const glint = reflections[index];
    ctx.fillRect(width * glint.x + unit * 2 * Math.sin(phase + index), surface - glint.y * reflectionHeight, unit * glint.width, unit * 1.1);
  }
  ctx.globalAlpha = 1;

  function paintShadow(x: number, y: number, radius: number) {
    ctx.drawImage(shadow, x - radius, y - radius * .13, radius * 2, radius * .26);
  }

  function paintActor(actor: (typeof actors)[number]) {
    const { row, start, distance, margin, cadence, scale, lapFrames, cat, y } = actor;
    const sheet = actor.sheet === 0 ? art["walkers-0"] : art["walkers-1"];
    const atlas = sheet ?? art.poses;
    if (!atlas) return;
    const elapsed = seconds * cadence;
    const x = (width * start + margin + elapsed * distance / lapFrames) % distance - margin;
    if (x > width + margin) return;
    const frame = sheet ? (Math.floor(elapsed) + row * 7 + 2) % sprites.frames : 0;
    paintShadow(x, y, (cat ? 38 : 57) * scale);
    ctx.drawImage(atlas, sprites.width * frame, sprites.height * (sheet ? actor.slot : row), sprites.width, sprites.height,
      x - 54 * scale, y - (cat ? 189 : 193) * scale, 108 * scale, 200 * scale);
  }

  for (const actor of actors) if (actor.y < leadFeet) paintActor(actor);
  if (art.robot) {
    const scale = 145 * unit / 744;
    paintShadow(leads[0], leadFeet, 27 * unit);
    ctx.drawImage(art.robot, leads[0] - 130 * scale, leadFeet - 874 * scale, 260 * scale, 884 * scale);
  }
  if (art.saif) {
    const scale = 162 * unit / 877;
    paintShadow(leads[1], leadFeet, 33 * unit);
    ctx.drawImage(art.saif, leads[1] - 150 * scale, leadFeet - 877 * scale, 300 * scale, 884 * scale);
  }
  for (const actor of actors) if (actor.y >= leadFeet) paintActor(actor);
}
