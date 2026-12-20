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
export type Graph = { nodes: Node[]; edges: Edge[]; byId: Map<string, Node>; expanded: boolean };
export type Positions = Record<string, [number, number]>;
export type Pin = { id: string; point: Point };

const homes: Record<CategoryId, [number, number]> = {
  work: [160, 115], research: [840, 115], projects: [861, 288],
  friends: [845, 487], profiles: [655, 545], hobbies: [477, 525],
  resources: [306, 492], achievements: [166, 402], education: [310, 290],
};

// Stagger compact hubs so the spokes no longer run through a column of labels.
const compactHomes: Record<CategoryId, [number, number]> = {
  work: [100, 76], research: [900, 76], projects: [840, 242],
  friends: [835, 415], profiles: [825, 572], hobbies: [500, 600],
  resources: [175, 572], achievements: [175, 415], education: [160, 242],
};

function radialPoint(index: number, count: number, narrow: boolean): Point {
  if (narrow) {
    // Leave the center row for the hub. Each fan fits two wrapped labels
    // per row, with a lone label centered at the outer edge.
    const top = Math.ceil(count / 2);
    const above = index < top;
    const total = above ? top : count - top;
    const slot = above ? top - index - 1 : index - top;
    const row = Math.floor(slot / 2);
    const single = slot === total - 1 && total % 2 === 1;
    const offset = total <= 2 ? .30 : .21 + row * .21 / (Math.ceil(total / 2) - 1);
    const side = slot % 2 === 0 ? 1 : -1;
    return {
      x: graphWidth * (.5 + (single ? 0 : side * (row ? .23 : .27))),
      y: graphHeight * (.5 + (above ? -offset : offset)),
    };
  }

  // Widen the ellipse near the poles to leave room for horizontal labels.
  const angle = (index + (count === 2 || count === 4 ? .5 : 0)) * Math.PI * 2 / count;
  const horizontal = Math.sin(angle);
  return {
    x: graphWidth * (.5 + .35 * Math.sign(horizontal) * Math.sqrt(Math.abs(horizontal))),
    y: graphHeight * (.5 - .40 * Math.cos(angle)),
  };
}

export function buildGraph(compact: boolean, expanded: CategoryId | null, positions?: Positions, narrow = false): Graph {
  const origin = { x: graphWidth / 2, y: graphHeight / 2 };
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  if (!expanded) nodes.push({ ...origin, home: origin, id: originId, kind: "origin", vx: 0, vy: 0, phase: 0 });

  for (const [index, category] of categories.entries()) {
    if (expanded && category.id !== expanded) continue;
    const [x, y] = expanded ? [origin.x, origin.y] : (compact ? compactHomes : homes)[category.id];
    const home = { x, y };
    nodes.push({ ...home, home, id: category.id, category: category.id, kind: "hub", vx: 0, vy: 0, phase: index * 2.4 });
    if (!expanded) edges.push({ from: originId, to: category.id, kind: "spoke", length: Math.hypot(x - origin.x, y - origin.y) });

    if (compact && !expanded) continue;
    for (const [i, item] of category.items.entries()) {
      const id = `${category.id}/${item.id}`;
      const angle = i * 2.4 + index;
      const length = 53 + (i % 3) * 19;
      const point = expanded ? radialPoint(i, category.items.length, narrow) :
        { x: x + Math.cos(angle) * length, y: y + Math.sin(angle) * length };
      nodes.push({
        ...point, home: expanded ? point : home, id, category: category.id, kind: "item", vx: 0, vy: 0, phase: angle + index,
      });
      edges.push({ from: category.id, to: id, kind: "item", length: expanded ? Math.hypot(point.x - x, point.y - y) : length });
    }
  }

  const byId = new Map(nodes.map(node => [node.id, node]));
  for (const { from, to } of connections) {
    if (from !== to && byId.has(from) && byId.has(to)) {
      edges.push({ from, to, kind: "relationship", length: 175 });
    }
  }
  const graph = { nodes, edges, byId, expanded: !!expanded };
  if (expanded) return graph;
  if (positions) {
    for (const node of nodes) [node.x, node.y] = positions[node.id];
  } else {
    for (let tick = 0; tick < 220; tick++) step(graph, compact, null, null, null);
    for (const node of nodes) node.vx = node.vy = 0;
  }
  return graph;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function step(
  graph: Graph, compact: boolean, emphasis: CategoryId | null, time: number | null,
  pinned: Pin | null, restingPositions?: Map<string, Point>,
) {
  const { nodes, edges, byId, expanded } = graph;
  if (pinned) Object.assign(byId.get(pinned.id) ?? {}, pinned.point);

  for (const node of nodes) {
    if (expanded) {
      // Expanded nodes already have collision-free homes. Only the springs
      // connecting a dragged node and its neighbors should displace them.
      node.vx += (node.home.x - node.x) * .06;
      node.vy += (node.home.y - node.y) * .06;
      continue;
    }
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
      // The resting point is outside the title. A stronger pull clears it
      // after release without interrupting the spring motion.
      const titleLeft = compact ? 270 : 310;
      const titleBottom = compact ? 145 : 190;
      if (!expanded && node.x > titleLeft && node.x < graphWidth - titleLeft && node.y < titleBottom) {
        node.vx += (rest.x - node.x) * .02;
        node.vy += (rest.y - node.y) * .02;
      }
    }
  }

  if (!expanded) repel(nodes);

  for (const edge of edges) {
    if (expanded && edge.kind === "relationship") continue;
    const a = byId.get(edge.from)!;
    const b = byId.get(edge.to)!;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const distance = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    const strength = edge.kind === "item" ? .047 : edge.kind === "spoke" ? .005 : .0016;
    const expansion = !expanded && !compact && edge.kind === "item" && a.category === emphasis ? 1.15 : 1;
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
    node.x += node.vx;
    node.y += node.vy;
    if (!restingPositions) {
      node.x = clamp(node.x, 30, graphWidth - 30);
      node.y = clamp(node.y, 30, graphHeight - 30);
    }
    // Keep unpinned nodes outside the title area.
    const titleLeft = compact ? 270 : 310;
    const titleRight = graphWidth - titleLeft;
    const titleBottom = compact ? 145 : 190;
    if (!restingPositions && !pinned && !expanded && node.x > titleLeft && node.x < titleRight && node.y < titleBottom) {
      const horizontal = node.x < 500 ? titleLeft : titleRight;
      if (Math.abs(horizontal - node.x) < titleBottom - node.y) node.x = horizontal;
      else node.y = titleBottom;
    }
  }
}

function repel(nodes: Node[]) {
  for (let index = 0; index < nodes.length; index++) {
    const a = nodes[index];
    for (let j = index + 1; j < nodes.length; j++) {
      const b = nodes[j];
      const dx = b.x - a.x || .01;
      const dy = b.y - a.y;
      // Clear the widest hub label plus a dot at the smallest desktop
      // graph size (645 × 320). Push toward the nearest side of the label.
      const overlapX = 114 - Math.abs(dx);
      const overlapY = 58 - Math.abs(dy);
      if (overlapX > 0 && overlapY > 0 && a.kind !== b.kind && a.kind !== "origin" && b.kind !== "origin") {
        const item = a.kind === "item" ? a : b;
        const direction = item === a ? -1 : 1;
        if (overlapX < overlapY) item.vx += direction * Math.sign(dx) * Math.min(6, .38 * overlapX);
        else item.vy += direction * Math.sign(dy || 1) * Math.min(6, .38 * overlapY);
      }
      const distance = Math.max(1, Math.sqrt(dx * dx + dy * dy));
      const spacing = a.kind === "item" && b.kind === "item" ? 54 : 63;
      const force = Math.min(6, 1750 / distance ** 2 + Math.max(0, spacing - distance) * .24);
      const fx = dx / distance * force;
      const fy = dy / distance * force;
      a.vx -= fx;
      a.vy -= fy;
      b.vx += fx;
      b.vy += fy;
    }
  }
}
