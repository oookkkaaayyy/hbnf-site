import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const requiredFiles = [
  "index.html",
  "oauth-consent.html",
  "oauth-consent.js",
  "player-account.html",
  "player-account.js",
  "admin.html",
  "glow.html",
  "random.html",
  "skills.html",
  "skins.html",
  "tag-challenge.html",
  "tag-challenge-shared.js",
  "config.js",
  "apple-touch-icon.png"
];

const failures = [];
let strippedInjectionCount = 0;

for (const relativePath of requiredFiles) {
  const absolutePath = path.join(projectRoot, relativePath);
  try {
    const metadata = await stat(absolutePath);
    if (!metadata.isFile()) failures.push(`${relativePath} is not a file`);
  } catch {
    failures.push(`${relativePath} is missing`);
    continue;
  }

  if (!relativePath.endsWith(".html") && relativePath !== "config.js") continue;

  const text = await readFile(absolutePath, "utf8");
  if (/\/cdn-cgi\/challenge-platform/i.test(text)) strippedInjectionCount += 1;
  if (/service[_-]?role/i.test(text)) failures.push(`${relativePath} contains service-role text`);
  if (/-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(text)) {
    failures.push(`${relativePath} contains a private-key block`);
  }
  if (/sk-[A-Za-z0-9_-]{20,}/.test(text)) failures.push(`${relativePath} contains an API-key-like value`);
  if (relativePath.endsWith(".html")) {
    const inlineScripts = Array.from(
      text.matchAll(/<script(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi),
      (match) => match[1],
    );
    inlineScripts.forEach((script, index) => {
      try {
        Function(script);
      } catch (error) {
        failures.push(`${relativePath} inline script ${index + 1} has invalid JavaScript: ${error.message}`);
      }
    });
  }
}

const config = await readFile(path.join(projectRoot, "config.js"), "utf8");
if (!/SUPABASE_URL/.test(config) || !/SUPABASE_ANON_KEY/.test(config)) {
  failures.push("config.js must define the browser-safe Supabase URL and anonymous/publishable key");
}

if (failures.length) {
  console.error("Validation failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Validation passed for ${requiredFiles.length} public assets, including inline JavaScript syntax.`);
  if (strippedInjectionCount) {
    console.log(
      `${strippedInjectionCount} source file(s) contain Cloudflare challenge markup; the build removes it deterministically.`
    );
  }
}
