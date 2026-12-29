import { expect, test } from "@playwright/test";

test("gallery categories and the local review rating are discoverable on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const requestedPhotos = [];
  page.on("request", (request) => {
    if (request.url().includes("/our-work/")) requestedPhotos.push(request.url());
  });
  await page.goto("/");
  const trust = page.locator("#stats");
  await expect(trust).toContainText("4.9 out of 5 from 16 reviews");
  await expect(trust).not.toContainText(/20\+|25 min|100%/);
  await trust.getByRole("link", { name: "See our work" }).click();
  const preview = page.locator("#our-work");
  await expect(preview.locator(".work-photo")).toHaveCount(3);
  await expect(preview.locator(".work-photo:visible")).toHaveCount(2);
  await expect(preview.locator(".work-photo")).toContainText([
    "LED Fireplace TV Stand Assembly",
    "Bathroom Deep Cleaning",
    "Sectional Sofa and Ottoman Assembly",
  ]);
  requestedPhotos.length = 0;
  await preview.getByRole("link", { name: "View All Projects", exact: true }).click();
  await expect(page).toHaveURL(/\/projects\.php$/);
  await expect(page.getByRole("heading", { level: 1, name: "Projects" })).toBeVisible();
  const gallery = page.locator("#our-work");
  await expect.poll(() => requestedPhotos.some((url) => url.includes("/fireplace-480.webp"))).toBe(true);
  expect(requestedPhotos.some((url) => url.includes("/bathroom-"))).toBe(false);
  await expect(gallery.getByRole("region", { name: "Handyman" }).locator(".work-photo")).toHaveCount(5);
  await expect(gallery.getByRole("region", { name: "Cleaning" }).locator(".work-photo")).toHaveCount(1);
  await page.getByRole("link", { name: "Cleaning", exact: true }).click();
  await expect(page).toHaveURL(/#work-cleaning$/);

  const cards = gallery.locator(".work-photo");
  await expect(cards).toHaveCount(6);
  for (const card of await cards.all()) {
    await expect(card.locator("img")).toHaveAttribute("loading", "lazy");
    await card.scrollIntoViewIfNeeded();
    await expect.poll(() => card.locator("img").evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(card).toHaveAttribute("href", /-1440\.webp$/);
  }

  expect(requestedPhotos.some((url) => url.includes("/bathroom-480.webp"))).toBe(true);
  expect(requestedPhotos.some((url) => url.endsWith("-1440.webp"))).toBe(false);

  const comparison = gallery.getByRole("link", { name: /View photo: Bathroom Deep Cleaning/ });
  await comparison.focus();
  await comparison.press("Enter");
  const dialog = page.getByRole("dialog", { name: /Bathroom Deep Cleaning/ });
  await expect(dialog.getByRole("button", { name: "Close photo" })).toBeFocused();
  await expect.poll(() => dialog.getByRole("img").evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
  const fullSize = dialog.getByRole("link", { name: /Open full-size photo/ });
  await expect(fullSize).toHaveAttribute("href", /bathroom-1440\.webp$/);
  await expect(fullSize).toHaveAttribute("target", "_blank");
  const zoom = dialog.getByRole("button", { name: "Zoom photo" });
  await zoom.click();
  const photoRegion = dialog.getByRole("region", { name: "Scrollable photo" });
  await expect(zoom).toHaveAttribute("aria-pressed", "true");
  await expect(photoRegion).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => photoRegion.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  expect(await photoRegion.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await zoom.click();
  await expect(zoom).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(comparison).toBeFocused();

  await page.route("**/bathroom-1440.webp", (route) => route.abort(), { times: 1 });
  await comparison.click();
  await expect(dialog.getByRole("status")).toContainText("Showing a smaller photo");
  await expect(dialog.getByRole("img")).toBeVisible();
  await page.mouse.click(2, 2);
  await expect(dialog).toBeHidden();
  await expect(comparison).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  const unavailable = /bathroom-(1440|480|960)\.webp$/;
  await page.route(unavailable, (route) => route.abort());
  await comparison.click();
  await expect(dialog.getByRole("status")).toContainText("The photo could not load.");
  const retry = dialog.getByRole("button", { name: "Retry photo" });
  await expect(retry).toBeVisible();
  await page.unroute(unavailable);
  await retry.click();
  await expect(retry).toBeHidden();
  await expect.poll(() => dialog.getByRole("img").evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(comparison).toBeFocused();
});

test("project categories and full-size photos work without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await page.getByRole("link", { name: "View All Projects", exact: true }).click();
    await page.getByRole("link", { name: "Cleaning", exact: true }).click();
    await expect(page).toHaveURL(/projects\.php#work-cleaning$/);
    const photo = page.getByRole("region", { name: "Cleaning" }).getByRole("img");
    await expect.poll(() => photo.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
    const [photoResponse] = await Promise.all([
      page.waitForResponse(/bathroom-1440\.webp$/),
      page.getByRole("link", { name: /View photo: Bathroom Deep Cleaning/ }).click(),
    ]);
    await expect(page).toHaveURL(/bathroom-1440\.webp$/);
    expect(photoResponse.ok()).toBe(true);
  } finally {
    await context.close();
  }
});

test("privacy links preserve the quote draft and work without JavaScript", async ({ page, browser, baseURL }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");
  await page.locator(".hero").getByRole("link", { name: "Request a quote" }).click();
  const quote = page.getByRole("dialog", { name: "Request a quote" });
  await quote.getByLabel("ZIP code").fill("50263");
  const [privacy] = await Promise.all([
    page.waitForEvent("popup"),
    quote.getByRole("link", { name: /Privacy Policy/ }).click(),
  ]);
  await expect(privacy.getByRole("heading", { name: "Privacy Policy", exact: true })).toBeVisible();
  await expect(privacy.getByRole("heading", { name: "Cookies and Google Analytics" })).toBeVisible();
  await expect(privacy.getByRole("link", { name: "the homepage footer" })).toHaveAttribute("href", "/#site-privacy-controls");
  await expect(privacy.getByRole("link", { name: "levhomeservices@gmail.com" })).toHaveAttribute("href", "mailto:levhomeservices@gmail.com");
  expect(await privacy.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await privacy.close();
  await expect(quote.getByLabel("ZIP code")).toHaveValue("50263");

  const noJs = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const plain = await noJs.newPage();
  await plain.goto("/");
  await plain.locator("footer").getByRole("link", { name: "Privacy Policy" }).click();
  await expect(plain).toHaveURL(/\/privacy\.php$/);
  await expect(plain.getByRole("heading", { name: "Privacy Policy", exact: true })).toBeVisible();
  await noJs.close();
});
