import type { Connection } from "../content/connections";
import { sectionIds, sections, type SectionId } from "../content/portfolio";
import { clamp, type Point, type Size } from "../scene/canvas";

export type Anchors = Record<SectionId, Point>;
export type Heat = Record<SectionId, number>;
export type GraphPoint = Point & {
  id: string;
  label: string;
  section: SectionId;
  origins: readonly Point[];
  heat: number;
  opacity: number;
  connection?: Connection;
  thumbnail?: number;
  pulse?: number;
};
type Bundle = { from: SectionId; to: SectionId; connections: Connection[] };
const tau = Math.PI * 2;
const fans = [[2.83, 3.48], [-2.6, 3.59], [2.12, 2.84], [-.9, 3.05]];

export function bundleConnections(connections: readonly Connection[]) {
  const grouped = new Map<string, Bundle>();
  for (const connection of connections) {
    const [from, to] = sectionIds.indexOf(connection.from) < sectionIds.indexOf(connection.to)
      ? [connection.from, connection.to] : [connection.to, connection.from];
    const key = from + "/" + to;
    const bundle = grouped.get(key);
    if (bundle) bundle.connections.push(connection);
    else grouped.set(key, { from, to, connections: [connection] });
  }
  return [...grouped.values()];
}

type Options = Size & {
  anchors: Anchors;
  bundles: readonly Bundle[];
  heat: Heat;
  elapsed: number;
  pinned: GraphPoint | null;
};

export function layoutGraph({ width, height, anchors, bundles, heat, elapsed, pinned }: Options) {
  const narrow = width / height < .92;
  const radius = narrow ? Math.min(.21 * width, .102 * height) : Math.min(.134 * width, .177 * height);
  const focus = Math.max(...Object.values(heat));
  const drift = (index: number) => Math.sin(elapsed * tau / 16 + index * 1.83);
  const points: GraphPoint[] = [];

  for (const { from, to, connections } of bundles) {
    const start = anchors[from];
    const end = anchors[to];
    const intensity = Math.max(heat[from], heat[to]);
    const fromIndex = sectionIds.indexOf(from);
    const toIndex = sectionIds.indexOf(to);
    const pair = fromIndex * sectionIds.length + toIndex;
    const vertical = toIndex - fromIndex === 2;
    const diagonal = (from === "work" && to === "hobbies") || (from === "research" && to === "friends");

    connections.forEach((connection, index) => {
      const fraction = connections.length === 1 ? 0 : 2 * index / (connections.length - 1) - 1;
      const along = .5 + .146 * Math.sin(2.401 * index + fromIndex * 1.45 + .7) + .015 * drift(index);
      let x = start.x + (end.x - start.x) * along;
      let y = start.y + (end.y - start.y) * along;
      const spread = (.84 + .31 * intensity) * Math.min(1, .44 + connections.length / 13);

      if (diagonal) {
        // Keep diagonal connections clear of the central name.
        x = width * ((from === "work" ? .736 : .264) + .055 * fraction);
        y = height * (.17 + .068 * fraction);
      } else if (vertical && narrow) {
        const inset = .036 + (.068 + .042 * intensity) * (.5 + .5 * fraction);
        x = width * (from === "work" ? inset : 1 - inset);
        const stagger = (index * 7) % connections.length / Math.max(1, connections.length - 1);
        y = start.y + (end.y - start.y) * (.33 + .36 * stagger);
      } else if (vertical) {
        x += (from === "work" ? -1 : 1) * .036 * width +
          fraction * spread * Math.min(width * .114, height * .135);
      } else {
        y += (from === "work" ? -1 : 1) * height * (narrow ? .018 : .025) +
          fraction * spread * Math.min(width * .105, height * .109);
        if (from === "friends") y = Math.max(y, height * (.596 + .056 * fraction));
      }

      x = clamp(x + Math.sin(elapsed * tau / 8 + pair + index) * 3, 12, width - 12);
      y = clamp(y + drift(pair + index) * 4, height * .084, height * .727);
      if (pinned?.id === connection.id) ({ x, y } = pinned);

      points.push({
        x, y, id: connection.id, label: connection.label, section: from, origins: [start, end],
        heat: intensity, opacity: (1 - .74 * (focus - intensity)) * (connections.length > 7 ? .51 : .75),
        pulse: index === 0 ? pair / 16 : undefined, connection,
      });
    });
  }

  sectionIds.forEach((section, sectionIndex) => {
    const origin = anchors[section];
    const topics = sections[section].topics;
    const intensity = heat[section];
    const [start, sweep] = fans[sectionIndex];

    topics.forEach((label, index) => {
      const angle = start + sweep * index / Math.max(1, topics.length - 1) + .055 * drift(index + sectionIndex);
      const reach = radius * (.67 + .39 * (.5 + .5 * Math.cos(index * 1.91 + 2 * sectionIndex)) + .24 * intensity);
      const id = `topic-${section}-${index}`;
      let x = clamp(origin.x + reach * Math.cos(angle), width * .035, width * .965);
      let y = clamp(origin.y + reach * Math.sin(angle) * .86, height * .086, height * .708);
      if (section === "research" && x > width * .847) y = Math.max(y, height * .15);
      if (section === "work" && x < width * .118) y = Math.max(y, height * .12);
      if (pinned?.id === id) ({ x, y } = pinned);

      points.push({
        x, y, id, label, section, origins: [origin], heat: intensity,
        opacity: (1 - .8 * (focus - intensity)) * (.56 + .3 * intensity),
        thumbnail: index === 1 || index === 5 ? sectionIndex * 2 + Number(index === 5) : undefined,
      });
    });
  });

  return points;
}

export function nearestPoint(points: readonly GraphPoint[], { x, y }: Point, radius: number) {
  let closest: GraphPoint | null = null;
  let best = radius ** 2;
  for (const point of points) {
    const distance = (x - point.x) ** 2 + (y - point.y) ** 2;
    if (distance < best) {
      best = distance;
      closest = point;
    }
  }
  return closest;
}
