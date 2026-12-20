type Box = Pick<DOMRect, "left" | "top" | "right" | "bottom">;

function overlaps(a: Box, b: Box) {
  return a.right + 6 > b.left && a.left - 6 < b.right && a.bottom + 6 > b.top && a.top - 6 < b.bottom;
}

// Measure once per preview or resize, never in the spring loop. Labels move
// with their button. Give the active item first choice of the available space.
export function placePreviews(stage: HTMLElement) {
  const occupied: Box[] = Array.from(
    stage.querySelectorAll("header, h1, h1 + p, [data-node][aria-expanded] span"),
    el => el.getBoundingClientRect(),
  );
  const dots = Array.from(stage.querySelectorAll("[data-dot]"), el => el.getBoundingClientRect());
  const labels = Array.from(stage.querySelectorAll<HTMLElement>("[data-preview-label]"), label => {
    const button = label.parentElement!;
    const bounds = button.getBoundingClientRect();
    return {
      label, primary: button.dataset.preview === "true",
      x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2,
      width: label.offsetWidth, height: label.offsetHeight,
    };
  }).sort((a, b) => Number(b.primary) - Number(a.primary));

  const { innerWidth, innerHeight } = window;
  const introBottom = stage.querySelector("h1 + p")?.getBoundingClientRect().bottom ?? 0;
  for (const { label, primary, x, y, width, height } of labels) {
    const candidates: Box[] = [];
    function add(left: number, top: number) {
      if (left < 8 || top < introBottom + 12 || left + width > innerWidth - 8 || top + height > innerHeight - 8) return;
      const box = { left, top, right: left + width, bottom: top + height };
      if (!occupied.some(other => overlaps(box, other))) candidates.push(box);
    }
    // Search outward only if a long title cannot fit beside its point.
    for (let gap = 16; gap <= (primary ? 112 : 16); gap += 12) {
      add(x + gap, y - height / 2);
      add(x - width - gap, y - height / 2);
      for (const offset of [.5, 0, 1, .25, .75]) {
        const left = Math.max(8, Math.min(x - width * offset, innerWidth - width - 8));
        add(left, y - height - gap);
        add(left, y + gap);
      }
      if (candidates.length) break;
    }
    // A secondary preview can be omitted in crowded areas. The selected
    // item's title always has priority over nearby dots.
    const free = candidates.find(box => !dots.some(dot => overlaps(box, dot)));
    const placement = free ?? (primary && candidates[0]);
    if (placement) {
      label.style.translate = `${placement.left - x}px ${placement.top - y}px`;
      occupied.push(placement);
    } else if (primary) {
      label.style.translate = `${x > innerWidth / 2 ? -width - 16 : 16}px ${Math.max(-height / 2, introBottom + 12 - y)}px`;
    } else {
      label.style.visibility = "hidden";
    }
  }
  return () => {
    for (const { label } of labels) {
      label.style.translate = "";
      label.style.visibility = "";
    }
  };
}
