"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { loadImage, pixelRatio, resizeCanvas, type Size } from "../scene/canvas";
import { createShadow, paintSky, paintStreet } from "../scene/paint-street";
import { streetLayout } from "../scene/street-layout";
import { useFrame } from "../scene/use-frame";
import styles from "./scene.module.css";

const source = (name: string) => `/afterglow/${name === "grain" ? "art" : "scene"}/${name}.webp`;

// Decode independently so one slow or missing layer never delays the others.
// Keep decoded images across pause/resume and viewport changes.
function useSceneImage(name: string, needed = true) {
  const [image, setImage] = useState<HTMLImageElement>();
  useEffect(() => {
    if (image || !needed) return;
    let mounted = true;
    void loadImage(source(name)).then(result => {
      if (mounted) setImage(result);
    }).catch(() => {}); // Fall back to the CSS sky and available actors.
    return () => { mounted = false; };
  }, [name, needed, image]);
  return image;
}

export const Promenade = memo(function Promenade({ size, paused }: { size: Size; paused: boolean }) {
  const skyline = useRef<HTMLCanvasElement>(null);
  const street = useRef<HTMLCanvasElement>(null);
  const shadow = useRef<HTMLCanvasElement | null>(null);
  const elapsed = useRef(0);
  const layout = useMemo(() => size.width && size.height ? streetLayout(size) : null, [size]);
  const needsExtra = layout?.actors.some(actor => actor.sheet === 1);
  const sky = useSceneImage("dhaka");
  const grain = useSceneImage("grain");
  const robot = useSceneImage("robot");
  const saif = useSceneImage("saif");
  const walkers = useSceneImage("walkers-0", !!layout && !paused);
  const extra = useSceneImage("walkers-1", !!needsExtra && !paused);
  const poses = useSceneImage("poses", !!layout && paused && (!walkers || (!!needsExtra && !extra)));
  const images = useMemo(() => ({ robot, saif, poses, "walkers-0": walkers, "walkers-1": extra }),
    [robot, saif, poses, walkers, extra]);

  useEffect(() => {
    shadow.current = createShadow();
  }, []);

  useEffect(() => {
    if (!layout || !sky || !skyline.current) return;
    const ctx = resizeCanvas(skyline.current, size, pixelRatio(size));
    if (ctx) paintSky(ctx, layout, sky, grain);
  }, [sky, grain, layout, size]);

  useEffect(() => {
    if (!layout || !street.current || !shadow.current) return;
    const strip = size.height * .3;
    // Avoid upscaling the moving layer far beyond the resolution of its sprites.
    const ratio = Math.min(pixelRatio(size), Math.max(1, 1.25 / layout.unit));
    const ctx = resizeCanvas(street.current, { width: size.width, height: strip }, ratio);
    if (ctx) {
      ctx.translate(0, strip - size.height);
      paintStreet(ctx, layout, images, shadow.current, elapsed.current);
    }
  }, [images, layout, size]);

  useFrame(!paused && !!layout && !!(walkers || extra), (delta) => {
    const ctx = street.current?.getContext("2d");
    if (!ctx || !layout || !shadow.current) return;
    elapsed.current += delta;
    paintStreet(ctx, layout, images, shadow.current, elapsed.current);
  });

  return (
    <>
      <div className={styles.skyFallback} data-sky-fallback="" aria-hidden="true">
        <div className={styles.skyFallbackScene} />
        <div className={styles.skyFallbackPavement} />
      </div>
      <canvas ref={skyline} className={styles.sky} aria-hidden="true" />
      <canvas ref={street} className={styles.street} role="img" aria-label="Pedestrians and cats pass a young man and a robot on a Dhaka promenade at sunset." />
    </>
  );
});
