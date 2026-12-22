// Runs after `expo export -p web`: injects the production CSP into dist/index.html and writes
// the service worker. Never used in dev, where Metro HMR needs a looser policy.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fr } from "../src/i18n/fr.ts";
import { productionOrigins } from "../src/services/ai/providers/config.ts";

const csp = [
  "default-src 'self'",
  "script-src 'self'",
  // react-native-web injects its styles at runtime.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' ${productionOrigins().join(" ")}`,
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join("; ");

const file = "dist/index.html";
const html = readFileSync(file, "utf8");
if (!html.includes("<head>")) throw new Error(`${file}: <head> not found, CSP not injected`);
if (html.includes("Content-Security-Policy")) throw new Error(`${file}: CSP already present`);
writeFileSync(
  file,
  html.replace("<head>", `<head><meta http-equiv="Content-Security-Policy" content="${csp}" />`),
);
console.log(`CSP injected into ${file}`);

const escapeHtml = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const privacyBody = fr.privacy.sections
  .map((section) => `<h2>${escapeHtml(section.title)}</h2><p>${escapeHtml(section.body)}</p>`)
  .join("");
writeFileSync(
  "dist/privacy.html",
  `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(fr.privacy.title)} – Contopia</title><style>body{font-family:-apple-system,"Segoe UI",sans-serif;max-width:40rem;margin:2rem auto;padding:0 1rem;color:#1F2933;background:#FFF8EC;line-height:1.5}h1,h2{color:#1F3A5F}a{color:#1F3A5F}</style></head><body><h1>${escapeHtml(fr.privacy.title)}</h1><p>${escapeHtml(fr.privacy.updated)}</p><p>${escapeHtml(fr.privacy.intro)}</p>${privacyBody}<p><a href="/">${escapeHtml(fr.notFound.backHome)}</a></p></body></html>`,
);
console.log("privacy.html written");

// Service worker: precaches every exported file; its version is a hash of their contents.
const SKIPPED = new Set(["sw.js", "metadata.json"]);
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => relative("dist", join(entry.parentPath, entry.name)).split(sep).join("/"))
  .filter((path) => !SKIPPED.has(path))
  .sort();
const hash = createHash("sha256");
for (const path of files) hash.update(path).update(readFileSync(join("dist", path)));
const version = hash.digest("hex").slice(0, 12);
const precache = files.map((path) => encodeURI(`/${path}`));
const sw = readFileSync("scripts/sw.template.js", "utf8")
  .replace("__VERSION__", version)
  .replace("__PRECACHE__", JSON.stringify(precache));
if (/__(VERSION|PRECACHE)__/.test(sw)) throw new Error("sw.js: placeholder left unreplaced");
writeFileSync("dist/sw.js", sw);
console.log(`Service worker ${version}: ${precache.length} files precached`);
