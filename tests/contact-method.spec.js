import { expect, test } from "@playwright/test";

test("header and footer offer direct contact at narrow and wide sizes", async ({ page }) => {
  for (const width of [320, 390, 778, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    for (const section of [page.getByRole("banner"), page.getByRole("contentinfo")]) {
      const contact = section.getByRole("group", { name: "Contact Lion Home Services" });
      for (const [label, href] of [
        ["Call us", "tel:+15158226776"],
        ["Text us", "sms:+15158226776"],
        ["levhomeservices@gmail.com", "mailto:levhomeservices@gmail.com"],
      ]) {
        const link = contact.getByRole("link", { name: label, exact: true });
        await expect(link).toHaveAttribute("href", href);
        await expect(link).toBeVisible();
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test("only the selected contact field is required and service drafts remember the choice", async ({ page }) => {
  await page.goto("/");
  const form = page.locator("#quote-form");
  const method = form.getByLabel("Preferred contact method");
  const email = form.getByLabel("Email address");
  const phone = form.getByLabel("Phone number");

  await expect(method).toHaveValue("email");
  await expect(email).toHaveAttribute("required", "");
  await expect(phone).toBeHidden();
  await form.getByRole("radio", { name: "Handyman" }).check();
  await method.selectOption("text");
  await expect(email).toBeHidden();
  await expect(email).toBeDisabled();
  await expect(phone).toHaveAttribute("required", "");
  await phone.fill("515-555-0134");

  await form.getByRole("radio", { name: "Cleaning" }).check();
  await expect(method).toHaveValue("email");
  await email.fill("qa@example.com");
  await form.getByRole("radio", { name: "Handyman" }).check();
  await expect(method).toHaveValue("text");
  await expect(phone).toHaveValue("515-555-0134");
  await form.getByRole("radio", { name: "Cleaning" }).check();
  await expect(email).toHaveValue("qa@example.com");
});

test("server requires the matching contact and excludes submitted values from JSON errors", async ({ page }) => {
  await page.goto("/");
  const csrf = await page.locator('[name="csrf"]').inputValue();
  const submit = (contact) => page.request.post("/request.php", {
    headers: { Accept: "application/json" },
    form: {
      csrf,
      name: "Website QA contact validation",
      zip: "50263",
      work_type: "handyman",
      service: "repairs",
      message: "Automated verification of contact methods.",
      consent: "1",
      ...contact,
    },
  });

  for (const [contact, error] of [
    [{ contact_method: "call" }, "contact_method"],
    [{ contact_method: "text", email: "qa@example.com" }, "phone"],
    [{ contact_method: "email", phone: "515-555-0134" }, "email"],
  ]) {
    const response = await submit(contact);
    expect(response.status()).toBe(422);
    const result = await response.json();
    expect(Object.keys(result.errors)).toEqual([error]);
    expect(result).not.toHaveProperty("old");
  }

  const textContact = { contact_method: "text", phone: "515-555-0134" };
  const saved = await submit(textContact);
  expect(saved.status()).toBe(201);
  const retry = await submit({ ...textContact, email: "ignored@example.com" });
  expect(retry.status()).toBe(200);
  expect((await retry.json()).reference).toBe((await saved.json()).reference);

  const email = await submit({ contact_method: "email", email: "qa@example.com" });
  expect(email.status()).toBe(201);
  const legacy = await submit({ email: "qa@example.com" });
  expect(legacy.status()).toBe(200);
  expect((await legacy.json()).reference).toBe((await email.json()).reference);
});

test.describe("text quotes without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("returns to the selected contact field and saves a valid request", async ({ page }) => {
    await page.goto("/?service=repairs#quote");
    const form = page.locator("#quote-form");
    await form.getByLabel("Your name").fill("Website QA contact no JS");
    await form.getByLabel("ZIP code").fill("50263");
    await form.getByLabel("Anything else").fill("Automated check for a text quote without JavaScript.");
    await form.getByLabel("Preferred contact method").selectOption("text");
    await expect(form.getByLabel("Email address")).toBeHidden();
    await form.getByRole("checkbox", { name: /may contact me/ }).check();
    await form.getByRole("button", { name: "Request a quote" }).click();
    await expect(form.getByLabel("Preferred contact method")).toHaveValue("text");
    await expect(form.getByLabel("Your name")).toHaveValue("Website QA contact no JS");
    await expect(form.getByText("Enter a valid phone number.")).toBeVisible();
    await form.getByLabel("Phone number").fill("515-555-0134");
    await form.getByRole("button", { name: "Request a quote" }).click();
    await expect(page.locator("#form-success")).toBeVisible();
  });
});
