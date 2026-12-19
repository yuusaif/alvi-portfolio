import type { Size } from "./canvas";
import sprites from "./sprites.json";

// Each row describes height, depth into the promenade, starting position, and gait cadence.
const cast = [
  [121, .20, .019, 19], [147, .78, .088, 15], [161, .84, .181, 17],
  [96, .14, .225, 20], [132, .31, .287, 14], [143, .39, .427, 18],
  [123, .23, .493, 18], [147, .81, .559, 16], [130, .17, .735, 18],
  [132, .30, .61, 16], [156, .77, .810, 16], [121, .16, .907, 17],
  [137, .42, .951, 15], [113, .72, .706, 21], [157, .85, .99, 15],
  [123, .27, .126, 17], [132, .29, .386, 19],
  [137, .91, .327, 30], [115, .67, .862, 33], [109, .89, .534, 34],
  [143, .37, .052, 17], [150, .80, .471, 16], [136, .26, .855, 18],
] as const;

const castOrder = sprites.groups.flat().filter(row => row < 17 || row > 19);
const phoneOpening = [.008, .104, .17, .36, .466, .565, .644, .84, .948];
const leadDepth = .591;
const strideFrames = sprites.frames;

export function streetLayout({ width, height }: Size) {
  const unit = Math.min(height / 960, width / 510);
  const pathDepth = 79 * unit;
  const curb = height - pathDepth;
  const half = Math.min(width * .237, Math.max(width * .148, 164 * unit));
  const leads = [width / 2 - half, width / 2 + half] as const;
  const leadFeet = curb + pathDepth * leadDepth;

  const count = Math.min(42, Math.max(6, Math.round(width / unit / 86) + 3));
  const rows = castOrder.slice(0, count).sort((a, b) => cast[a][2] - cast[b][2]);
  const placements = Array.from({ length: count }, (_, index) => {
    const row = rows[index % rows.length];
    let start = count === 20 ? cast[row][2] : (index + .25 + .13 * Math.sin(index * 7.89)) / count;
    if (count === 9) start = phoneOpening[index];
    return { row, start };
  });

  if (count !== 9 && count !== 20) {
    // Choose an opening offset that makes both leads easier to see.
    let minimumCost = Infinity;
    let offset = 0;
    for (let sample = -25; sample <= 25; sample++) {
      const shift = sample / (25 * count);
      let cost = Math.abs(sample) * .001;
      for (const actor of placements) {
        const foreground = cast[actor.row][1] > leadDepth;
        const x = width * ((1 + actor.start + shift) % 1);
        for (const lead of leads) {
          const overlap = Math.max(0, (foreground ? 47 : 39) - Math.abs(x - lead) / unit);
          cost += overlap ** 2 * (foreground ? 3 : 1);
        }
      }
      if (cost < minimumCost) {
        minimumCost = cost;
        offset = shift;
      }
    }
    for (const actor of placements) actor.start = (1 + actor.start + offset) % 1;
  }

  for (const row of count < 10 ? [17, 18] : [17, 18, 19]) {
    placements.push({ row, start: cast[row][2] });
  }

  const actors = placements.map(({ row, start }) => {
    const [targetHeight, depth, , cadence] = cast[row];
    const cat = row >= 17 && row <= 19;
    const scale = (cat ? targetHeight : Math.min(145, targetHeight * .925)) * unit / 182;
    const step = (cat ? 3.85 : 7.6) * scale;
    const margin = (cat ? 65 : 64) * unit;
    const trackWidth = width + 2 * margin;
    const trips = Math.max(1, Math.floor(cadence * step * 16 / trackWidth + .34));
    const distance = Math.max(trackWidth, cadence * step * 16 / trips);
    const lapFrames = Math.max(16, Math.round(distance / step / strideFrames) * strideFrames);
    const sheet = sprites.groups[0].includes(row) ? 0 : 1;
    const slot = sprites.groups[sheet].indexOf(row);
    return { row, sheet, slot, start, cat, scale, margin, distance, lapFrames, cadence, y: curb + pathDepth * depth };
  }).sort((a, b) => a.y - b.y);

  return { width, height, unit, curb, leads, leadFeet, actors };
}

export type StreetLayout = ReturnType<typeof streetLayout>;
