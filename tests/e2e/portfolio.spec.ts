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

test("supports keyboard activation and returns focus", async ({ page }) => {
  await page.goto("/");
  const work = page.getByRole("button", { name: label("work") });
  await work.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Browse Work" }).click();
  const dialog = page.getByRole("dialog", { name: "Work" });
  await expect(dialog.getByRole("heading")).toBeFocused();
  await expect(dialog.getByRole("button", { name: /Software Engineer at Apploye/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Browse Work" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(work).toBeFocused();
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
});

test("works on a small touch screen and offers a readable CV", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Play animation" })).toBeVisible();
  await page.getByRole("button", { name: label("education") }).click();
  const university = page.getByRole("button", { name: /Khulna University/ });
  await university.click();
  await expect(page.getByRole("complementary")).toContainText("Electronics and Communication Engineering");
  await page.keyboard.press("Escape");
  await expect(page.locator("html")).toHaveJSProperty("scrollWidth", 390);
  await page.getByRole("link", { name: "CV", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Research", exact: true })).toBeVisible();
});

test("hover lights the relevant spokes and related items without locking the graph", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const projects = page.getByRole("button", { name: label("projects") });
  const spoke = page.locator('[data-edge="spoke"][data-to="projects"]');
  const unrelated = page.locator('[data-edge="spoke"][data-to="education"]');
  await projects.hover({ force: true });
  await expect(spoke).toHaveAttribute("data-hot", "true");
  await expect(unrelated).toHaveAttribute("data-muted", "true");

  const kuetx = page.getByRole("button", { name: "KUETx, Projects" });
  await kuetx.hover({ force: true });
  await expect(kuetx).toHaveAttribute("data-preview", "true");
  await expect(page.locator('[data-edge="relationship"][data-from="projects/kuetx"][data-to="achievements/learnathon"]')).toHaveAttribute("data-hot", "true");
  await page.mouse.move(30, 20);
  await expect(spoke).toHaveAttribute("data-hot", "false");
  await expect(unrelated).toHaveAttribute("data-muted", "false");
  await expect(page.getByRole("complementary")).toHaveCount(0);

  await kuetx.click({ force: true });
  const selection = page.getByRole("complementary", { name: "KUETx" });
  await selection.getByRole("button", { name: /Recognized at Learnathon/ }).click();
  await expect(page.locator('[data-node="achievements/learnathon"]')).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Reset graph view" }).click();
  await expect(page.getByRole("complementary")).toHaveCount(0);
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
