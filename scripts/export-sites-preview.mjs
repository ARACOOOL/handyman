import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const destination = path.join(root, "sites/lion-home-services-preview/dist");
const appURL = process.env.LION_LOCAL_URL ?? "http://localhost:8088/";
const [response, projectsResponse] = await Promise.all([
  fetch(new URL("/", appURL)),
  fetch(new URL("/projects.php", appURL)),
]);
if (!response.ok) throw new Error(`Local PHP site returned ${response.status}`);
if (!projectsResponse.ok) throw new Error(`Local Projects page returned ${projectsResponse.status}`);
let html = await response.text();
const projects = (await projectsResponse.text())
  .replace(/\s*<link rel="canonical"[^>]+>/, "")
  .replace(/\s*<a class="text-link" href="\/privacy\.php">Privacy Policy<\/a>/, "");
if (/name="csrf"|\/request\.php|<\?php|analytics-script/.test(projects)) {
  throw new Error("Projects preview contains PHP request state or analytics");
}
html = html
  .replace('href="/projects.php"', 'href="/projects.html"')
  .replace(/\s*<script id="analytics-script"[^>]*><\/script>/, "")
  .replace(/\s*<aside id="analytics-notice"[\s\S]*?<\/aside>/, "")
  .replace(/<br><button id="analytics-settings"[^>]*>[^<]*<\/button>/, "")
  .replace(/\s*<p class="quote-privacy">.*?<\/p>/, "")
  .replace(/<br><a href="\/privacy\.php">Privacy Policy<\/a>/, "")
  .replace(/\s*<input type="hidden" name="csrf"[^>]+>/, "")
  .replace(/\s*<div class="honeypot"[^>]*>.*?<\/div>/, "")
  .replace('method="post" action="/request.php" enctype="multipart/form-data"', 'aria-describedby="preview-notice"')
  .replace('<div class="form-grid">', '<p id="preview-notice" class="preview-notice">Design preview only. This form does not send or save requests.</p><fieldset class="preview-fields" disabled><div class="form-grid">')
  .replace('<button class="button button-dark form-submit" type="submit"><span>Request a quote</span>', '<button class="button button-dark form-submit" type="button" disabled><span>Preview only</span>')
  .replace('No commitment. Just a conversation about your home.', 'Request submissions are disabled in this design preview.')
  .replace(/(<p class="form-footnote">[^<]+<\/p>)/, '$1</fieldset>')
  .replace('Your project request has been saved. Thank you for telling us what your home needs.', 'This is a design preview. No request has been sent or saved.');
if (html.includes('name="csrf"') || html.includes('/request.php') || html.includes('<?php')) throw new Error("Preview still contains PHP request state");
await mkdir(destination, { recursive: true });
await cp(path.join(root, "public/assets"), path.join(destination, "assets"), { recursive: true });
await writeFile(path.join(destination, "index.html"), html);
await writeFile(path.join(destination, "projects.html"), projects);
const javascript = await readFile(path.join(root, "public/assets/site.js"), "utf8");
const marker = '  form.addEventListener("submit", async';
const split = javascript.indexOf(marker);
const end = javascript.indexOf("\n})();", split);
if (split < 0 || end < 0) throw new Error("Could not locate PHP form handler");
const safeJavascript = javascript.slice(0, split)
  + '  form.addEventListener("submit", event => event.preventDefault());'
  + javascript.slice(end);
await writeFile(path.join(destination, "assets/site.js"), safeJavascript);
const css = await readFile(path.join(destination, "assets/site.css"), "utf8");
await writeFile(path.join(destination, "assets/site.css"), css + '\n.preview-notice{font-size:12px;line-height:1.7;color:var(--text);padding:12px 14px;border:1px solid var(--line);border-radius:8px;margin-bottom:20px;background:var(--panel)}.preview-fields{border:0;margin:0;padding:0;min-width:0}.preview-fields .form-submit:disabled{cursor:default;opacity:.8}.preview-fields input,.preview-fields textarea,.preview-fields select{opacity:1;-webkit-text-fill-color:var(--muted)}\n');
console.log(`Static design preview exported to ${destination}`);
