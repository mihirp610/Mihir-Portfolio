import { expect, test, openHome } from "./fixtures";

test("hero restores the original introduction without the particle canvas", async ({ page }) => {
  await openHome(page);

  const hero = page.locator("#top");
  await expect(hero.locator("h1")).toBeVisible();
  await expect(hero).toContainText("Ontario, Canada");
  await expect(hero).toContainText("Hover name to explore roles");
  await expect(page.locator("[data-ux-particle-name]")).toHaveCount(0);
});
