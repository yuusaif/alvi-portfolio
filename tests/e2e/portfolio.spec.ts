import { expect, test } from "@playwright/test";
import { categories } from "../../features/constellation/content";

const label = (id: string) => {
  const category = categories.find((entry) => entry.id === id)!;
  return `${category.title}, ${category.items.length} items`;
};

test("shows every category and follows a relationship from the index", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Saif Alvi" })).toBeVisible();
  for (const category of categories) {
    await expect(page.getByRole("button", { name: label(category.id) })).toBeVisible();
  }
  await expect(page.locator('[data-edge="spoke"]')).toHaveCount(9);
  await page.getByRole("button", { name: "Index", exact: true }).click();
  const index = page.getByRole("dialog", { name: "Explore the index." });
  await expect(index.getByRole("navigation").getByRole("button")).toHaveCount(9);
  await index.getByRole("button", { name: /Projects/ }).click();
  await page.getByRole("dialog", { name: "Projects" }).getByRole("button", { name: /KUETx/ }).click();
  const project = page.getByRole("dialog", { name: "KUETx" });
  await expect(project.getByRole("link", { name: "Open link" })).toHaveAttribute("href", "https://github.com/Learnathon-By-Geeky-Solutions/seagull");
  await project.getByRole("button", { name: /Recognized at Learnathon/ }).click();
  await expect(page.getByRole("dialog", { name: "Learnathon 3.0 runner-up" })).toBeVisible();
});

test("keyboard activation isolates a category and Escape restores focus one level at a time", async ({ page }) => {
  await page.goto("/");
  const work = page.getByRole("button", { name: label("work") });
  await work.press("Enter");
  await expect(page.getByRole("heading", { name: "Saif Alvi" })).toBeHidden();
  await expect(page.getByRole("button", { name: label("projects") })).toBeHidden();
  const job = page.getByRole("button", { name: /Software Engineer at Apploye/ });
  await job.press("Space");
  const dialog = page.getByRole("dialog", { name: "Software Engineer at Apploye" });
  await expect(dialog.getByRole("heading", { name: "Software Engineer at Apploye" })).toBeFocused();
  await expect(dialog.getByRole("link", { name: "Open link" })).toHaveAttribute("href", "https://apploye.com/");
  await page.keyboard.press("Escape");
  await expect(job).toBeFocused();
  await expect(page.getByRole("button", { name: "Reset graph view" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(work).toBeFocused();
  await expect(page.getByRole("heading", { name: "Saif Alvi" })).toBeVisible();
});

test("expanded category labels remain readable and clickable across resizes", async ({ page }) => {
  await page.goto("/");
  for (const id of ["work", "projects"]) {
    const category = categories.find(entry => entry.id === id)!;
    const hub = page.getByRole("button", { name: label(id) });
    await hub.click();
    await expect(page.locator("[data-node]")).toHaveCount(category.items.length + 1);
    await expect(page.locator('[data-edge="item"]')).toHaveCount(category.items.length);
    for (const viewport of [{ width: 1440, height: 900 }, { width: 844, height: 390 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      for (const item of category.items) {
        const title = page.locator(`[data-node="${id}/${item.id}"]`).getByText(item.title, { exact: true });
        await expect(title).toBeInViewport({ ratio: 1 });
        await title.click({ trial: true });
      }
    }
    await page.getByRole("button", { name: "Reset graph view" }).click();
    await expect(hub).toBeFocused();
    await expect(page.locator('[data-edge="spoke"]')).toHaveCount(categories.length);
  }
});

test("dragging a category moves its connected nodes and keeps the center fixed", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const hub = page.locator('[data-node="projects"]');
  const satellite = page.locator('[data-node="projects/kuetx"]');
  const centerSpoke = page.locator('[data-edge="spoke"]').first();
  const initialSpoke = await centerSpoke.getAttribute("x1");
  const before = await satellite.boundingBox();
  const start = await hub.boundingBox();
  if (!before || !start) throw new Error("Missing graph nodes");

  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(start.x + start.width / 2 - 110, start.y + start.height / 2 + 40, { steps: 10 });
  await expect(hub).toHaveAttribute("data-dragging", "true");
  await expect.poll(async () => Math.abs((await satellite.boundingBox())!.x - before.x)).toBeGreaterThan(15);
  await expect(centerSpoke).toHaveAttribute("x1", initialSpoke!);
  await page.mouse.up();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Reset graph view" })).toBeHidden();
  await expect(page.locator("[data-preview-label]")).toHaveCount(0);
  await page.waitForTimeout(250);
  await expect(page.locator("[data-preview-label]")).toHaveCount(0);
  await page.mouse.move(30, 20);
  await hub.hover();
  await expect(page.locator("[data-preview-label]").first()).toBeVisible();
});

test("places nodes beside the heading and returns a dragged node from the text", async ({ page }) => {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const heading = page.getByRole("heading", { name: "Saif Alvi" });
    const subtitle = page.getByText("Software engineer & researcher");
    const subtitleBox = await subtitle.boundingBox();
    const headingBox = await heading.boundingBox();
    const hub = page.locator('[data-node="work"]');
    const other = page.locator('[data-node="research"]');
    const start = await hub.boundingBox();
    const right = await other.boundingBox();
    if (!start || !right || !subtitleBox || !headingBox) throw new Error("Missing graph layout");
    expect(start.x + start.width).toBeLessThan(headingBox.x);
    expect(right.x).toBeGreaterThan(headingBox.x + headingBox.width);
    for (const node of [start, right]) {
      const overlapsSubtitle = node.x < subtitleBox.x + subtitleBox.width && node.x + node.width > subtitleBox.x &&
        node.y < subtitleBox.y + subtitleBox.height && node.y + node.height > subtitleBox.y;
      expect(overlapsSubtitle).toBe(false);
    }
    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
    await page.mouse.down();
    await page.mouse.move(headingBox.x + headingBox.width / 2, headingBox.y + headingBox.height / 2, { steps: 8 });
    const moved = await hub.boundingBox();
    expect(moved && moved.x).toBeGreaterThan(headingBox.x);
    await page.mouse.up();
    await expect.poll(async () => (await hub.boundingBox())!.x + (await hub.boundingBox())!.width).toBeLessThan(headingBox.x);
    await expect(heading).toBeVisible();
  }
});

test("keeps keyboard focus on the category when its overview items are hidden on resize", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.locator('[data-node="projects/kuetx"]').focus();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('[data-node="projects"]')).toBeFocused();
  await expect(page.locator('[data-node="projects/kuetx"]')).toHaveCount(0);
});

test("keeps drags aligned on resize and clears a drag when its item disappears", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const hub = page.locator('[data-node="work"]');
  const start = (await hub.boundingBox())!;
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(270, 240, { steps: 8 });
  await expect(hub).toHaveAttribute("data-dragging", "true");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('[data-compact="true"]')).toBeVisible();
  await page.mouse.move(180, 400, { steps: 8 });
  const dragged = (await hub.boundingBox())!;
  expect(Math.abs(dragged.x + dragged.width / 2 - 180)).toBeLessThan(5);
  expect(Math.abs(dragged.y + dragged.height / 2 - 400)).toBeLessThan(5);
  await page.mouse.up();

  await page.setViewportSize({ width: 1440, height: 900 });
  const item = page.locator('[data-node="projects/kuetx"]');
  await expect(item).toBeVisible();
  const itemStart = (await item.boundingBox())!;
  await page.mouse.move(itemStart.x + itemStart.width / 2, itemStart.y + itemStart.height / 2);
  await page.mouse.down();
  await page.mouse.move(itemStart.x + itemStart.width / 2 - 40, itemStart.y + itemStart.height / 2 + 30, { steps: 4 });
  await expect(item).toHaveAttribute("data-dragging", "true");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(item).toHaveCount(0);
  await page.mouse.up();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(item).toBeVisible();
  await expect(page.locator('[data-dragging="true"]')).toHaveCount(0);
  await hub.hover();
  await expect(hub).toHaveAttribute("data-preview", "true");
});

test("a subnode follows the pointer across the heading and eases home on release", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const node = page.locator('[data-node="projects/kuetx"]');
  const heading = await page.getByRole("heading", { name: "Saif Alvi" }).boundingBox();
  const start = await node.boundingBox();
  if (!heading || !start) throw new Error("Missing graph layout");
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  const x = heading.x + heading.width / 2;
  const y = heading.y + heading.height / 2;
  await page.mouse.move(x, y, { steps: 12 });
  await expect(node).toHaveAttribute("data-dragging", "true");
  const dragged = await node.boundingBox();
  expect(Math.abs(dragged!.x + dragged!.width / 2 - x)).toBeLessThan(5);
  expect(Math.abs(dragged!.y + dragged!.height / 2 - y)).toBeLessThan(5);
  await page.mouse.up();
  await page.waitForTimeout(100);
  const returning = await node.boundingBox();
  expect(returning!.x).toBeGreaterThan(dragged!.x);
  await expect.poll(async () => Math.abs((await node.boundingBox())!.x - start.x)).toBeLessThan(8);
});

test("connected subnodes can follow a dragged hub through the title area", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const hub = page.locator('[data-node="work"]');
  const satellites = page.locator('[data-node^="work/"]');
  const title = await page.getByRole("heading", { name: "Saif Alvi" }).boundingBox();
  const start = await hub.boundingBox();
  if (!title || !start) throw new Error("Missing graph layout");
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(title.x + title.width / 2, title.y + title.height / 2, { steps: 20 });
  await expect.poll(async () => {
    const boxes = await satellites.evaluateAll(nodes => nodes.map(node => {
      const box = node.getBoundingClientRect();
      return { x: box.x, y: box.y, width: box.width, height: box.height };
    }));
    return boxes.some(box => box.x < title.x + title.width && box.x + box.width > title.x &&
      box.y < title.y + title.height && box.y + box.height > title.y);
  }).toBe(true);
  await page.mouse.up();
  await expect.poll(async () => {
    const box = await hub.boundingBox();
    return !!box && (box.x + box.width < title.x || box.x > title.x + title.width ||
      box.y + box.height < title.y || box.y > title.y + title.height);
  }).toBe(true);
});

test.describe("on a small touch screen", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce" });

  test("opens an item with a tap and offers a readable CV", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Play animation" })).toBeVisible();
    await page.getByRole("button", { name: label("education") }).tap();
    await expect(page.locator("[data-node]")).toHaveCount(2);
    await page.getByRole("button", { name: /Khulna University/ }).tap();
    const dialog = page.getByRole("dialog", { name: /Khulna University/ });
    await expect(dialog).toContainText("Electronics and Communication Engineering");
    await dialog.getByRole("button", { name: "Close" }).tap();
    await page.getByRole("button", { name: "Reset graph view" }).tap();
    await expect(page.locator("html")).toHaveJSProperty("scrollWidth", 390);
    await page.getByRole("link", { name: "CV", exact: true }).tap();
    await expect(page.getByRole("heading", { name: "Research", exact: true })).toBeVisible();
  });
});

test("hover lights the relevant spokes and related items without locking the graph", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const projects = page.getByRole("button", { name: label("projects") });
  const spoke = page.locator('[data-edge="spoke"][data-to="projects"]');
  const unrelated = page.locator('[data-edge="spoke"][data-to="education"]');
  await projects.hover();
  await expect(spoke).toHaveAttribute("data-hot", "true");
  await expect(unrelated).toHaveAttribute("data-muted", "true");
  await expect(page.locator('[data-node="education"]')).toHaveCSS("opacity", "0.24");

  const kuetx = page.getByRole("button", { name: "KUETx, Projects" });
  await kuetx.hover();
  await expect(kuetx).toHaveAttribute("data-preview", "true");
  await expect(page.locator('[data-edge="relationship"][data-from="projects/kuetx"][data-to="achievements/learnathon"]')).toHaveAttribute("data-hot", "true");
  const relationship = page.locator('[data-edge="relationship"][data-from="projects/kuetx"][data-to="achievements/learnathon"]');
  await expect(relationship).toHaveCSS("stroke", "rgb(0, 110, 104)");
  await expect(page.locator('[data-node="achievements/learnathon"]')).toHaveAttribute("data-muted", "false");
  await page.mouse.move(30, 20);
  await expect(spoke).toHaveAttribute("data-hot", "false");
  await expect(unrelated).toHaveAttribute("data-muted", "false");
  await expect(page.getByRole("complementary")).toHaveCount(0);

  await kuetx.click();
  const project = page.getByRole("dialog", { name: "KUETx" });
  await project.getByRole("button", { name: /Recognized at Learnathon/ }).click();
  await expect(page.getByRole("dialog", { name: "Learnathon 3.0 runner-up" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(kuetx).toBeFocused();
  await expect(page.locator('[data-edge="spoke"]')).toHaveCount(categories.length);
});

test("keyboard previews keep long titles clear of the name and category labels", async ({ page }) => {
  await page.goto("/");
  for (const viewport of [{ width: 1340, height: 810 }, { width: 701, height: 471 }]) {
    await page.setViewportSize(viewport);
    for (const id of ["education/kuet", "achievements/problem-solving", "work/apploye"]) {
      const node = page.locator(`[data-node="${id}"]`);
      await node.focus();
      const title = node.locator("[data-preview-label]");
      await expect(title).toBeInViewport({ ratio: 1 });
      const obstructions = await title.evaluate(label => {
        const a = label.getBoundingClientRect();
        return Array.from(document.querySelectorAll("header, h1, [data-node][aria-expanded] span"))
          .filter(element => {
            const b = element.getBoundingClientRect();
            return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
          })
          .map(element => element.textContent);
      });
      expect(obstructions).toEqual([]);
    }
  }
});

test("loads only still poses until motion is enabled and adds actors on resize", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const assets = new Set<string>();
  page.on("response", response => {
    if (response.ok() && response.url().includes("/afterglow/scene/")) {
      assets.add(new URL(response.url()).pathname.split("/").pop()!);
    }
  });
  await page.goto("/");
  await expect.poll(() => assets.has("poses.webp")).toBe(true);
  expect(assets.has("walkers-0.webp")).toBe(false);
  expect(assets.has("walkers-1.webp")).toBe(false);
  await page.getByRole("button", { name: "Play animation" }).click();
  await expect.poll(() => assets.has("walkers-0.webp")).toBe(true);
  expect(assets.has("walkers-1.webp")).toBe(false);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect.poll(() => assets.has("walkers-1.webp")).toBe(true);
  await expect(page.locator('[data-node="projects/kuetx"]')).toBeVisible();
});

test("suspends the moving graph in the index and resumes on backdrop dismissal", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const satellite = page.locator('[data-node="projects/kuetx"]');
  const offset = () => satellite.evaluate(node => (node as HTMLElement).style.translate);
  await expect.poll(offset).not.toBe("");
  const index = page.getByRole("button", { name: "Index", exact: true });
  await index.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const frozen = await offset();
  await page.evaluate(() => new Promise<void>(resolve => {
    let frames = 0;
    function tick() {
      if (++frames === 12) resolve();
      else requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }));
  expect(await offset()).toBe(frozen);
  await page.mouse.click(20, 20);
  await expect(index).toBeFocused();
  await expect.poll(offset).not.toBe(frozen);
  await page.getByRole("button", { name: "Pause animation" }).click();
  await expect.poll(offset).toBe("");
});

test("places mobile categories before the app hydrates", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let resume!: () => void;
  const scripts = new Promise<void>(resolve => { resume = resolve; });
  await page.route("**/*.js", async route => {
    await scripts;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  const hub = page.locator('[data-node="education"]');
  await expect(hub).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const initial = await hub.boundingBox();
  resume();
  await expect(page.locator('[data-compact="true"]')).toBeVisible();
  expect(await hub.boundingBox()).toEqual(initial);
});

test("shows the skyline only at its final framing during startup", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let resume!: () => void;
  const scripts = new Promise<void>(resolve => { resume = resolve; });
  await page.route("**/*.js", async route => {
    await scripts;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  const stage = page.locator("main > div").first();
  await expect(stage).toHaveCSS("background-image", /dhaka\.webp/);
  await expect(stage).toHaveCSS("background-size", "100% 100%");
  const fallback = stage.locator("[data-sky-fallback]");
  const pavement = fallback.locator("div").nth(1);
  const bounds = await pavement.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.height).toBeCloseTo(Math.min(844 * 79 / 960, 390 * 79 / 510), 0);
  const sky = stage.locator("canvas").first();
  resume();
  await expect.poll(() => sky.evaluate(canvas => {
    const element = canvas as HTMLCanvasElement;
    return element.getContext("2d")?.getImageData(0, 0, 1, 1).data[3] ?? 0;
  })).toBe(255);
});
