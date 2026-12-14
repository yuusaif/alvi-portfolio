import { expect, test, type Page } from "@playwright/test";
import { initialConnections } from "../../features/afterglow/content/connections";
import { sectionIds } from "../../features/afterglow/content/portfolio";
import { bundleConnections, layoutGraph, type Anchors } from "../../features/afterglow/network/layout";

async function openConnections(page: Page) {
  await page.getByRole("button", { name: "Index", exact: true }).click();
  await page.getByRole("button", { name: /^Connections \d/ }).click();
  return page.getByRole("dialog", { name: "Connections" });
}

async function paintedStreet(page: Page) {
  const street = page.locator('canvas[role="img"]');
  // The image must be decoded and the leads and crowd painted on the promenade.
  await expect.poll(() => street.evaluate((canvas: HTMLCanvasElement) => {
    const row = canvas.getContext("2d")!.getImageData(0, Math.floor(canvas.height * .58), canvas.width, 1);
    let visible = 0;
    for (let i = 3; i < row.data.length; i += 4) if (row.data[i]) visible++;
    return visible;
  })).toBeGreaterThan(20);
  return street;
}

test("shows the finished scene, expands a cluster, and opens a painted connection", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400 && new URL(response.url()).pathname.startsWith("/afterglow/")) {
      errors.push(response.status() + " " + response.url());
    }
  });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/");
  await expect(page).toHaveTitle("Saif Alvi · Between Signals");
  await expect(page.getByRole("heading", { name: "Saif Alvi" })).toBeVisible();
  const street = await paintedStreet(page);
  await expect(page.getByRole("button", { name: "Play animation" })).toBeVisible();
  const frame = await street.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  await page.getByRole("button", { name: "Play animation" }).click();
  await expect.poll(() => street.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())).not.toBe(frame);
  await page.getByRole("button", { name: "Pause animation" }).click();

  const work = page.getByRole("button", { name: /^Work,/ });
  await work.hover();
  await expect(work).toHaveAttribute("data-focused", "true");
  const start = await work.boundingBox();
  if (!start) throw new Error("Missing Work node bounds");
  const x = start.x + start.width / 2;
  const y = start.y + start.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 110, y - 60, { steps: 9 });
  await expect(work).toHaveAttribute("data-dragging", "true");
  expect((await work.boundingBox())!.x).toBeGreaterThan(start.x + 80);
  await page.mouse.up();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // Reset the animation clock, then hit the first Work → Friends point.
  await page.reload();
  await paintedStreet(page);
  const bounds = await page.locator("[data-section] img").evaluateAll((icons) =>
    icons.map((icon) => {
      const { x, y, width, height } = icon.getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2 };
    }),
  );
  const anchors = Object.fromEntries(sectionIds.map((id, i) => [id, bounds[i]])) as Anchors;
  const endpoint = layoutGraph({
    width: 1440, height: 960, anchors, elapsed: 0, pinned: null,
    bundles: bundleConnections(initialConnections),
    heat: { work: 0, research: 0, friends: 0, hobbies: 0 },
  }).find((point) => point.id === "example-work-friends-0");
  if (!endpoint) throw new Error("Missing the first Work–Friends connection");
  await page.mouse.move(endpoint.x, endpoint.y);
  await expect(page.getByText("Design partner", { exact: true })).toBeVisible();
  await page.mouse.click(endpoint.x, endpoint.y);
  const detail = page.getByRole("dialog", { name: "Design partner" });
  await expect(detail).toBeVisible();
  await expect(detail.getByRole("button", { name: "Work", exact: true })).toBeVisible();
  await expect(detail.getByRole("button", { name: "Friends", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("navigates the illustrated drawer with the keyboard", async ({ page }) => {
  await page.goto("/");
  const work = page.getByRole("button", { name: /^Work,/ });
  await work.focus();
  await page.keyboard.press("Enter");
  const drawer = page.getByRole("dialog", { name: "Work" });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("heading", { name: "Behind the scene" })).toBeVisible();
  await expect(drawer.locator('img[src$="panel-work.webp"]')).toBeVisible();
  await drawer.getByRole("button", { name: "Research", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Research" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(work).toBeFocused();
});

test("keeps parallel connections and an intentionally empty graph across reloads", async ({ page }) => {
  await page.goto("/");
  let drawer = await openConnections(page);
  await expect(drawer.getByRole("heading", { name: "22 connections" })).toBeVisible();
  await drawer.getByLabel("People or projects").fill("Shared colleague\nShared project");
  await drawer.getByRole("button", { name: "Add connections" }).click();
  await expect(drawer.getByRole("heading", { name: "24 connections" })).toBeVisible();
  await drawer.getByRole("button", { name: "Remove examples" }).click();
  await expect(drawer.getByRole("heading", { name: "2 connections" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Friends, 2 connections" })).toBeVisible();
  drawer = await openConnections(page);
  await drawer.getByRole("button", { name: "Remove Shared colleague" }).click();
  await drawer.getByRole("button", { name: "Remove Shared project" }).click();
  await expect(drawer.getByRole("heading", { name: "No connections yet" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Friends", exact: true })).toBeVisible();
});

test.describe("small touch screens", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

  test("fills the viewport and opens a full-width drawer", async ({ page }) => {
    await page.goto("/");
    await paintedStreet(page);
    expect(await page.evaluate(() => {
      const root = document.documentElement;
      return [root.scrollWidth, root.scrollHeight, innerWidth, innerHeight];
    })).toEqual([390, 844, 390, 844]);

    await page.getByRole("button", { name: /^Hobbies,/ }).tap();
    const drawer = page.getByRole("dialog", { name: "Hobbies" });
    await expect(drawer).toBeVisible();
    expect(Math.round((await drawer.boundingBox())!.width)).toBe(390);
    await drawer.getByRole("button", { name: /Close/ }).tap();
    await expect(drawer).toHaveCount(0);
  });
});
