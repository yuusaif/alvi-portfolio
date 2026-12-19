"use client";

import { useEffect, useEffectEvent } from "react";

export function useFrame(enabled: boolean, callback: (delta: number, timestamp: number) => void) {
  const render = useEffectEvent(callback);

  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    let previous: number | null = null;

    const tick = (timestamp: number) => {
      const delta = previous === null ? 0 : Math.min((timestamp - previous) / 1000, .05);
      previous = timestamp;
      render(delta, timestamp);
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      previous = null;
      if (!document.hidden) frame = requestAnimationFrame(tick);
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [enabled]);
}
