# Lion Home Services

A responsive handyman website built with **PHP 8.5, Docker, HTML, CSS, and plain JavaScript**. No frontend framework or build step is required to run it.

## Run locally

```sh
docker compose up -d --build
```

Open [http://localhost:8088](http://localhost:8088). Docker supplies PHP and Apache; PHP does not need to be installed on your computer.

To stop the site:

```sh
docker compose down
```

Requests remain in the Docker volume when the container stops. `docker compose down -v` deletes that volume and its saved requests.

## Edit the business details

```sh
cp .env.example .env
```

Set `BUSINESS_EMAIL` and `BUSINESS_PHONE`, then run `docker compose up -d` to load them. Leave values blank to omit them. Setting an email displays the contact address and does not enable outgoing email. The optional `SERVICE_AREA` label defaults to “Waukee and the Des Moines metro” in the coverage introduction.

### Local search and handyman coverage

Edit `HANDYMAN_AREAS` in `app/seo.php` to change the cities and ZIP codes shown at `/#service-areas` and in the structured data for search engines. Review the homepage wording and search metadata when coverage changes. The quote form uses the same ZIP list for its coverage advisory. Other ZIP codes can still be submitted and require manual coverage confirmation.

The canonical URL identifies `https://lionhs.co/` as the main page even when a service is preselected. Keep it in sync with `public/robots.txt` and `public/sitemap.xml`. After deployment, check both files through the public domain and submit the sitemap in Google Search Console. Run `npm test -- tests/seo.spec.js` against the local app to check coverage and indexing hints.

Set `FACEBOOK_URL` and `INSTAGRAM_URL` to the business's full HTTPS profile URLs, then run `docker compose up -d`. Footer icons link to those profiles in a new tab. With no valid profile URL, the icons remain visible with a "profile link coming soon" label and do not navigate anywhere.

The testimonial carousel in `public/index.php` summarizes five reviews Thumbtack marks as “Hired on Thumbtack.” It links to the original reviews and displays the public reviewer names and individual star ratings. The carousel supports arrow buttons, keyboard navigation, and native touch scrolling. It respects reduced motion and remains scrollable without JavaScript.

- `app/quote.php`: handyman services, room counts, cleaning options, and upload validation.
- `public/index.php`: page content, FAQs, and form.
- `public/assets/site.css`: layout, green accent, light/dark tokens, and responsive rules.
- `public/assets/site.js`: theme switch, mobile menu, service selection, scroll reveals, and form feedback.
- `public/request.php`: quote validation and private storage.
- `app/notify-quotes.php`: sends saved quote notifications with attachments when email is configured.

The running Compose setup mounts `public/` and `app/`, so edits appear when you refresh. After changing Docker or Apache configuration, rebuild with `docker compose up -d --build`.

## What works

- Responsive desktop/mobile layouts and accessible navigation.
- Light and dark themes, following the system preference until manually changed.
- Expandable service details and FAQs.
- One quote form at the bottom of the page, also opened in a dialog by the quote buttons. Handyman and residential cleaning links preselect the matching service or cleaning type.
- Cleaning requests collect a required cleaning type, bedroom and bathroom counts, optional extras, and notes. Standard, Deep, and Vacation Rental Cleaning also require a frequency. The quote email includes the type and applicable frequency. Both cleaning and handyman requests accept up to five JPG, PNG, or WebP images with a combined limit of 10 MB.
- With JavaScript enabled, cleaning and handyman requests keep separate drafts while the page is open, including contact details and selected photos. Switching back restores that service's entries. Switching to handyman clears the cleaning type.
- Server-side validation, session CSRF protection, consent checkbox, honeypot, per-session throttling, and duplicate detection.
- Persistent quote requests with a reference number, clear success/error states, and protection against losing form details after a network failure.
- Form submission and service disclosures also work without JavaScript.
- Self-hosted Manrope fonts, Phosphor icons, and optimized WebP images. Optional Google Analytics loads after a visitor allows analytics cookies.

## Google Analytics

Set `GA4_MEASUREMENT_ID` in the private `.env` and recreate the web container to enable the public site's analytics preferences. Lion Home Services uses `G-1VK319P0T0`. Visitors can change their choice in Cookie settings in the footer. The Google tag loads only after opt-in, advertising consent stays denied, and page and referrer details omit URL query strings. The site does not pass quote form contents to the tag. The static design preview strips the analytics interface and script.

## Read submitted requests

Requests are stored privately outside the web root at `/var/lib/lion/requests/requests.jsonl` inside the named Docker volume. Each line is one JSON record. Uploaded images are in a directory named after the request reference in the same volume. Back up the entire volume to include both requests and images. View requests locally:

```sh
docker compose exec web cat /var/lib/lion/requests/requests.jsonl
```

There is no public inbox or admin route. With no quote email configured, requests are saved locally and the form confirms that they were saved.

## Enable quote emails

The app can send new requests through the [Resend Email API](https://resend.com/docs/api-reference/emails/send-email). Verify your sending domain in Resend, then add the following settings to the private `.env` file.

| Setting | Value |
| --- | --- |
| `QUOTE_EMAIL_TO` | The single inbox where quote requests should arrive |
| `QUOTE_EMAIL_FROM` | A sender address on your verified sending domain |
| `RESEND_API_KEY` | A Resend API key with permission to send email |

Run `docker compose up -d` to apply the settings. Submit a test quote with images and check the inbox, attachments, and reply address. The recipient is private and independent of the website’s public `BUSINESS_EMAIL`.

The notifications service checks for saved requests about once a minute. Customers receive a reference as soon as the site saves the request and images. The business notification goes out separately and uses the customer’s address for replies. If the provider is unavailable, delivery is retried. Check `docker compose logs notifications` for acceptance or pending status. Provider acceptance can be checked against actual delivery in the Resend dashboard. Requests received before a recipient was configured are available in storage for manual follow-up.

The initial services are suggestions, not verified business capabilities. The hero uses a single AI-edited outdoor portrait based on the user's photographs, with an illustrative house setting. Supporting photography is also illustrative, not a portfolio of completed Lion jobs. The owner supplied the figures for happy customers, average small repair time, and owner operation. The Thumbtack rating is a snapshot of the profile on November 19, 2026 (4.9 out of 5 from 13 reviews). Update these figures in `public/index.php` as the business grows.

## Development checks

Node is needed only for asset updates and browser checks:

```sh
npm ci
npx playwright install chromium
npm test
npm run audit
```

Start Docker first. Tests use `http://localhost:8088` and create clearly named `Website QA` requests with `qa@example.com` in the local request store. The Lighthouse report is saved to `reports/lighthouse.html`.

If updating dependency versions, refresh the copied public assets with `npm run assets`. Font and icon licenses are included alongside their public assets. Image generation prompts and source notes are in `docs/imagery.md`.

## Hosting

The Docker image includes the application and public assets. The provided Compose configuration binds to localhost for development. A public deployment of the PHP application needs HTTPS, a persistent request volume and backups, real business details, and an inbox/notification integration. Throttling currently limits each browser session to five accepted requests per hour; use proxy-level rate limiting for a public service.

The `lionhs.co` server runs the application from `/opt/lion-home-services` with Docker Compose, behind Nginx and a Let's Encrypt certificate. Nginx handles HTTPS, redirects HTTP, and limits quote submissions. Apache recognizes the HTTPS header set by the server's proxy so PHP marks session cookies secure. Certbot's timer renews the certificate and a deployment hook reloads Nginx. Nginx trusts Cloudflare's published proxy IP ranges for the visitor address; those ranges must be kept current if Cloudflare changes them.

Before releasing image uploads, set or verify `client_max_body_size 12m;` for the Nginx location serving `/request.php`. Keep the existing submission rate limit. Validate and reload Nginx, then test an image upload through the public URL.

Quote requests are stored in the server's `lion-home-services_requests` Docker volume. A backup for the volume has not been configured. From the server, inspect requests with `cd /opt/lion-home-services && docker compose exec web cat /var/lib/lion/requests/requests.jsonl`. This file and the upload directories contain private customer information. The deployment check created an identifiable `Website QA` test request.

## ChatGPT Sites design preview

[Shareable preview](https://lion-home-services-preview.tkdforever.chatgpt.site)

The separate static preview lives in `sites/lion-home-services-preview/` and is accessible to anyone with its link. It preserves the design and browser interactions, but the quote form is visibly disabled because Sites does not run PHP. No saved requests or session tokens are included.

To refresh the preview from the running local PHP app:

```sh
node scripts/export-sites-preview.mjs
```

Publish that preview directory using its existing `.openai/hosting.json` identity. The main PHP/Docker project continues to run independently.

## GitHub Actions deployment

The PHP site is deployed from the `main` branch of [ARACOOOL/handyman](https://github.com/ARACOOOL/handyman). A push to `main` builds and checks the PHP image in GitHub Actions, then sends that exact revision to the server. The workflow can also be started manually from the repository's Actions tab. The server builds the new image before changing the running files, checks the local health endpoint, and attempts to restore the previous version if activation fails. Deployments are serialized.

The deployment uses the repository secrets `DEPLOY_HOST`, `DEPLOY_SSH_KEY`, and `DEPLOY_KNOWN_HOSTS`. Its dedicated SSH key is restricted to the server's installed `/usr/local/sbin/lion-deploy` command. `scripts/deploy-server.sh` is the source for that command; changes to it require a separate, reviewed server installation. Keep the key and server configuration private. The existing `.env` and `lion-home-services_requests` volume are preserved; deployments do not back up requests or configure notifications.

The server's Nginx proxy sets `X-Forwarded-Proto: https`; Apache uses that trusted proxy header to set secure session cookies. The application port must remain bound to localhost so external visitors cannot bypass the proxy. The Sites preview remains a separate repository and is not included in this workflow.
