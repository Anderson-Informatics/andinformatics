import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import handler, { config } from "../../netlify/functions/contact";

const origin = "https://example.com";
const input = {
  name: "A Visitor",
  email: "visitor@example.org",
  organization: "School",
  message: "A thoughtful information challenge.",
  website: "",
  token: "test-token",
};
const request = (body: unknown = input, overrides: RequestInit = {}) =>
  new Request(`${origin}/api/contact`, {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify(body),
    ...overrides,
  });
const fetchMock = vi.fn();
const run = (req = request()) => handler(req);

beforeEach(() => {
  vi.stubEnv("CONTACT_ENABLED", "true");
  vi.stubEnv("CONTACT_ALLOWED_ORIGINS", origin);
  vi.stubEnv("CONTACT_TO_EMAIL", "private-inbox@example.net");
  vi.stubEnv("MAILGUN_API_KEY", "private-test-api-key");
  vi.stubEnv("MAILGUN_DOMAIN", "mail.example.com");
  vi.stubEnv("MAILGUN_FROM_EMAIL", "Website <website@mail.example.com>");
  vi.stubEnv("MAILGUN_REGION", "US");
  vi.stubEnv("TURNSTILE_SECRET_KEY", "private-turnstile-secret");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
  fetchMock.mockResolvedValueOnce(
    Response.json({
      success: true,
      hostname: "example.com",
      action: "contact",
    }),
  );
  fetchMock.mockResolvedValueOnce(
    Response.json({ id: "accepted", message: "Queued" }),
  );
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("contact endpoint", () => {
  it("declares platform rate limiting on the single API route", () => {
    expect(config.path).toBe("/api/contact");
    expect(config.rateLimit).toMatchObject({
      windowLimit: 5,
      windowSize: 180,
      aggregateBy: ["ip", "domain"],
    });
  });
  it("only sends after verified challenge; recipient and headers are backend controlled", async () => {
    const response = await run(
      request({
        ...input,
        to: "attacker@example.org",
        from: "attacker@example.org",
      }),
    );
    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const [url, options] = fetchMock.mock.calls[1]!;
    expect(url).toBe("https://api.mailgun.net/v3/mail.example.com/messages");
    expect(options.body.get("to")).toBe("private-inbox@example.net");
    expect(options.body.get("h:Reply-To")).toBe(input.email);
    expect(options.body.get("from")).toBe("Website <website@mail.example.com>");
    expect(options.body.get("o:tracking")).toBe("no");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.text()).not.toMatch(/private|mailgun|example\.net/);
  });
  it.each([
    [{ ...input, name: "" }, 400],
    [{ ...input, email: "invalid" }, 400],
    [{ ...input, email: "valid@example.org\r\nBcc: other@example.org" }, 400],
    [{ ...input, name: "Name\r\nHeader" }, 400],
    [{ ...input, organization: "x".repeat(151) }, 400],
    [{ ...input, message: "short" }, 400],
    [{ ...input, message: "x".repeat(5001) }, 400],
    [{ ...input, token: "" }, 400],
    [{ ...input, token: "x".repeat(2049) }, 400],
    [{ ...input, website: "spam" }, 400],
    [null, 400],
    [[], 400],
  ])(
    "rejects invalid body without contacting providers: %j",
    async (body, status) => {
      expect((await run(request(body))).status).toBe(status);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );
  it("rejects unsupported method", async () => {
    expect((await run(new Request(`${origin}/api/contact`))).status).toBe(405);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("rejects unsupported content type", async () => {
    expect(
      (
        await run(
          request(input, { headers: { origin, "content-type": "text/plain" } }),
        )
      ).status,
    ).toBe(415);
  });
  it("rejects absent and disallowed origins", async () => {
    for (const value of ["", "https://other.example.com"]) {
      expect(
        (
          await run(
            request(input, {
              headers: { origin: value, "content-type": "application/json" },
            }),
          )
        ).status,
      ).toBe(403);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("rejects malformed JSON", async () => {
    expect((await run(request(input, { body: "{bad" }))).status).toBe(400);
  });
  it("limits streamed bytes even without content-length", async () => {
    expect(
      (await run(request(input, { body: "x".repeat(17000) }))).status,
    ).toBe(413);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("limits announced body size", async () => {
    expect(
      (
        await run(
          request(input, {
            headers: {
              origin,
              "content-type": "application/json",
              "content-length": "17000",
            },
          }),
        )
      ).status,
    ).toBe(413);
  });
  it.each([
    { success: false, "error-codes": ["timeout-or-duplicate"] },
    { success: true, hostname: "evil.example.com", action: "contact" },
    { success: true, hostname: "example.com", action: "login" },
    { success: false },
    null,
  ])(
    "fails closed for invalid, expired, replayed or unexpected verification: %j",
    async (verification) => {
      fetchMock.mockReset().mockResolvedValueOnce(Response.json(verification));
      expect((await run()).status).toBe(403);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    },
  );
  it("does not send when verification fails concurrently", async () => {
    fetchMock
      .mockReset()
      .mockImplementation(async () =>
        Response.json({
          success: false,
          "error-codes": ["timeout-or-duplicate"],
        }),
      );
    expect((await Promise.all([run(), run()])).map((r) => r.status)).toEqual([
      403, 403,
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it("fails closed on verification timeout", async () => {
    fetchMock
      .mockReset()
      .mockRejectedValueOnce(
        new DOMException("private provider detail", "TimeoutError"),
      );
    const response = await run();
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("private");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it("fails closed on provider HTTP failure", async () => {
    fetchMock
      .mockReset()
      .mockResolvedValueOnce(
        new Response("private provider detail", { status: 500 }),
      );
    expect((await run()).status).toBe(503);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it("does not retry ambiguous mail failures or reveal provider details", async () => {
    fetchMock
      .mockReset()
      .mockResolvedValueOnce(
        Response.json({
          success: true,
          hostname: "example.com",
          action: "contact",
        }),
      )
      .mockRejectedValueOnce(new Error("private-inbox@example.net"));
    const response = await run();
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("private");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it("does not report success on Mailgun rejection", async () => {
    fetchMock
      .mockReset()
      .mockResolvedValueOnce(
        Response.json({
          success: true,
          hostname: "example.com",
          action: "contact",
        }),
      )
      .mockResolvedValueOnce(new Response("private error", { status: 400 }));
    expect((await run()).status).toBe(503);
  });
  it("uses the configured regional endpoint", async () => {
    vi.stubEnv("MAILGUN_REGION", "EU");
    expect((await run()).status).toBe(200);
    expect(fetchMock.mock.calls[1]![0]).toContain("api.eu.mailgun.net");
  });
  it("stays disabled until explicitly enabled", async () => {
    vi.stubEnv("CONTACT_ENABLED", "false");
    expect((await run()).status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("does not fall back to production credentials in deploy previews", async () => {
    vi.stubEnv("CONTEXT", "deploy-preview");
    expect((await run()).status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("fails closed for missing configuration", async () => {
    vi.stubEnv("MAILGUN_API_KEY", "");
    expect((await run()).status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
