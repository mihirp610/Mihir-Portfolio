import { expect, test, openHome } from "./fixtures";

test.describe("frustrated-user flows @smoke", () => {
  test("experience banners fit the available phone width @mobile", async ({ page }) => {
    const viewportWidth = test.info().project.use.viewport!.width;
    test.skip(
      !test.info().project.use.hasTouch,
      "Responsive banner check applies to touch projects.",
    );
    test.skip(viewportWidth >= 768, "This checks the single-column phone layout.");
    await openHome(page);
    const experience = page.locator("#experience");
    await experience.scrollIntoViewIfNeeded();

    const banners = await experience.locator(".experience-card").evaluateAll((elements) =>
      elements.map((element) => {
        const column = element.parentElement;
        if (!(element instanceof HTMLElement) || !(column instanceof HTMLElement)) {
          throw new Error("Experience banner must be inside a layout column.");
        }
        return {
          cardWidth: element.offsetWidth,
          columnWidth: column.clientWidth,
          right: element.getBoundingClientRect().right,
          pageWidth: document.documentElement.scrollWidth,
          viewportWidth: document.documentElement.clientWidth,
        };
      }),
    );

    expect(banners).toHaveLength(3);
    for (const banner of banners) {
      expect(
        Math.abs(banner.cardWidth - banner.columnWidth),
        `Banner width ${banner.cardWidth}px does not match column width ${banner.columnWidth}px.`,
      ).toBeLessThan(1);
      expect(banner.right).toBeLessThanOrEqual(viewportWidth + 1);
      expect(banner.pageWidth).toBeLessThanOrEqual(banner.viewportWidth + 1);
    }
  });

  test("immersive menu advances through destinations and opens the selected section @mobile", async ({
    page,
  }) => {
    test.skip(!test.info().project.use.hasTouch, "Mobile-menu flow applies to touch projects.");
    test.skip(
      test.info().project.use.viewport!.width >= 768,
      "The landscape touch project uses the desktop navigation breakpoint.",
    );
    await openHome(page);
    const menu = page.getByRole("button", { name: "Menu" });
    await menu.dblclick();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    const dialog = page.getByRole("dialog", { name: "Portfolio navigation" });
    await expect(dialog.getByRole("heading", { name: "About" })).toBeVisible();
    for (const destination of ["Experience", "Projects", "Skills", "Contact"]) {
      await page.keyboard.press("ArrowDown");
      await expect(dialog.getByRole("heading", { name: destination })).toBeVisible();
    }
    await dialog.getByRole("link", { name: "Contact" }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.locator("#contact")).toBeInViewport();
  });

  test("scrolling past the final menu passage returns to the home top @mobile", async ({
    page,
  }) => {
    test.skip(!test.info().project.use.hasTouch, "Mobile-menu flow applies to touch projects.");
    test.skip(
      test.info().project.use.viewport!.width >= 768,
      "The landscape touch project uses the desktop navigation breakpoint.",
    );
    await openHome(page);
    await page.getByRole("button", { name: "Menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Portfolio navigation" });
    const scrollBefore = await page.evaluate(() => window.scrollY);
    const swipeUp = async () => {
      await dialog.evaluate((element) => {
        const start = new Event("touchstart", { bubbles: true });
        Object.defineProperty(start, "touches", { value: [{ clientY: 400 }] });
        element.dispatchEvent(start);

        const end = new Event("touchend", { bubbles: true });
        Object.defineProperty(end, "changedTouches", { value: [{ clientY: 300 }] });
        element.dispatchEvent(end);
      });
    };
    const isWebKit = test.info().project.name.startsWith("webkit");
    if (isWebKit) await swipeUp();
    else await page.mouse.wheel(0, 120);
    await expect(dialog.getByRole("heading", { name: "Experience" })).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(scrollBefore);
    for (let index = 0; index < 3; index += 1) {
      await page.keyboard.press("ArrowDown");
    }
    await expect(dialog.getByRole("heading", { name: "Contact" })).toBeVisible();
    if (isWebKit) await swipeUp();
    else await page.mouse.wheel(0, 120);
    await expect(dialog).toHaveCount(0);
    await expect(page).toHaveURL(/#top$/);
    await expect(page.locator("#top")).toBeInViewport();
  });

  test("contact form blocks invalid entries and gives an honest completion state", async ({
    page,
  }) => {
    await openHome(page);
    await page.locator("#contact").scrollIntoViewIfNeeded();
    const submit = page.getByRole("button", { name: /Send message/i });
    await submit.click();
    await expect(page.getByLabel("Your name")).toBeFocused();
    await page.getByLabel("Your name").fill("محمد 😀 <script>");
    await page.getByLabel("Email address").fill("not-an-email");
    await page.getByLabel("Your message").fill("x".repeat(2000));
    await submit.click();
    await expect(page.getByLabel("Email address")).toBeFocused();
    await page.getByLabel("Email address").fill("person@example.com");
    await submit.click();
    await expect(page.getByRole("button", { name: /Email client opened/i })).toBeDisabled();
    await expect(page.getByRole("status")).toContainText("Email client opened");
  });

  test("projects section shows all work over a decorative tilted image wall", async ({ page }) => {
    await openHome(page);
    const section = page.locator("#projects");
    await section.scrollIntoViewIfNeeded();
    const projects = page.getByRole("region", { name: "projects gallery" });
    await expect(
      projects.getByRole("heading", { name: "Work that speaks for itself." }),
    ).toBeVisible();
    const cards = projects.locator("[data-project-card]");
    await expect(cards).toHaveCount(3);
    await expect(
      cards.nth(0).getByRole("heading", { name: "Equinix SY5 Stage 2 Data Centre" }),
    ).toBeVisible();
    await expect(
      cards.nth(1).getByRole("heading", { name: "Structural Steel – Multi-Residential" }),
    ).toBeVisible();
    await expect(cards.nth(2).getByRole("heading", { name: "Wee Waa High School" })).toBeVisible();
    await expect(projects.locator(".project-wall__art")).toHaveAttribute("aria-hidden", "true");
    await expect(projects.locator(".project-wall__tile img")).not.toHaveCount(0);
  });
});
