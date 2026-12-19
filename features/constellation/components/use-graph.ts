"use client";

import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@/features/afterglow/scene/use-frame";
import type { CategoryId } from "../content/types";
import { buildGraph, graphHeight, graphWidth, step, type Graph, type Pin, type Positions } from "./graph";

// React owns the resting layout and interaction state. Only the simulation
// writes offsets and line endpoints, and only for nodes that actually move.
function bindGraph(element: HTMLElement, rest: Graph) {
  const nodes = rest.nodes.map(node => ({ ...node }));
  const graph = { nodes, edges: rest.edges, byId: new Map(nodes.map(node => [node.id, node])) };
  const targets = new Map(nodes.map(node => [node.id, {
    node,
    home: rest.byId.get(node.id)!,
    button: element.querySelector<HTMLElement>(`[data-node="${node.id}"]`),
    starts: [] as SVGLineElement[],
    ends: [] as SVGLineElement[],
    x: node.x,
    y: node.y,
  }]));
  for (const line of element.querySelectorAll<SVGLineElement>("line[data-edge]")) {
    targets.get(line.dataset.from!)!.starts.push(line);
    targets.get(line.dataset.to!)!.ends.push(line);
  }

  let bounds: DOMRectReadOnly | undefined;
  function paint(force = false) {
    if (!bounds) return;
    for (const target of targets.values()) {
      const { node, home, button } = target;
      if (!button) continue;
      if (!force && Math.abs(node.x - target.x) < .08 && Math.abs(node.y - target.y) < .08) continue;
      const x = (node.x - home.x) * bounds.width / graphWidth;
      const y = (node.y - home.y) * bounds.height / graphHeight;
      button.style.translate = x || y ? `${x}px ${y}px` : "";
      if (force || (node.x > 760) !== (target.x > 760)) button.dataset.side = node.x > 760 ? "left" : "right";
      target.x = node.x;
      target.y = node.y;
      for (const line of target.starts) {
        line.x1.baseVal.value = node.x;
        line.y1.baseVal.value = node.y;
      }
      for (const line of target.ends) {
        line.x2.baseVal.value = node.x;
        line.y2.baseVal.value = node.y;
      }
    }
  }
  const observer = new ResizeObserver(([entry]) => {
    bounds = entry.contentRect;
    paint(true);
  });
  observer.observe(element);
  function reset() {
    for (const target of targets.values()) Object.assign(target.node, target.home);
    paint(true);
  }
  return { graph, paint, reset, disconnect: () => observer.disconnect() };
}

export function useGraph({
  map, positions, compact, expanded, emphasis, paused, suspended,
}: {
  map: RefObject<HTMLDivElement | null>;
  positions: Positions;
  compact: boolean;
  expanded: CategoryId | null;
  emphasis: CategoryId | null;
  paused: boolean;
  suspended: boolean;
}) {
  const graph = useMemo(() => buildGraph(compact, expanded, expanded ? undefined : positions), [compact, expanded, positions]);
  const live = useRef<ReturnType<typeof bindGraph> | null>(null);
  const pin = useRef<Pin | null>(null);
  const accumulator = useRef(0);
  const remaining = useRef(0);

  useLayoutEffect(() => {
    if (!map.current) return;
    const binding = bindGraph(map.current, graph);
    live.current = binding;
    accumulator.current = remaining.current = 0;
    pin.current = null;
    return () => {
      binding.disconnect();
      live.current = null;
    };
  }, [map, graph]);

  useLayoutEffect(() => {
    if (paused) live.current?.reset();
  }, [paused]);

  // Run the springs at a fixed rate regardless of display refresh rate.
  // The compact overview has no drifting satellites and rests until dragged.
  const quiet = compact && !expanded;
  useFrame(!paused && !suspended, (delta, now) => {
    const binding = live.current;
    if (!binding || (quiet && !pin.current && remaining.current <= 0)) return;
    accumulator.current += delta * 60;
    const ticks = Math.floor(accumulator.current + .001);
    // Batch slow ambient drift. Keep a full-rate response while interacting.
    if (!ticks || (ticks < 2 && !emphasis && !pin.current && remaining.current <= 0)) return;
    accumulator.current -= ticks;
    for (let tick = 0; tick < ticks; tick++) {
      step(binding.graph, compact, emphasis, now / 1000, pin.current, graph.byId);
    }
    if (!pin.current && remaining.current > 0) {
      remaining.current = Math.max(0, remaining.current - ticks);
      if (quiet && !remaining.current) return binding.reset();
    }
    binding.paint();
  });

  function move(id: string, point: { x: number; y: number }) {
    const node = { x: Math.max(42, Math.min(point.x, 958)), y: Math.max(36, Math.min(point.y, 614)) };
    const binding = live.current;
    const target = binding?.graph.byId.get(id);
    if (!binding || !target) return;
    pin.current = { id, point: node };
    if (paused) {
      for (let tick = 0; tick < 5; tick++) step(binding.graph, compact, emphasis, null, pin.current);
    } else {
      // Keep the grabbed node under the pointer even between physics ticks.
      Object.assign(target, node);
    }
    binding.paint();
  }

  function reset() {
    pin.current = null;
    remaining.current = 0;
    live.current?.reset();
  }

  function release() {
    pin.current = null;
    remaining.current = 90;
    if (paused) reset();
  }

  function position(id: string) {
    return live.current?.graph.byId.get(id);
  }
  return { graph, position, move, release, reset };
}
