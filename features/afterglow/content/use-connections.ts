"use client";

import { useEffect, useState } from "react";
import { initialConnections, parseConnections, type Connection } from "./connections";

const storageKey = "between-signals.connections.v1";

export function useConnections() {
  const [connections, setConnections] = useState(initialConnections);
  const [storageAvailable, setStorageAvailable] = useState(true);

  useEffect(() => {
    // Read after hydration. An empty saved array is a valid connection set.
    function read() {
      try {
        const raw = localStorage.getItem(storageKey);
        const saved = raw === null ? null : parseConnections(raw);
        setConnections(saved ?? initialConnections);
      } catch {
        setStorageAvailable(false);
      }
    }

    const frame = requestAnimationFrame(read);
    const sync = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) read();
    };
    window.addEventListener("storage", sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function update(next: Connection[]) {
    setConnections(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  }

  return { connections, storageAvailable, update };
}
