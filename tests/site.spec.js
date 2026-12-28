import { test, expect } from "@playwright/test";

const baseURL = process.env.LION_LOCAL_URL ?? "http://localhost:8088";

test("testimonial cards link to Lion Home Services reviews on Thumbtack", async ({ page }) => {
  await page.goto("/#testimonials");
  const url = "https://www.thumbtack.com/ia/waukee/furniture-assembly/lion-home-services/service/592235481551003652#ServicePageReviewsSection";
  const links = page.locator(".testimonial-link");
  await expect(links).toHaveCount(5);
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute("href", url);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
  await expect(page.getByRole("link", { name: "Read all reviews on Thumbtack" })).toHaveAttribute("href", url);
  await expect(page.getByRole("link", { name: "Read all reviews on Thumbtack" })).toHaveAttribute("target", "_blank");
  await links.first().focus();
  await expect(links.first()).toBeFocused();
  await page.context().route("https://www.thumbtack.com/**", (route) => route.fulfill({ status: 200, body: "Thumbtack review destination" }));
  await page.locator(".testimonial-summary").first().scrollIntoViewIfNeeded();
  const card = await page.locator(".testimonial-summary").first().boundingBox();
  const [newTab] = await Promise.all([
    page.waitForEvent("popup"),
    page.mouse.click(card.x + card.width / 2, card.y + card.height / 2),
  ]);
  await expect(newTab).toHaveURL(url);
  await expect(page).toHaveURL(/\/#testimonials$/);
});

test("testimonial carousel supports arrows, keyboard, resize, and all five cards", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#testimonials");
  const track = page.locator("#testimonials-track");
  const previous = page.getByRole("button", { name: "Previous testimonial" });
  const next = page.getByRole("button", { name: "Next testimonial" });
  const status = page.locator(".testimonials-status");
  await expect(track.locator("figure")).toHaveCount(5);
  for (const [width, visible] of [
    [390, 1],
    [768, 2],
    [1440, 3],
  ]) {
    await page.setViewportSize({ width, height: 960 });
    await track.focus();
    await page.keyboard.press("Home");
    await expect(status).toHaveText(`Testimonials 1 to ${visible} of 5`);
    await expect(previous).toBeDisabled();
    await next.click();
    await expect(status).toHaveText(`Testimonials 2 to ${visible + 1} of 5`);
    await previous.click();
    await expect(status).toHaveText(`Testimonials 1 to ${visible} of 5`);
    await track.focus();
    await page.keyboard.press("End");
    await expect(status).toHaveText(`Testimonials ${6 - visible} to 5 of 5`);
    await expect(next).toBeDisabled();
    await page.keyboard.press("ArrowLeft");
    await expect(status).toHaveText(`Testimonials ${5 - visible} to 4 of 5`);
    await page.keyboard.press("ArrowRight");
    await expect(next).toBeDisabled();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});

test("testimonial cards remain scrollable without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto(`${baseURL}/#testimonials`);
  const track = page.locator("#testimonials-track");
  await expect(track.locator("figure")).toHaveCount(5);
  await expect(page.locator(".testimonials-controls")).toBeHidden();
  await track.hover();
  await page.mouse.wheel(3000, 0);
  await expect
    .poll(() =>
      track.evaluate((el) =>
        Math.abs(el.scrollLeft - (el.scrollWidth - el.clientWidth)),
      ),
    )
    .toBeLessThan(2);
  await expect(track.locator("figure").last()).toBeInViewport();
  await context.close();
});

test("desktop renders complete imagery, a compact hero, and a single-line navigation", async ({
  page,
}) => {
  const failures = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400)
      failures.push(`${response.status()} ${response.url()}`);
  });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveTitle(/Lion Home Services/);
  await expect(page.locator("h1")).toHaveText(/^Handyman & Residential Cleaning\s+in Waukee and the Des Moines Metro$/);
  const layout = await page.evaluate(() => {
    const heading = document.querySelector("h1");
    const cta = document.querySelector(".hero .button").getBoundingClientRect();
    const nav = [...document.querySelectorAll(".navigation a")].map(
      (el) => el.getBoundingClientRect().top,
    );
    return {
      overflow: document.documentElement.scrollWidth > innerWidth,
      lines:
        heading.clientHeight / parseFloat(getComputedStyle(heading).lineHeight),
      ctaBottom: cta.bottom,
      nav,
    };
  });
  expect(layout.overflow).toBe(false);
  expect(layout.lines).toBeLessThanOrEqual(5);
  expect(layout.ctaBottom).toBeLessThan(960);
  expect(new Set(layout.nav).size).toBe(1);
  for (const image of await page.locator("img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty("complete", true);
    expect(await image.evaluate((el) => el.naturalWidth)).toBeGreaterThan(0);
  }
  expect(failures).toEqual([]);
});

test("mobile navigation, service selection, FAQs, theme persistence, and no horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.locator(".menu-toggle");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Our services" })
    .click();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await page
    .locator("details")
    .filter({ has: page.locator("summary", { hasText: "Furniture assembly" }) })
    .locator("summary")
    .click();
  await page.locator('[data-service="assembly"]').click();
  await expect(page.getByRole("dialog", { name: "Request a quote" })).toBeVisible();
  await expect(page.locator("#service")).toHaveValue("assembly");
  await page.getByRole("button", { name: "Close quote form" }).click();
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.locator(".faq-item").first().locator("summary").click();
  await expect(page.locator(".faq-item").first()).toHaveAttribute("open", "");
  for (const width of [320, 360, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `overflow at ${width}`,
    ).toBe(true);
  }
});

test("a project is saved with a reference and duplicate submissions are idempotent", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "Handyman" }).check();
  await page.locator("#name").fill("Website QA");
  await page.locator("#email").fill("qa@example.com");
  await page.locator("#zip").fill("10001");
  await page.locator("#service").selectOption("repairs");
  await page
    .locator("#message")
    .fill("Automated verification: adjust an interior door hinge.");
  await page.locator('[name="consent"]').check();
  const csrf = await page.locator('[name="csrf"]').inputValue();
  await page.locator(".form-submit").click();
  await expect(page.locator("#form-success")).toBeVisible();
  const reference = (await page.locator(".reference").textContent()).replace(
    "Reference: ",
    "",
  );
  expect(reference).toMatch(/^LHS-[A-F0-9]{8}$/);
  const duplicate = await page.request.post("/request.php", {
    headers: { Accept: "application/json" },
    form: {
      csrf,
      name: "Website QA",
      email: "qa@example.com",
      phone: "",
      zip: "10001",
      service: "repairs",
      cleaning_type: "deep",
      message: "Automated verification: adjust an interior door hinge.",
      consent: "1",
      website: "",
    },
  });
  expect(duplicate.status()).toBe(200);
  expect((await duplicate.json()).reference).toBe(reference);
  await page.getByRole("link", { name: "Send another request" }).click();
  await expect(page.locator("#quote-form")).toBeVisible();
  await expect(page.locator("#name")).toBeEmpty();
});

test("server rejects missing CSRF, invalid fields, honeypot, and non-POST requests", async ({
  page,
}) => {
  await page.goto("/");
  const csrf = await page.locator('[name="csrf"]').inputValue();
  const rejected = await page.request.post("/request.php", {
    headers: { Accept: "application/json" },
    form: {},
  });
  expect(rejected.status()).toBe(403);
  const invalid = await page.request.post("/request.php", {
    headers: { Accept: "application/json" },
    form: { csrf },
  });
  expect(invalid.status()).toBe(422);
  expect(Object.keys((await invalid.json()).errors)).toEqual(
    expect.arrayContaining([
      "name",
      "email",
      "zip",
      "work_type",
      "consent",
    ]),
  );
  const bot = await page.request.post("/request.php", {
    headers: { Accept: "application/json" },
    form: { csrf, website: "bot" },
  });
  expect(bot.status()).toBe(422);
  expect((await page.request.get("/request.php")).status()).toBe(405);
});

test("network failure retains form data and allows retry", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "Handyman" }).check();
  await page.locator("#name").fill("Website QA");
  await page.locator("#email").fill("qa@example.com");
  await page.locator("#zip").fill("10001");
  await page.locator("#service").selectOption("assembly");
  await page
    .locator("#message")
    .fill("Please assemble a desk and a shelving unit.");
  await page.locator('[name="consent"]').check();
  await page.route("**/request.php", (route) => route.abort());
  await page.locator(".form-submit").click();
  await expect(page.locator("#form-error")).toContainText(
    "Check your connection",
  );
  await expect(page.locator("#name")).toHaveValue("Website QA");
  await expect(page.locator(".form-submit")).toBeEnabled();
});

test("without JavaScript form submits and returns server feedback", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(baseURL);
  await page.getByRole("radio", { name: "Handyman" }).check();
  await page.locator("#name").fill("Website QA no JS");
  await page.locator("#email").fill("qa@example.com");
  await page.locator("#zip").fill("10001");
  await page.locator("#service").selectOption("painting");
  await page
    .locator("#message")
    .fill("Automated verification without JavaScript: patch a wall.");
  await page.locator('[name="consent"]').check();
  await page.locator(".form-submit").click();
  await expect(page).toHaveURL(`${baseURL}/#quote`);
  await expect(page.locator("#form-success")).toBeVisible();
  await context.close();
});

const quotePng = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aC1kAAAAASUVORK5CYII=",
  "base64",
);
const quoteFile = (name, buffer = quotePng) => ({ name, mimeType: "image/png", buffer });

test("cleaning and handyman keep separate quote drafts", async ({ page }) => {
  await page.goto("/");
  const form = page.locator("#quote-form");
  const cleaningType = form.getByLabel("What type of cleaning do you need?");
  await expect(cleaningType).toBeHidden();
  await form.getByRole("radio", { name: "Cleaning" }).check();
  await expect(cleaningType).toBeVisible();
  await expect(cleaningType).toHaveValue("");
  await expect(cleaningType).toHaveAttribute("required", "");
  await expect(cleaningType.locator("option")).toHaveText([
    "Choose a cleaning type",
    "Standard Cleaning",
    "Deep Cleaning",
    "Move-Out Cleaning",
    "Vacation Rental Cleaning",
  ]);
  await cleaningType.selectOption("deep");
  await form.getByLabel("Bedrooms").selectOption("2");
  await form.getByLabel("Bathrooms").selectOption("1");
  await form.locator(".cleaning-extras summary").click();
  await form.getByLabel("Laundry").check();
  await form.getByLabel("Anything else").fill("Cleaning notes");
  await form.getByLabel("Your name").fill("Cleaning customer");
  await form.getByLabel("Photos or screenshots").setInputFiles(quoteFile("cleaning.png"));
  await form.locator('[name="consent"]').check();

  await form.getByRole("radio", { name: "Handyman" }).check();
  await expect(cleaningType).toBeHidden();
  await expect(cleaningType).toBeDisabled();
  await expect(cleaningType).toHaveValue("");
  await expect(form.getByLabel("Anything else")).toHaveValue("");
  await expect(form.getByLabel("Your name")).toHaveValue("");
  await expect(form.locator('[name="consent"]')).not.toBeChecked();
  await expect(form.getByLabel("Photos or screenshots")).toHaveValue("");
  await form.getByLabel("Handyman service").selectOption("repairs");
  await form.getByLabel("Anything else").fill("Handyman notes");
  await form.getByLabel("Photos or screenshots").setInputFiles(quoteFile("repair.png"));

  await form.getByRole("radio", { name: "Cleaning" }).check();
  await expect(cleaningType).toHaveValue("");
  await expect(form.getByLabel("Bedrooms")).toHaveValue("2");
  await expect(form.getByLabel("Laundry")).toBeChecked();
  await expect(form.getByLabel("Anything else")).toHaveValue("Cleaning notes");
  await expect(form.getByLabel("Your name")).toHaveValue("Cleaning customer");
  await expect(form.locator('[name="consent"]')).toBeChecked();
  expect(await form.getByLabel("Photos or screenshots").evaluate((input) => input.files[0].name)).toBe("cleaning.png");
  await page.locator('[data-service="assembly"]').locator('xpath=ancestor::details').locator('summary').click();
  await page.locator('[data-service="assembly"]').click();
  await expect(form.getByLabel("Handyman service")).toHaveValue("assembly");
  await expect(form.getByLabel("Anything else")).toHaveValue("Handyman notes");
  expect(await form.getByLabel("Photos or screenshots").evaluate((input) => input.files[0].name)).toBe("repair.png");
});

test("quote dialog and footer share cleaning selections, notes, and files", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const opener = page.locator(".hero").getByRole("link", { name: "Request a quote" });
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Request a quote" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Request a quote" })).toBeFocused();
  await expect(dialog.getByLabel("Bedrooms")).toBeHidden();
  await dialog.getByRole("radio", { name: "Cleaning" }).check();
  await expect(dialog.getByLabel("Handyman service")).toBeHidden();
  await dialog.getByLabel("What type of cleaning do you need?").selectOption("deep");
  await dialog.getByLabel("Bedrooms").selectOption("0");
  await dialog.getByLabel("Bathrooms").selectOption("1.5");
  await dialog.locator(".cleaning-extras summary").click();
  const extras = dialog.getByRole("group", { name: "Cleaning extras" });
  await expect(extras.locator("label")).toHaveText([
    "Laundry",
    "Fridge cleaning",
    "Oven cleaning",
    "Interior window cleaning",
    "Cleaning a home with pets",
    "Baseboard cleaning",
    "Interior cabinet cleaning",
    "Basement cleaning",
  ]);
  await expect(extras.getByRole("checkbox")).toHaveCount(8);
  await expect(extras.getByRole("checkbox", { checked: true })).toHaveCount(0);
  await dialog.getByRole("combobox", { name: "How often do you need cleaning?" }).selectOption("weekly");
  await dialog.getByLabel("Fridge cleaning").check();
  await dialog.getByLabel("Cleaning a home with pets").check();
  await dialog.getByLabel("Basement cleaning").check();
  await dialog.getByLabel("Anything else").fill("Please use fragrance-free products.");
  await dialog.getByLabel("Photos or screenshots").setInputFiles([
    quoteFile("kitchen.png"),
    quoteFile("bathroom.png"),
  ]);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  const footer = page.locator("#quote-form-home");
  const cleaningType = footer.getByLabel("What type of cleaning do you need?");
  await expect(cleaningType).toHaveValue("deep");
  const frequency = footer.getByRole("combobox", { name: "How often do you need cleaning?" });
  await expect(frequency).toHaveValue("weekly");
  await expect(footer.getByLabel("Bedrooms")).toHaveValue("0");
  await expect(footer.getByLabel("Bathrooms")).toHaveValue("1.5");
  await expect(footer.getByLabel("Fridge cleaning")).toBeChecked();
  await expect(footer.getByLabel("Cleaning a home with pets")).toBeChecked();
  await expect(footer.getByLabel("Basement cleaning")).toBeChecked();
  await expect(footer.getByLabel("Anything else")).toHaveValue("Please use fragrance-free products.");
  expect(await footer.getByLabel("Photos or screenshots").evaluate((input) => input.files.length)).toBe(2);

  await footer.getByLabel("Your name").fill("Website QA cleaning");
  await footer.getByLabel("Email address").fill("qa@example.com");
  await footer.getByLabel("ZIP code").fill("10001");
  await footer.locator('[name="consent"]').check();
  await page.route("**/request.php", (route) => route.abort(), { times: 1 });
  await footer.getByRole("button", { name: "Request a quote" }).click();
  await expect(footer.locator("#form-error")).toContainText("Check your connection");
  await expect(cleaningType).toHaveValue("deep");
  expect(await footer.getByLabel("Photos or screenshots").evaluate((input) => input.files.length)).toBe(2);

  await page.route("**/request.php", (route) => route.fulfill({
    status: 422,
    json: { errors: { cleaning_type: "Choose a cleaning type." } },
  }), { times: 1 });
  await footer.getByRole("button", { name: "Request a quote" }).click();
  await expect(cleaningType).toBeFocused();
  await expect(cleaningType).toHaveAttribute("aria-invalid", "true");
  await expect(footer.locator("#cleaning_type-error")).toHaveText("Choose a cleaning type.");
  await cleaningType.selectOption("standard");
  await expect(frequency).toHaveValue("");
  await frequency.selectOption("every-two-weeks");
  await expect(cleaningType).not.toHaveAttribute("aria-invalid", "true");
  await expect(footer.locator("#cleaning_type-error")).toBeEmpty();
  await footer.getByRole("button", { name: "Request a quote" }).click();
  await expect(footer.locator("#form-success")).toBeVisible();
});

test("cleaning service links preselect the matching type and frequency options", async ({ page, browser }) => {
  await page.goto("/#services");
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const plainPage = await context.newPage();
  const dialog = page.getByRole("dialog");
  const homeOptions = ["Choose a frequency", "One-time", "Weekly", "Every two weeks", "Every four weeks"];
  const rentalOptions = ["Choose a frequency", "After each guest", "On demand", "One-time"];
  const types = [
    ["standard", homeOptions],
    ["deep", homeOptions],
    ["move-out", null],
    ["vacation-rental", rentalOptions],
  ];
  for (const [type, labels] of types) {
    const link = page.locator(`[data-cleaning="${type}"]`);
    const href = await link.getAttribute("href");
    await link.click();
    await expect(dialog.getByRole("radio", { name: "Cleaning" })).toBeChecked();
    await expect(dialog.locator("#cleaning_type")).toHaveValue(type);
    const frequency = dialog.getByRole("combobox", { name: "How often do you need cleaning?" });
    if (labels) {
      await expect(frequency.locator("option")).toHaveText(labels);
      await expect(frequency).toHaveValue("");
      await frequency.selectOption("one-time");
    } else {
      await expect(frequency).toBeHidden();
    }
    await page.keyboard.press("Escape");

    await plainPage.goto(href);
    await expect(plainPage.getByRole("radio", { name: "Cleaning" })).toBeChecked();
    await expect(plainPage.locator("#cleaning_type")).toHaveValue(type);
    const plainFrequency = plainPage.getByRole("combobox", { name: "How often do you need cleaning?" });
    if (labels) await expect(plainFrequency.locator("option")).toHaveText(labels);
    else await expect(plainFrequency).toBeHidden();
  }
  const form = page.locator("#quote-form");
  await form.getByRole("radio", { name: "Handyman" }).check();
  const frequency = form.getByRole("combobox", { name: "How often do you need cleaning?" });
  await expect(frequency).toBeHidden();
  await form.getByRole("radio", { name: "Cleaning" }).check();
  await form.locator("#cleaning_type").selectOption("vacation-rental");
  await expect(frequency).toHaveValue("");
  await context.close();
});

test("ZIP checks cover nearby cities and allow out-of-area quotes", async ({ page }) => {
  await page.goto("/");
  const form = page.locator("#quote-form");
  const zip = form.getByLabel("ZIP code");
  const warning = form.locator("#zip-warning p");
  for (const code of ["50263", "50003", "50322", "50325", "50131", "50266", "50321", "50023-1234", "500"]) {
    await zip.fill(code);
    await expect(warning).toBeHidden();
  }
  await zip.fill("10001");
  await expect(warning).toContainText("We’ll confirm");
  await expect(warning).toBeVisible();
  await form.getByRole("radio", { name: "Cleaning" }).check();
  await expect(zip).toHaveValue("10001");
  await form.locator("#cleaning_type").selectOption("move-out");
  await form.getByLabel("Bedrooms").selectOption("2");
  await form.getByLabel("Bathrooms").selectOption("1");
  await form.getByLabel("Your name").fill("Website QA coverage");
  await form.getByLabel("Email address").fill("qa@example.com");
  await form.locator('[name="consent"]').check();
  await form.getByRole("button", { name: "Request a quote" }).click();
  await expect(page.locator("#form-success")).toBeVisible();
  await expect(page.locator("#zip-success-warning")).toBeVisible();
});

test("cleaning validates both counts, allowed extras, image contents, count, and combined size", async ({ page }) => {
  await page.goto("/");
  const csrf = await page.locator('[name="csrf"]').inputValue();
  const fields = new FormData();
  for (const [name, value] of Object.entries({
    csrf, name: "Website QA validation", email: "qa@example.com", zip: "10001",
    work_type: "cleaning", bedrooms: "2", bathrooms: "1", consent: "1",
  })) fields.append(name, value);
  const post = () => page.request.post("/request.php", {
    headers: { Accept: "application/json" },
    multipart: fields,
  });
  let response = await post();
  expect(response.status()).toBe(422);
  expect((await response.json()).errors.cleaning_type).toBe("Choose a cleaning type.");

  fields.set("cleaning_type", "unknown");
  fields.set("bedrooms", "200");
  fields.set("bathrooms", "1.75");
  fields.set("addons[]", "unknown");
  fields.append("attachments[]", new File(["Not an image"], "fake.png", { type: "image/png" }));
  response = await post();
  expect(response.status()).toBe(422);
  expect(Object.keys((await response.json()).errors)).toEqual(
    expect.arrayContaining(["cleaning_type", "bedrooms", "bathrooms", "addons", "attachments"]),
  );

  fields.set("cleaning_type", "deep");
  fields.set("cleaning_frequency[home]", "after-each-guest");
  fields.set("bedrooms", "2");
  fields.set("bathrooms", "1");
  fields.delete("addons[]");
  fields.delete("attachments[]");
  response = await post();
  expect(response.status()).toBe(422);
  expect((await response.json()).errors.cleaning_frequency).toBe("Choose how often you need cleaning.");

  fields.set("cleaning_frequency[home]", "one-time");
  for (let i = 0; i < 6; i++) {
    fields.append("attachments[]", new File([quotePng], `image-${i}.png`, { type: "image/png" }));
  }
  response = await post();
  expect(response.status()).toBe(422);
  expect((await response.json()).errors.attachments).toContain("up to 5");

  fields.delete("attachments[]");
  const biggerPng = Buffer.concat([quotePng, Buffer.alloc(5_000_000)]);
  for (const name of ["first.png", "second.png"]) {
    fields.append("attachments[]", new File([biggerPng], name, { type: "image/png" }));
  }
  response = await post();
  expect(response.status()).toBe(422);
  expect((await response.json()).errors.attachments).toContain("10 MB");
});

test("cleaning details clear when their service no longer applies", async ({ page }) => {
  await page.goto("/?cleaning=vacation-rental#quote");
  const form = page.locator("#quote-form");
  const type = form.locator("#cleaning_type");
  const size = form.getByLabel("Home size");
  const date = form.getByLabel("Preferred cleaning date");
  const flexible = form.getByLabel("I can be flexible on the date");
  const checkout = form.getByLabel("Guest check-out time");
  const checkin = form.getByLabel("Guest check-in time");
  await size.fill("1800");
  await date.fill("2027-03-02");
  await flexible.check();
  await checkout.fill("10:00");
  await checkin.fill("15:00");
  await type.selectOption("move-out");
  await expect(checkout).toBeHidden();
  await expect(checkout).toBeDisabled();
  await expect(checkout).toHaveValue("");
  await expect(checkin).toHaveValue("");
  await expect(size).toHaveValue("1800");
  await type.selectOption("vacation-rental");
  await expect(checkin).toBeVisible();
  await expect(checkin).toBeEnabled();
  await expect(checkin).toHaveValue("");
  await checkin.fill("15:00");
  await form.getByRole("radio", { name: "Handyman" }).check();
  await expect(size).toBeHidden();
  await expect(date).toBeDisabled();
  await expect(flexible).toBeDisabled();
  expect(await form.evaluate((element) => [...new FormData(element).keys()])).not.toContain("home_square_feet");
  expect(await form.evaluate((element) => [...new FormData(element).keys()])).not.toContain("rental_checkin_time");
  await form.getByRole("radio", { name: "Cleaning" }).check();
  await type.selectOption("vacation-rental");
  await expect(size).toHaveValue("");
  await expect(date).toHaveValue("");
  await expect(flexible).not.toBeChecked();
  await expect(checkin).toHaveValue("");
});

test("the server validates applicable cleaning details and discards unrelated values", async ({ page }) => {
  await page.goto("/");
  const csrf = await page.locator('[name="csrf"]').inputValue();
  const fields = new FormData();
  for (const [name, value] of Object.entries({
    csrf, work_type: "cleaning", cleaning_type: "vacation-rental", bedrooms: "2", bathrooms: "1",
    "cleaning_frequency[rental]": "one-time", name: "Website QA details", email: "qa@example.com", zip: "50263",
    consent: "1", home_square_feet: "2.5", preferred_cleaning_date: "2027-02-29", cleaning_date_flexible: "maybe",
    rental_checkout_time: "24:00", rental_checkin_time: "15:60",
  })) fields.set(name, value);
  const post = () => page.request.post("/request.php", {
    headers: { Accept: "application/json" },
    multipart: fields,
  });
  const optional = ["home_square_feet", "preferred_cleaning_date", "cleaning_date_flexible", "rental_checkout_time", "rental_checkin_time"];
  let response = await post();
  expect(response.status()).toBe(422);
  expect(Object.keys((await response.json()).errors)).toEqual(optional);

  fields.set("cleaning_type", "move-out");
  response = await post();
  expect(response.status()).toBe(422);
  expect(Object.keys((await response.json()).errors)).toEqual(optional.slice(0, 3));

  fields.set("work_type", "handyman");
  fields.set("service", "repairs");
  fields.set("message", "Synthetic check for irrelevant cleaning fields");
  response = await post();
  expect(response.status()).toBe(201);
  const { reference } = await response.json();
  for (const field of optional) fields.delete(field);
  response = await post();
  expect(response.status()).toBe(200);
  expect((await response.json()).reference).toBe(reference);
});

test("without JavaScript a cleaning request keeps its details after validation", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${baseURL}/#quote`);
  const form = page.locator("#quote-form");
  const cleaningType = form.getByLabel("What type of cleaning do you need?");
  await form.getByRole("radio", { name: "Handyman" }).check();
  await expect(cleaningType).toBeHidden();
  await expect(form.getByLabel("Bedrooms")).toBeHidden();
  await form.getByRole("radio", { name: "Cleaning" }).check();
  await expect(form.getByLabel("Handyman service")).toBeHidden();
  await cleaningType.selectOption("vacation-rental");
  const frequency = form.getByRole("combobox", { name: "How often do you need cleaning?" });
  await frequency.selectOption("after-each-guest");
  await form.getByLabel("Bedrooms").selectOption("0");
  await form.getByLabel("Home size").fill("1800");
  await form.getByLabel("Preferred cleaning date").fill("2027-03-02");
  await form.getByLabel("I can be flexible on the date").check();
  await form.getByLabel("Guest check-out time").fill("10:00");
  await form.getByLabel("Guest check-in time").fill("15:00");
  await form.locator(".cleaning-extras summary").click();
  await form.getByLabel("Baseboard cleaning").check();
  await form.getByLabel("Your name").fill("Website QA cleaning no JS");
  await form.getByLabel("Email address").fill("qa@example.com");
  await form.getByLabel("ZIP code").fill("10001");
  await form.getByLabel("Photos or screenshots").setInputFiles(quoteFile("kitchen.png"));
  await form.locator('[name="consent"]').check();
  const submit = form.getByRole("button", { name: "Request a quote" });
  await submit.click();
  await expect(form.locator("#bathrooms-error")).toHaveText("Choose the number of bathrooms.");
  await expect(form.locator("#attachments-help")).toContainText("Please select your photos again.");
  await expect(form.getByRole("radio", { name: "Cleaning" })).toBeChecked();
  await expect(cleaningType).toHaveValue("vacation-rental");
  await expect(frequency).toHaveValue("after-each-guest");
  await expect(form.getByLabel("Bedrooms")).toHaveValue("0");
  await expect(form.getByLabel("Home size")).toHaveValue("1800");
  await expect(form.getByLabel("Preferred cleaning date")).toHaveValue("2027-03-02");
  await expect(form.getByLabel("I can be flexible on the date")).toBeChecked();
  await expect(form.getByLabel("Guest check-out time")).toHaveValue("10:00");
  await expect(form.getByLabel("Guest check-in time")).toHaveValue("15:00");
  await expect(form.getByLabel("Baseboard cleaning")).toBeChecked();
  await expect(form.getByLabel("Your name")).toHaveValue("Website QA cleaning no JS");

  await form.getByLabel("Bathrooms").selectOption("0.5");
  await form.getByLabel("Photos or screenshots").setInputFiles({
    name: "corrupt.heic", mimeType: "image/heic", buffer: Buffer.from("Not an image"),
  });
  await submit.click();
  await expect(form.locator("#attachments-error")).toContainText("Choose a readable");
  await expect(form.getByLabel("Bathrooms")).toHaveValue("0.5");
  await expect(form.getByLabel("Baseboard cleaning")).toBeChecked();
  await expect(form.locator('[name="consent"]')).toBeChecked();
  await form.getByLabel("Photos or screenshots").setInputFiles(quoteFile("kitchen.png"));
  await submit.click();
  await expect(page.locator("#form-success")).toBeVisible();
  await expect(page.locator("#zip-success-warning")).toContainText("We’ll confirm");
  await context.close();
});

test("system dark mode and reduced motion work without a stored preference", async ({
  browser,
}) => {
  const context = await browser.newContext({
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto(baseURL);
  await expect(
    page.getByRole("button", { name: "Switch to light mode" }),
  ).toBeVisible();
  expect(
    await page
      .locator("body")
      .evaluate((el) => getComputedStyle(el).backgroundColor),
  ).toBe("rgb(27, 33, 29)");
  expect(
    await page
      .locator(".hero-copy")
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
  expect(await page.locator(".is-pending").count()).toBe(0);
  await context.close();
});
