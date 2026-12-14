export type Size = { width: number; height: number };
export type Point = { x: number; y: number };

export function resizeCanvas(canvas: HTMLCanvasElement, size: Size, ratio: number) {
  const width = Math.round(size.width * ratio);
  const height = Math.round(size.height * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const context = canvas.getContext("2d");
  context?.setTransform(ratio, 0, 0, ratio, 0, 0);
  return context;
}

export function pixelRatio({ width, height }: Size) {
  return Math.min(window.devicePixelRatio || 1, 2, 4096 / width, 4096 / height);
}

export async function loadImage(source: string) {
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
}

export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));
