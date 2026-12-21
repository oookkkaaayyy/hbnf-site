import { createHash } from "node:crypto";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDir = path.join(projectRoot, "dist");
const publicFiles = [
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

const cloudflareInjection =
  /<script>\(function\(\)\{function c\(\).*?\/cdn-cgi\/challenge-platform.*?<\/script>/gs;

await rm(outputDir, { recursive: true, force: true });
await mkdir(outputDir, { recursive: true });

const manifest = {
  project: "hbnf-site",
  built_at: new Date().toISOString(),
  files: {}
};

for (const relativePath of publicFiles) {
  const sourcePath = path.join(projectRoot, relativePath);
  const destinationPath = path.join(outputDir, relativePath);

  if (relativePath.endsWith(".html")) {
    const original = await readFile(sourcePath, "utf8");
    const normalized = original.replace(cloudflareInjection, "");
    await writeFile(destinationPath, normalized);
  } else {
    await cp(sourcePath, destinationPath);
  }

  const bytes = await readFile(destinationPath);
  manifest.files[relativePath] = {
    bytes: bytes.byteLength,
    sha256: createHash("sha256").update(bytes).digest("hex")
  };
}

await writeFile(
  path.join(projectRoot, "release-manifest.json"),
  `${JSON.stringify(manifest, null, 2)}\n`
);

console.log(`Built ${publicFiles.length} public assets in ${outputDir}`);
