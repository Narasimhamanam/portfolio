import { test, expect } from "@playwright/test";
test("portfolio actions and project details", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("Narasimha");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  await page.screenshot({ path: "test-results/" + info.project.name + ".png" });
  await expect(page.locator("article")).toHaveCount(6);
  await page.getByText("View projects").click();
  await expect(page.locator("nav [aria-current]")).toHaveAttribute(
    "href",
    "#projects",
  );
  await page.getByRole("button", { name: "Gen AI", exact: true }).click();
  await expect(page.locator("article")).toHaveCount(2);
  await page.getByRole("button", { name: "Simha AI" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Code")).toHaveAttribute(
    "href",
    "https://github.com/Narasimhamanam/simha-ai",
  );
  await expect(dialog.getByText("Live demo")).toHaveAttribute(
    "href",
    "https://simha-ai-frontend-production.onrender.com/",
  );
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  expect(errors).toEqual([]);
});
test("reduced motion, navigation history and old URLs", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/play");
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await expect(page).toHaveURL(/#projects$/);
  await page.getByRole("link", { name: "Skills", exact: true }).click();
  await expect(page).toHaveURL(/#skills$/);
  await page.goBack();
  await expect(page).toHaveURL(/#projects$/);
  await page.goForward();
  await expect(page).toHaveURL(/#skills$/);
  await page.goto("/myworks");
  await expect(page.getByText("Selected projects")).toBeInViewport();
});
test("images and layout", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await Promise.all(
      [...document.images].map((img) => {
        img.loading = "eager";
        return img.decode();
      }),
    );
  });
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});
test("email copy", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/#contact");
  await page.getByRole("button", { name: "Copy" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toEqual(
    "narasimhamanam6014@gmail.com",
  );
});
test("résumé download is a PDF", async ({ page, request }) => {
  await page.goto("/");
  const link = page.getByRole("link", { name: "Download resume" }).first();
  await expect(link).toHaveAttribute("download", "");
  const file = await request.get((await link.getAttribute("href"))!);
  expect(file.ok()).toBeTruthy();
  expect((await file.body()).subarray(0, 5).toString()).toBe("%PDF-");
});
test("research disclosures, demos and keyboard focus", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/myworks");
  const cards = page.locator("article");
  await expect(cards.getByText("Live demo")).toHaveCount(2);
  await expect(cards.first()).toContainText("For research use only");
  await expect(cards.nth(2)).toContainText("simulated probabilities");
  await expect(cards.nth(2)).toContainText(
    "Flask inference endpoint is separate",
  );
  for (const card of await cards.all()) {
    const button = card.getByRole("button");
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(button).toBeFocused();
  }
  await expect(page.locator("#about li")).toHaveCount(6);
});
test("without WebGL, content and fallback remain available", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: () => null,
    });
  });
  await page.goto("/");
  await expect(page.locator(".fallback")).toBeVisible();
  await page.getByRole("button", { name: "Pause aurora" }).click();
  await expect(
    page.getByRole("button", { name: "Pause aurora" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("article")).toHaveCount(6);
});
test("portrait forms, dissolves into an undistorted core and reverses", async ({
  page,
}) => {
  await page.goto("/#about");
  const image = page.locator(".portrait img");
  const track = page.locator(".portrait-track");
  const scrollToStage = async (top: number) => {
    await track.evaluate(
      (el, y) => window.scrollBy(0, el.getBoundingClientRect().top - y),
      top,
    );
  };
  await scrollToStage(100);
  await expect(image).toHaveCSS("clip-path", "inset(0px 0px 0%)");
  await scrollToStage(-350);
  await expect(image).toHaveCSS("clip-path", "inset(0px 0px 100%)");
  const stats = await page
    .locator(".portrait canvas")
    .evaluate((node: HTMLCanvasElement) => {
      const { width, height } = node;
      return [
        Math.abs(width * 1.25 - height) <= 0.5,
        node.getContext("2d")!.getImageData(width / 2, height / 2, 1, 1)
          .data[3] > 0,
      ];
    });
  expect(stats).toEqual([true, true]);
  await scrollToStage(100);
  await expect(image).toHaveCSS("clip-path", "inset(0px 0px 0%)");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(image).toHaveCSS("clip-path", "none");
});
