// Runs after `expo export -p web`: injects the production CSP into dist/index.html.
// Never used in dev, where Metro HMR needs a looser policy.
import { readFileSync, writeFileSync } from "node:fs";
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
