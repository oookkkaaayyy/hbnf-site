import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const liveOrigin = "https://hbnightflyers.com";
const publicFiles = [
  "index.html",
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

const cloudflareInjection =
  /<script>\(function\(\)\{function c\(\).*?\/cdn-cgi\/challenge-platform.*?<\/script>/gs;
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const normalize = (relativePath, bytes) => {
  if (!relativePath.endsWith(".html")) return bytes;
  return Buffer.from(bytes.toString("utf8").replace(cloudflareInjection, ""));
};

const mismatches = [];

for (const relativePath of publicFiles) {
  const localBytes = normalize(relativePath, await readFile(path.join(projectRoot, relativePath)));
  const response = await fetch(`${liveOrigin}/${relativePath === "index.html" ? "" : relativePath}`, {
    redirect: "follow"
  });
  if (!response.ok) {
    mismatches.push(`${relativePath}: live HTTP ${response.status}`);
    continue;
  }
  const liveBytes = normalize(relativePath, Buffer.from(await response.arrayBuffer()));
  if (hash(localBytes) !== hash(liveBytes)) mismatches.push(`${relativePath}: content differs`);
}

if (mismatches.length) {
  console.error("Live verification failed:");
  for (const mismatch of mismatches) console.error(`- ${mismatch}`);
  process.exitCode = 1;
} else {
  console.log(`Live verification passed: ${publicFiles.length} assets match ${liveOrigin}.`);
}
