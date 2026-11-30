import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = ".output/public";
const hashes = new Set();
async function inspect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await inspect(path);
    else if (entry.name.endsWith(".html")) {
      const html = await readFile(path, "utf8");
      for (const [, attributes, content] of html.matchAll(
        /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
      )) {
        if (!/\bsrc\s*=/.test(attributes) && content)
          hashes.add(
            `'sha256-${createHash("sha256").update(content).digest("base64")}'`,
          );
      }
    }
    if (/\.pdf$/i.test(entry.name))
      throw new Error("Source documents must not be published");
  }
}
await inspect(root);
const licenses = await Promise.all(
  ["dm-sans", "libre-caslon-display", "manrope", "caveat"].map((name) =>
    readFile(`node_modules/@fontsource/${name}/LICENSE`, "utf8"),
  ),
);
await writeFile(join(root, "font-licenses.txt"), licenses.join("\n\n"));
const policy = [
  "default-src 'self'",
  `script-src 'self' https://challenges.cloudflare.com ${[...hashes].join(" ")}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://challenges.cloudflare.com",
  "frame-src https://challenges.cloudflare.com",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");
const preview =
  !process.env.SITE_URL ||
  (!!process.env.CONTEXT && process.env.CONTEXT !== "production");
await writeFile(
  join(root, "_headers"),
  `/*\n  Content-Security-Policy: ${policy}\n${preview ? "  X-Robots-Tag: noindex, nofollow\n" : ""}`,
);
if (preview) {
  await writeFile(join(root, "robots.txt"), "User-agent: *\nDisallow: /\n");
} else {
  const url = new URL(process.env.SITE_URL);
  if (
    url.protocol !== "https:" ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw new Error("SITE_URL must be a production HTTPS origin");
  await writeFile(
    join(root, "robots.txt"),
    `User-agent: *\nAllow: /\nSitemap: ${url.origin}/sitemap.xml\n`,
  );
  await writeFile(
    join(root, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url.origin}/</loc></url></urlset>`,
  );
}
