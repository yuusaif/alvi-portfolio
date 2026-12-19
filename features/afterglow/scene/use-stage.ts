"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import type { Size } from "./canvas";

export function useStageSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      setSize(previous => previous.width === width && previous.height === height ? previous : { width, height });
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribe(notify: () => void) {
  const preference = matchMedia(motionQuery);
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => matchMedia(motionQuery).matches, () => true);
}
