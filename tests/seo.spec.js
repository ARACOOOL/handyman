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

test.describe("local service search", () => {
  test.use({ javaScriptEnabled: false });

  test("visitors and search engines get the same coverage without JavaScript", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Handyman & Residential Cleaning in Waukee & the Des Moines Metro/);
    const description = page.locator('meta[name="description"]');
    await expect(description).toHaveAttribute("content", /home repairs.*cleaning.*Waukee.*Des Moines metro/);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", await page.title());
    await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute("content", await page.title());
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", await description.getAttribute("content"));
    await expect(page.locator('meta[name="twitter:description"]')).toHaveAttribute("content", await description.getAttribute("content"));
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    const image = home + "assets/images/handyman-outdoor.webp";
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", image);
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", image);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", home);
    await page.locator('.hero a[href="#service-areas"]').click();
    const list = page.locator("#service-areas dl");
    await expect(list).toBeInViewport();
    await expect(list.locator("dt")).toHaveCount(Object.keys(areas).length);
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    expect(schema["@context"]).toBe("https://schema.org");
    const [business, handyman, cleaning] = schema["@graph"];
    expect(business).toMatchObject({
      "@type": "Organization",
      "@id": home + "#business",
      name: "Lion Home Services",
      areaServed: "Waukee and the Des Moines metro, Iowa",
    });
    expect(business).not.toHaveProperty("address");
    expect(handyman).toMatchObject({
      "@type": "Service",
      serviceType: "Handyman",
      provider: { "@id": business["@id"] },
    });
    expect(cleaning).toMatchObject({
      "@type": "Service",
      serviceType: "Residential Cleaning",
      provider: { "@id": business["@id"] },
      areaServed: "Waukee and the Des Moines metro, Iowa",
    });
    expect(handyman.areaServed).toHaveLength(Object.keys(areas).length);
    for (const [name, codes] of Object.entries(areas)) {
      const row = list.locator("div").filter({ has: page.getByText(name, { exact: true }) });
      await expect(row.locator("dd")).toHaveText(codes.join(", "));
      expect(handyman.areaServed.find((area) => area.name === name)).toMatchObject({
        "@type": "City",
        containedInPlace: { name: "Iowa" },
        geo: { postalCode: codes },
      });
    }
    await page.locator('#service-areas a[href="#quote"]').click();
    await expect(page.locator("#quote")).toBeInViewport();
  });

  test("service links preserve the quote selection and canonical homepage", async ({ page }) => {
    const quoteLinks = [
      ["/?service=mounting#quote", "#service", "mounting"],
      ["/?service=assembly#quote", "#service", "assembly"],
      ["/?service=carpentry#quote", "#service", "carpentry"],
      ["/?cleaning=deep#quote", "#cleaning_type", "deep"],
    ];

    for (const [url, selector, value] of quoteLinks) {
      const response = await page.goto(url);
      expect(response.status()).toBe(200);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", home);
      await expect(page.locator(selector)).toHaveValue(value);
    }
  });

  test("direct index.php requests redirect to the homepage and keep the quote selection", async ({ request, page }) => {
    const landing = await request.get("/", { maxRedirects: 0 });
    expect(landing.status()).toBe(200);

    for (const method of ["GET", "HEAD"]) {
      const alias = await request.fetch("/index.php?service=assembly&source=card", { method, maxRedirects: 0 });
      expect(alias.status()).toBe(301);
      expect(alias.headers()["location"]).toBe("/?service=assembly&source=card");
    }
    const bareAlias = await request.get("/index.php", { maxRedirects: 0 });
    expect(bareAlias.status()).toBe(301);
    expect(bareAlias.headers()["location"]).toBe("/");

    await page.goto("/index.php?cleaning=deep#quote");
    await expect(page).toHaveURL(/\/\?cleaning=deep#quote$/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", home);
    await expect(page.locator("#cleaning_type")).toHaveValue("deep");
  });

  test("Projects and Privacy use clean URLs and preserve old links", async ({ request, page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "View All Projects" })).toHaveAttribute("href", "/projects");
    await expect(page.locator("footer").getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy");

    for (const path of ["/projects", "/privacy"]) {
      const response = await page.goto(path + "?source=card");
      expect(response.status()).toBe(200);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", home + path.slice(1));

      for (const method of ["GET", "HEAD"]) {
        const legacy = await request.fetch(path + ".php?source=card", { method, maxRedirects: 0 });
        expect(legacy.status()).toBe(301);
        expect(legacy.headers()["location"]).toBe(path + "?source=card");
      }
    }
  });

  test("robots references a sitemap listing the homepage, Projects, and Privacy Policy", async ({ request, page }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBe(true);
    expect(await robots.text()).toContain(`Sitemap: ${home}sitemap.xml`);
    const sitemap = await page.goto("/sitemap.xml");
    expect(sitemap.ok()).toBe(true);
    expect(sitemap.headers()["content-type"]).toContain("xml");
    await expect(page.locator("urlset url loc")).toHaveText([home, `${home}projects`, `${home}privacy`]);
  });
});
