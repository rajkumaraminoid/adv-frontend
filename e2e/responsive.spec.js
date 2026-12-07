import { test, expect } from "@playwright/test";

const WIDTHS = [360, 768, 1024, 1440, 1920];
const ROUTES = ["/", "/cases", "/hearing-diary", "/tasks", "/connections"];

for (const width of WIDTHS) {
  test(`no horizontal page scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/login");
    await page.waitForLoadState("networkidle");

    const loginOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(loginOverflow, `Horizontal overflow on /login at ${width}px`).toBe(false);

    await page.getByLabel("Email").fill("admin@lexandmarx.in");
    await page.getByLabel("Password").fill("ChangeMe@123");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL("**/");

    for (const route of ROUTES) {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow, `Horizontal overflow on ${route} at ${width}px`).toBe(false);
    }
  });
}
