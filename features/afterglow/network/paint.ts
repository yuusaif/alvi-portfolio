import type { Point, Size } from "../scene/canvas";
import type { GraphPoint } from "./layout";

type GraphFrame = Size & {
  points: readonly GraphPoint[];
  elapsed: number;
  hovered: string | null;
  pointer: Point | null;
  thumbnails: readonly (HTMLImageElement | null)[];
};

export function paintGraph(ctx: CanvasRenderingContext2D, frame: GraphFrame) {
  const { width, height, points, elapsed, hovered, pointer, thumbnails } = frame;
  const scale = Math.max(.6, Math.min(2, width / 1440, height / 960));
  const aqua = "#8bfff1";
  ctx.clearRect(0, 0, width, height);
  ctx.lineCap = "round";

  function circle(x: number, y: number, radius: number, fill: string, stroke?: string) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = Math.max(1, scale * 1.3);
      ctx.stroke();
    }
  }

  for (const point of points) {
    const hot = point.id === hovered;
    const alpha = hot ? 1 : point.opacity;
    for (const origin of point.origins) {
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.lineTo(point.x, point.y);
      ctx.globalAlpha = alpha * .54;
      ctx.strokeStyle = "#163967";
      ctx.lineWidth = scale * 2.3;
      ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = hot || point.heat > .5 ? aqua : "#fffefa";
      ctx.lineWidth = Math.max(.85, scale * (1.2 + point.heat * .6));
      ctx.stroke();
    }

    if (point.pulse !== undefined) {
      const progress = (elapsed / 4 + point.pulse) % 1;
      const origin = point.origins[Number(progress >= .5)];
      const step = progress < .5 ? progress * 2 : 2 - progress * 2;
      const x = origin.x + (point.x - origin.x) * step;
      const y = origin.y + (point.y - origin.y) * step;
      circle(x, y, 5 * scale, "#fffae535");
      circle(x, y, 2.5 * scale, "#fffbe6");
    }
  }

  for (const point of points) {
    const hot = point.id === hovered;
    const distance = pointer ? Math.hypot(pointer.x - point.x, pointer.y - point.y) : Infinity;
    const boost = hot ? 1 : Math.max(0, 1 - distance / 52);
    const size = scale * (1 + point.heat * .36 + boost * .8);
    const thumbnail = point.thumbnail === undefined ? null : thumbnails[point.thumbnail];
    ctx.globalAlpha = hot ? 1 : Math.min(1, point.opacity + .26);

    if (thumbnail) {
      const edge = Math.max(12, size * 23);
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.rotate(Math.sin((point.thumbnail ?? 0) * 2.3) * .14);
      ctx.fillStyle = "#fff9f1";
      ctx.fillRect(-edge / 2 - 1, -edge / 2 - 1, edge + 2, edge + 2);
      ctx.drawImage(thumbnail, -edge / 2, -edge / 2, edge, edge);
      ctx.restore();
    } else {
      const radius = Math.max(2.3, (point.connection ? 4 : 3.1) * size);
      if (hot || point.heat > .4) circle(point.x, point.y, radius + 4 * scale, "#acfff04d", hot ? "#fff" : undefined);
      const fill = hot ? "#ff6732" : point.heat > .35 ? aqua : point.connection ? "#123562" : "#fffbef";
      circle(point.x, point.y, radius, fill, hot || point.connection ? "#fff" : "#23436d");
    }
  }
  ctx.globalAlpha = 1;
}
