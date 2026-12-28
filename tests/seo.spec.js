import { test, expect } from "@playwright/test";

const home = "https://lionhs.co/";
const areas = {
  Adel: ["50003"],
  Ankeny: ["50021", "50023"],
  Clive: ["50325"],
  "Des Moines": [
    "50309", "50310", "50311", "50312", "50313", "50314",
    "50315", "50316", "50317", "50320", "50321",
  ],
  Johnston: ["50131"],
  Urbandale: ["50322", "50323"],
  Waukee: ["50263"],
  "West Des Moines": ["50265", "50266"],
};

test.describe("local handyman search", () => {
  test.use({ javaScriptEnabled: false });

  test("visitors and search engines get the same coverage without JavaScript", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Handyman in Des Moines .*Ankeny, IA/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /West Des Moines.*Waukee/);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", home);
    await page.locator('.hero a[href="#service-areas"]').click();
    const list = page.locator("#service-areas dl");
    await expect(list).toBeInViewport();
    await expect(list.locator("dt")).toHaveCount(Object.keys(areas).length);
    const service = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    expect(service["@type"]).toBe("Service");
    expect(service.provider.name).toBe("Lion Home Services");
    expect(service.areaServed).toHaveLength(Object.keys(areas).length);
    for (const [name, codes] of Object.entries(areas)) {
      const row = list.locator("div").filter({ has: page.getByText(name, { exact: true }) });
      await expect(row.locator("dd")).toHaveText(codes.join(", "));
      expect(service.areaServed.find((area) => area.name === name)).toMatchObject({
        "@type": "City",
        containedInPlace: { name: "Iowa" },
        geo: { postalCode: codes },
      });
    }
    await page.locator('#service-areas a[href="#quote"]').click();
    await expect(page.locator("#quote")).toBeInViewport();
  });

  test("service links preserve the quote selection and canonical homepage", async ({ page }) => {
    for (const url of ["/", "/?service=assembly#quote"]) {
      await page.goto(url);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", home);
    }
    await expect(page.locator("#service")).toHaveValue("assembly");
  });

  test("robots references a sitemap listing only the public homepage", async ({ request, page }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBe(true);
    expect(await robots.text()).toContain(`Sitemap: ${home}sitemap.xml`);
    const sitemap = await page.goto("/sitemap.xml");
    expect(sitemap.ok()).toBe(true);
    expect(sitemap.headers()["content-type"]).toContain("xml");
    await expect(page.locator("urlset url loc")).toHaveText([home]);
  });
});
