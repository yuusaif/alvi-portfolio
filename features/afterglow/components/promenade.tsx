"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { art } from "../content/portfolio";
import { loadImage, pixelRatio, resizeCanvas, type Size } from "../scene/canvas";
import { createShadow, paintSky, paintStreet, type StreetArt } from "../scene/paint-street";
import { streetLayout } from "../scene/street-layout";
import { useFrame } from "../scene/use-frame";
import styles from "./scene.module.css";

export function Promenade({ size, paused }: { size: Size; paused: boolean }) {
  const skyline = useRef<HTMLCanvasElement>(null);
  const street = useRef<HTMLCanvasElement>(null);
  const shadow = useRef<HTMLCanvasElement | null>(null);
  const elapsed = useRef(0);
  const [images, setImages] = useState<StreetArt | null>(null);
  const layout = useMemo(() => size.width && size.height ? streetLayout(size) : null, [size]);

  useEffect(() => {
    let mounted = true;
    shadow.current = createShadow();
    const load = (name: string) => loadImage(art(name)).catch(() => null);
    void load("dhaka").then(async (sky) => {
      if (!mounted || !sky) return;
      setImages({ sky, atlases: [], robot: null, saif: null });
      const [robot, saif, ...atlases] = await Promise.all(
        ["robot", "saif", "walkers-0", "walkers-1", "walkers-2", "walkers-3"].map(load),
      );
      if (mounted) setImages({ sky, atlases, robot, saif });
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!layout || !images || !skyline.current || !street.current || !shadow.current) return;
    const ratio = pixelRatio(size);
    const sky = resizeCanvas(skyline.current, size, ratio);
    if (sky) paintSky(sky, layout, images.sky);
    const strip = size.height * .3;
    const pavement = resizeCanvas(street.current, { width: size.width, height: strip }, ratio);
    if (pavement) {
      pavement.translate(0, strip - size.height);
      paintStreet(pavement, layout, images, shadow.current, elapsed.current);
    }
  }, [images, layout, size]);

  useFrame(!paused && !!layout && !!images, (delta) => {
    const ctx = street.current?.getContext("2d");
    if (!ctx || !layout || !images || !shadow.current) return;
    elapsed.current += delta;
    paintStreet(ctx, layout, images, shadow.current, elapsed.current);
  });

  return (
    <>
      <canvas ref={skyline} className={styles.sky} aria-hidden="true" />
      <canvas ref={street} className={styles.street} role="img" aria-label="Pedestrians and cats pass a young man and a robot on a Dhaka promenade at sunset." />
      <div className={styles.grain} aria-hidden="true" />
    </>
  );
}
