import { expect, test, openHome } from "./fixtures";

test("hero restores the original introduction without the particle canvas", async ({ page }) => {
  await openHome(page);

  const hero = page.locator("#top");
  await expect(hero.locator("h1")).toBeVisible();
  await expect(hero).toContainText("Ontario, Canada");
  await expect(hero).toContainText("Hover or focus name to explore roles");
  await expect(page.locator("[data-ux-particle-name]")).toHaveCount(0);
});

test("hero role explorer works with keyboard focus and activation", async ({ page }) => {
  await openHome(page);

  const roleExplorer = page.getByRole("button", { name: /focus or activate to explore/i });
  await roleExplorer.focus();
  await expect(roleExplorer).toContainText("Construction Estimator");

  await roleExplorer.click();
  await expect(roleExplorer).toContainText("Quantity Surveyor");
});

test("hero role explorer remains usable without decorative motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openHome(page);

  const roleExplorer = page.getByRole("button", { name: /focus or activate to explore/i });
  await roleExplorer.focus();
  await expect(roleExplorer).toContainText("Construction Estimator");
  await page.waitForTimeout(500);
  await expect(roleExplorer).toContainText("Construction Estimator");

  await roleExplorer.click();
  await expect(roleExplorer).toContainText("Quantity Surveyor");
});
