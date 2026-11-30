import type { Config } from "@netlify/functions";

export const config: Config = {
  path: "/api/contact",
  rateLimit: {
    windowLimit: 5,
    windowSize: 180,
    aggregateBy: ["ip", "domain"],
    action: "rate_limit",
  },
};

const maxBytes = 16384;
const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const hasControl = (value: string, multiline = false) =>
  [...value].some((char) => {
    const code = char.charCodeAt(0);
    return (
      code === 127 || (code < 32 && !(multiline && [9, 10, 13].includes(code)))
    );
  });
const singleLine = (value: string) => !hasControl(value);
const reply = (status: number) =>
  Response.json(
    status === 200
      ? { ok: true }
      : {
          ok: false,
          message: "Unable to submit this message. Please try again later.",
        },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        ...(status === 405 ? { Allow: "POST" } : {}),
      },
    },
  );

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    return text + decoder.decode();
  } finally {
    reader.releaseLock();
  }
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== "POST") return reply(405);
  const env = process.env;
  if (
    env.CONTACT_ENABLED !== "true" ||
    (env.CONTEXT && env.CONTEXT !== "production")
  )
    return reply(503);
  const origins = (env.CONTACT_ALLOWED_ORIGINS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const recipient = env.CONTACT_TO_EMAIL || "";
  const domain = env.MAILGUN_DOMAIN || "";
  const from = env.MAILGUN_FROM_EMAIL || "";
  const apiKey = env.MAILGUN_API_KEY;
  const secret = env.TURNSTILE_SECRET_KEY;
  const region = env.MAILGUN_REGION || "US";
  if (
    !origins.length ||
    !emailPattern.test(recipient) ||
    !singleLine(recipient) ||
    !singleLine(from) ||
    !from ||
    !apiKey ||
    !secret ||
    !/^[a-z0-9.-]+$/i.test(domain) ||
    !["US", "EU", "AU"].includes(region)
  )
    return reply(503);
  let hostname: string;
  try {
    if (origins.some((origin) => new URL(origin).origin !== origin))
      return reply(503);
    const origin = request.headers.get("origin") || "";
    if (!origins.includes(origin)) return reply(403);
    hostname = new URL(origin).hostname;
  } catch {
    return reply(503);
  }
  if (
    request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !==
    "application/json"
  )
    return reply(415);
  const announcedSize = Number(request.headers.get("content-length"));
  if (announcedSize > maxBytes) return reply(413);
  let body: Record<string, unknown>;
  try {
    const text = await readBody(request);
    if (text === null) return reply(413);
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      return reply(400);
    body = parsed as Record<string, unknown>;
  } catch {
    return reply(400);
  }
  const { name, email, organization = "", message, website = "", token } = body;
  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 100 ||
    !singleLine(name) ||
    typeof email !== "string" ||
    email.length > 254 ||
    !emailPattern.test(email.trim()) ||
    !singleLine(email) ||
    typeof organization !== "string" ||
    organization.length > 150 ||
    !singleLine(organization) ||
    typeof message !== "string" ||
    message.trim().length < 10 ||
    message.length > 5000 ||
    hasControl(message, true) ||
    typeof website !== "string" ||
    website !== "" ||
    typeof token !== "string" ||
    !token ||
    token.length > 2048
  )
    return reply(400);

  try {
    const verification = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret, response: token }),
        signal: AbortSignal.timeout(6000),
      },
    );
    if (!verification.ok) return reply(503);
    const result = (await verification.json()) as {
      success?: boolean;
      hostname?: string;
      action?: string;
    } | null;
    if (
      !result ||
      result.success !== true ||
      result.hostname !== hostname ||
      result.action !== "contact"
    )
      return reply(403);

    const form = new FormData();
    form.set("from", from);
    form.set("to", recipient);
    form.set("h:Reply-To", email.trim());
    form.set("subject", "New Anderson Informatics website inquiry");
    form.set(
      "text",
      `Name: ${name.trim()}\nEmail: ${email.trim()}\nOrganization: ${organization.trim() || "Not supplied"}\n\n${message.trim()}`,
    );
    form.set("o:tracking", "no");
    form.set("o:tracking-clicks", "no");
    form.set("o:tracking-opens", "no");
    const apiHost = {
      US: "api.mailgun.net",
      EU: "api.eu.mailgun.net",
      AU: "api.au.mailgun.net",
    }[region]!;
    const response = await fetch(`https://${apiHost}/v3/${domain}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`api:${apiKey}`).toString("base64")}`,
      },
      body: form,
      signal: AbortSignal.timeout(8000),
    });
    return reply(response.ok ? 200 : 503);
  } catch {
    return reply(503);
  }
}
