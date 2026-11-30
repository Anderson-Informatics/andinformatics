import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = ".output/public";
describe.skipIf(!existsSync(root))("generated static artifacts", () => {
  it("includes all inline scripts in the CSP hash allowlist", () => {
    const headers = readFileSync(join(root, "_headers"), "utf8");
    for (const name of ["index.html", "404.html", "200.html"]) {
      const html = readFileSync(join(root, name), "utf8");
      for (const [, attrs, body] of html.matchAll(
        /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
      )) {
        if (!/\bsrc\s*=/.test(attrs) && body)
          expect(headers).toContain(
            `sha256-${createHash("sha256").update(body).digest("base64")}`,
          );
      }
    }
    expect(headers).not.toContain("script-src 'unsafe-inline'");
    expect(headers).toContain("frame-ancestors 'none'");
  });
  it("contains no source packet, recipient address, or backend credentials", () => {
    const inspect = (directory: string) => {
      for (const file of readdirSync(directory, { withFileTypes: true })) {
        const path = join(directory, file.name);
        if (file.isDirectory()) inspect(path);
        else {
          expect(file.name).not.toMatch(/\.pdf$|AI_Logo|^\.env/i);
          if (/\.(html|js|json|css|txt|svg)$/.test(file.name)) {
            const text = readFileSync(path, "utf8");
            expect(text).not.toMatch(
              /[\w.+-]+@andinformatics\.com|CONTACT_TO_EMAIL|MAILGUN_API_KEY|TURNSTILE_SECRET_KEY/,
            );
          }
        }
      }
    };
    inspect(root);
  });
  it("publishes crawlable business content and no mailto link", () => {
    const html = readFileSync(join(root, "index.html"), "utf8");
    expect(html).toContain("Thoughtful solutions for");
    expect(html).toContain("Anderson Informatics");
    expect(html).not.toContain("mailto:");
  });
});
