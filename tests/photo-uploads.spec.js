import { readFileSync } from "node:fs";
import { chromium, devices, expect, test, webkit } from "@playwright/test";

const heic = readFileSync(new URL("./fixtures/quote-synthetic.heic", import.meta.url));

for (const [device, browserType, extension, contentType] of [
  ["iPhone 13", webkit, "HEIC", "image/heic"],
  ["Pixel 7", chromium, "heif", "application/octet-stream"],
]) {
  test(`${device} keeps the quote after a failed photo and accepts a valid HEIF photo`, async ({ baseURL }) => {
    const browser = await browserType.launch();
    try {
      const page = await browser.newPage({ ...devices[device], baseURL });
      await page.goto("/#quote");
      const form = page.locator("#quote-form");
      const photos = form.getByLabel("Photos or screenshots");
      const submit = form.getByRole("button", { name: "Request a quote" });
      const name = form.getByLabel("Your name");
      const email = form.getByLabel("Email address");
      const phone = form.getByLabel("Phone number");
      const zip = form.getByLabel("ZIP code");
      const message = form.locator('[name="message"]');
      const consent = form.locator('[name="consent"]');
      const service = form.getByLabel("Handyman service");
      await form.getByRole("radio", { name: "Handyman" }).check();
      await service.selectOption("repairs");
      await name.fill(`Website QA ${device}`);
      await form.getByLabel("Preferred contact method").selectOption("text");
      await phone.fill("515-555-0100");
      await zip.fill("50263");
      await message.fill("A synthetic mobile photo upload test.");
      await consent.check();

      await photos.setInputFiles({ name: "broken.heic", mimeType: "image/heic", buffer: heic.subarray(0, 48) });
      await submit.click();
      await expect(form.locator("#attachments-error")).toContainText("couldn’t read that HEIC or HEIF photo");
      await expect(photos).toBeFocused();
      await expect(name).toHaveValue(`Website QA ${device}`);
      await expect(email).toBeHidden();
      await expect(phone).toHaveValue("515-555-0100");
      await expect(zip).toHaveValue("50263");
      await expect(service).toHaveValue("repairs");
      await expect(message).toHaveValue("A synthetic mobile photo upload test.");
      await expect(consent).toBeChecked();

      await photos.setInputFiles({ name: `phone-photo.${extension}`, mimeType: contentType, buffer: heic });
      await page.route("**/request.php", (route) => route.fulfill({ status: 413, body: "Body too large" }), { times: 1 });
      await submit.click();
      await expect(form.locator("#attachments-error")).toContainText("Try fewer or smaller photos");
      expect(await photos.evaluate((element) => element.files.length)).toBe(1);
      await expect(message).toHaveValue("A synthetic mobile photo upload test.");

      const multipart = await form.evaluate(async (element) => {
        const response = await fetch(element.action, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(element),
        });
        return { status: response.status, body: await response.json() };
      });
      expect(multipart.status, JSON.stringify(multipart.body)).toBe(201);
      const duplicate = page.waitForResponse((response) => response.url().endsWith("/request.php"));
      await submit.click();
      expect((await duplicate).status()).toBe(200);
      await expect(page.locator("#form-success .reference")).toContainText(multipart.body.reference);
    } finally {
      await browser.close();
    }
  });
}
