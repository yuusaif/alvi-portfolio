import { expect, test } from "@playwright/test";

test("serves the CV directly and returns a 404 for missing pages", async ({ page }) => {
  const cv = await page.goto("/cv");
  expect(cv?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Saif Alvi" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Saif Alvi" })).toBeVisible();

  const missing = await page.goto("/page-that-does-not-exist");
  expect(missing?.status()).toBe(404);
});

test("serves promenade assets with the intended cache policy", async ({ request }) => {
  const asset = await request.get("/afterglow/scene/dhaka.webp");
  expect(asset.status()).toBe(200);
  expect(asset.headers()["cache-control"]).toBe("public, max-age=86400, stale-while-revalidate=604800");
});
