"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { categories } from "../content";
import { connections } from "../content/connections";
import type { CategoryId } from "../content/types";

export const graphWidth = 1000;
export const graphHeight = 650;
export const originId = "origin";

type Point = { x: number; y: number };
type Node = Point & {
  id: string;
  category?: CategoryId;
  kind: "origin" | "hub" | "item";
  home: Point;
  vx: number;
  vy: number;
  phase: number;
};
type Edge = { from: string; to: string; kind: "spoke" | "item" | "relationship"; length: number };
type Graph = { nodes: Node[]; edges: Edge[] };
type Pin = { id: string; point: Point };

const homes: Record<CategoryId, [number, number]> = {
  work: [180, 126], research: [722, 111], projects: [861, 288],
  friends: [845, 487], profiles: [655, 545], hobbies: [477, 525],
  resources: [306, 492], achievements: [144, 402], education: [340, 88],
};

function buildGraph(compact: boolean, expanded: CategoryId | null): Graph {
  const origin = { x: 500, y: compact ? 48 : 325 };
  const nodes: Node[] = [{ ...origin, home: origin, id: originId, kind: "origin", vx: 0, vy: 0, phase: 0 }];
  const edges: Edge[] = [];

  for (const [index, category] of categories.entries()) {
    if (expanded && category.id !== expanded) continue;
    const [x, y] = expanded ? [500, 285] : compact
      ? [167 + index % 3 * 333, 180 + Math.floor(index / 3) * 187]
      : homes[category.id];
    const home = { x, y };
    nodes.push({ ...home, home, id: category.id, category: category.id, kind: "hub", vx: 0, vy: 0, phase: index * 2.4 });
    edges.push({ from: originId, to: category.id, kind: "spoke", length: Math.hypot(x - origin.x, y - origin.y) });

    if (compact && !expanded) continue;
    for (const [i, item] of category.items.entries()) {
      const id = `${category.id}/${item.id}`;
      const angle = expanded ? i * Math.PI * 2 / category.items.length : i * 2.4 + index;
      const length = expanded ? 185 + (i % 2) * 28 : 53 + (i % 3) * 19;
      nodes.push({
        x: x + Math.cos(angle) * length, y: y + Math.sin(angle) * length,
        home, id, category: category.id, kind: "item", vx: 0, vy: 0, phase: angle + index,
      });
      edges.push({ from: category.id, to: id, kind: "item", length });
    }
  }

  const ids = new Set(nodes.map(({ id }) => id));
  for (const { from, to } of connections) {
    if (from !== to && ids.has(from) && ids.has(to)) {
      edges.push({ from, to, kind: "relationship", length: 175 });
    }
  }
  return { nodes, edges };
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function step(
  graph: Graph, compact: boolean, emphasis: CategoryId | null, time: number | null,
  pinned: Pin | null, restingPositions?: Map<string, Point>,
) {
  const { nodes, edges } = graph;
  const byId = new Map(nodes.map((node) => [node.id, node]));
  if (pinned) Object.assign(byId.get(pinned.id) ?? {}, pinned.point);

  for (const node of nodes) {
    const hub = node.kind === "hub";
    const strength = hub ? .046 : .001;
    const drift = time === null || hub ? 0 : Math.sin(time * .62 + node.phase) * .06;
    const lift = time === null || hub ? 0 : Math.cos(time * .73 + node.phase) * .06;
    node.vx += (node.home.x - node.x) * strength + drift;
    node.vy += (node.home.y - node.y) * strength + lift;
    const rest = restingPositions?.get(node.id);
    if (rest && !pinned) {
      // Tether each node to its settled position so idle motion cannot accumulate.
      const tether = hub ? .10 : .028;
      node.vx += (rest.x - node.x) * tether;
      node.vy += (rest.y - node.y) * tether;
    }
  }

  for (const [index, a] of nodes.entries()) {
    for (let j = index + 1; j < nodes.length; j++) {
      const b = nodes[j];
      const dx = b.x - a.x || .01;
      const dy = b.y - a.y;
      const distance = Math.max(1, Math.hypot(dx, dy));
      const spacing = a.kind === "item" && b.kind === "item" ? (compact ? 72 : 35) : 63;
      const force = Math.min(6, 1750 / distance ** 2 + Math.max(0, spacing - distance) * .14);
      const fx = dx / distance * force;
      const fy = dy / distance * force;
      a.vx -= fx;
      a.vy -= fy;
      b.vx += fx;
      b.vy += fy;
    }
  }

  for (const edge of edges) {
    const a = byId.get(edge.from)!;
    const b = byId.get(edge.to)!;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const distance = Math.max(1, Math.hypot(dx, dy));
    const strength = edge.kind === "item" ? .047 : edge.kind === "spoke" ? .005 : .0016;
    const expansion = !compact && edge.kind === "item" && a.category === emphasis ? 1.15 : 1;
    const force = (distance - edge.length * expansion) * strength;
    a.vx += dx / distance * force;
    a.vy += dy / distance * force;
    b.vx -= dx / distance * force;
    b.vy -= dy / distance * force;
  }

  for (const node of nodes) {
    if (node.kind === "origin" || node.id === pinned?.id) {
      node.vx = 0;
      node.vy = 0;
      continue;
    }

    node.vx *= .76;
    node.vy *= .76;
    node.x = clamp(node.x + node.vx, 30, graphWidth - 30);
    node.y = clamp(node.y + node.vy, 30, graphHeight - 30);
    // Reserve the title area, including when a neighbor is dragged toward it.
    if (!compact && node.x > 351 && node.x < 649 && node.y > 146 && node.y < 298) {
      const horizontal = node.x < 500 ? 351 : 649;
      const vertical = node.y < 222 ? 146 : 298;
      if (Math.abs(horizontal - node.x) < Math.abs(vertical - node.y)) node.x = horizontal;
      else node.y = vertical;
    }
  }
}

function copyGraph(graph: Graph): Graph {
  return { edges: graph.edges, nodes: graph.nodes.map((node) => ({ ...node })) };
}

export function useGraph({
  compact, expanded, emphasis, paused, suspended,
}: {
  compact: boolean;
  expanded: CategoryId | null;
  emphasis: CategoryId | null;
  paused: boolean;
  suspended: boolean;
}) {
  const topology = useMemo(() => buildGraph(compact, expanded), [compact, expanded]);
  const rest = useMemo(() => {
    const graph = copyGraph(topology);
    for (let tick = 0; tick < 220; tick++) step(graph, compact, null, null, null);
    for (const node of graph.nodes) {
      node.vx = 0;
      node.vy = 0;
    }
    return graph;
  }, [topology, compact]);
  const [snapshot, setSnapshot] = useState<{ topology: Graph; graph: Graph; pinned?: boolean } | null>(null);
  const live = useRef<{ topology: Graph; graph: Graph } | null>(null);
  const pin = useRef<Pin | null>(null);

  useEffect(() => {
    if (paused || suspended) return;
    const simulation = live.current?.topology === topology ? live.current.graph : copyGraph(rest);
    live.current = { topology, graph: simulation };
    const restingPositions = new Map<string, Point>(rest.nodes.map((node) => [node.id, node]));
    let frame = 0;
    let previous = 0;

    function animate(now: number) {
      frame = requestAnimationFrame(animate);
      if (document.hidden || now - previous < 32) return;
      previous = now;
      for (let tick = 0; tick < 2; tick++) step(simulation, compact, emphasis, now / 1000, pin.current, restingPositions);
      setSnapshot({ topology, graph: copyGraph(simulation) });
    }

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [compact, topology, rest, emphasis, paused, suspended]);

  function move(id: string, point: Point) {
    const node = { x: clamp(point.x, 42, 958), y: clamp(point.y, 36, 614) };
    pin.current = { id, point: node };
    if (paused) {
      const graph = live.current?.topology === topology ? live.current.graph : copyGraph(rest);
      live.current = { topology, graph };
      for (let tick = 0; tick < 5; tick++) step(graph, compact, emphasis, null, pin.current);
      setSnapshot({ topology, graph: copyGraph(graph), pinned: true });
    }
  }

  function release() {
    pin.current = null;
    if (paused) reset();
  }

  function reset() {
    pin.current = null;
    if (live.current?.topology === topology) {
      // Keep the same object used by the animation callback.
      live.current.graph.nodes = copyGraph(rest).nodes;
    }
    setSnapshot(null);
  }

  const recent = snapshot?.topology === topology ? snapshot : null;
  const graph = (paused && !recent?.pinned ? rest : recent?.graph) ?? rest;
  return { graph, move, release, reset };
}
