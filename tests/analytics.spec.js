import { test, expect } from "@playwright/test";

const measurementId = process.env.GA4_MEASUREMENT_ID;

test("Google Analytics loads after opt-in and stops after consent is withdrawn", async ({ page }) => {
  test.skip(!measurementId, "Requires GA4_MEASUREMENT_ID in the local environment");
  const tagRequests = [];
  await page.route("https://www.googletagmanager.com/**", (route) => {
    tagRequests.push(route.request().url());
    return route.fulfill({ contentType: "application/javascript", body: "" });
  });
  await page.goto("/?contact=synthetic@example.com");
  const notice = page.getByRole("complementary", { name: "Analytics cookies" });
  const settings = page.getByRole("button", { name: "Cookie settings" });
  await expect(notice).toBeVisible();
  expect(tagRequests).toHaveLength(0);

  await notice.getByRole("button", { name: "Decline" }).click();
  await page.reload();
  await expect(notice).toBeHidden();
  expect(tagRequests).toHaveLength(0);

  await settings.click();
  await expect(notice).toBeVisible();
  await expect(notice.getByRole("heading", { name: "Analytics cookies" })).toBeFocused();
  await expect(notice.getByText("Current setting: analytics declined.")).toBeVisible();
  await notice.getByRole("button", { name: "Close settings" }).click();
  await expect(notice).toBeHidden();
  await expect(settings).toBeFocused();
  await settings.click();
  await expect(notice.getByText("Current setting: analytics declined.")).toBeVisible();
  await notice.getByRole("button", { name: "Allow analytics" }).click();
  await expect.poll(() => tagRequests.length).toBe(1);
  expect(new URL(tagRequests[0]).searchParams.get("id")).toBe(measurementId);
  const config = await page.evaluate(() => window.dataLayer.map((event) => Array.from(event)));
  expect(config[0]).toEqual(["consent", "default", {
    analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
  }]);
  expect(config[1]).toMatchObject([
    "set", { page_location: new URL("/", page.url()).href },
  ]);
  expect(config[3]).toEqual(["config", measurementId]);

  await page.reload();
  await expect.poll(() => tagRequests.length).toBe(2);
  await page.evaluate(() => { document.cookie = "_ga=test; Path=/"; });
  await settings.click();
  await expect(notice.getByText("Current setting: analytics allowed.")).toBeVisible();
  await notice.getByRole("button", { name: "Decline" }).click();
  expect(await page.evaluate((id) => window[`ga-disable-${id}`], measurementId)).toBe(true);
  expect((await page.context().cookies()).some((cookie) => cookie.name === "_ga")).toBe(false);
  await page.reload();
  await expect(notice).toBeHidden();
  expect(tagRequests).toHaveLength(2);
});
