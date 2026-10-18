// Runs after `expo export -p web`: injects the production CSP into dist/index.html and writes
// the service worker. Never used in dev, where Metro HMR needs a looser policy.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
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
