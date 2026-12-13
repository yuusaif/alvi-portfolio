"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import type { Size } from "./canvas";

export function useStageSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  useEffect(() => {
    if (!ref.current) return;
    function resize() {
      const bounds = ref.current?.getBoundingClientRect();
      if (bounds) setSize({ width: bounds.width, height: bounds.height });
    }
    const observer = new ResizeObserver(resize);
    observer.observe(ref.current);
    window.addEventListener("resize", resize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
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
