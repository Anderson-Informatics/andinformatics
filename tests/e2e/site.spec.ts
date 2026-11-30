import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function mockVerification(
  page: Page,
  mode: "success" | "blocked" | "expired" = "success",
) {
  await page.route("https://challenges.cloudflare.com/**", (route) => {
    if (mode === "blocked") return route.abort();
    return route.fulfill({
      contentType: "application/javascript",
      body: `
      window.turnstile = {
        render(element, options) {
          window.testVerificationOptions = options;
          const text = document.createElement('span'); text.textContent = 'Security verification'; element.append(text);
          if ('${mode}' !== 'expired') options.callback('mock-token');
          return 'test-widget';
        },
        remove() { document.querySelectorAll('.turnstile-target').forEach(el => el.replaceChildren()); },
        reset() { window.testVerificationOptions.callback('refreshed-token'); }
      };
    `,
    });
  });
}
async function openContact(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Get in touch" }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
}
async function fillForm(page: Page) {
  await page.getByLabel("Your name").fill("A Visitor");
  await page.getByLabel("Email address").fill("visitor@example.org");
  await page
    .getByLabel("What would you like to work on?")
    .fill("Help us connect the information our team works with.");
}

test("page is accessible, responsive, and opens from every CTA", async ({
  page,
}) => {
  await mockVerification(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Thoughtful solutions for complex information challenges.",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  const buttons = page.getByRole("button", { name: "Get in touch" });
  for (let i = 0; i < (await buttons.count()); i++) {
    await buttons.nth(i).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Close panel" }).click();
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(buttons.nth(i)).toBeFocused();
  }
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("button", { name: "Privacy", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Your privacy" }),
  ).toBeVisible();
  await expect(page.getByText("How your message is processed")).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("hero typography stays balanced and notebook labels fit at desktop and mobile sizes", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Get in touch" }).first(),
  ).toBeEnabled();
  await expect(page.locator(".context-note > path.note-outline")).toHaveCount(
    4,
  );
  await expect(page.locator(".solution-note > rect.note-outline")).toHaveCount(
    3,
  );
  const grid = await page.locator(".hero-art svg").evaluate((el) => {
    const pattern = el.querySelector("#dots")!;
    const dot = pattern.querySelector("circle")!;
    return {
      step: Number(pattern.getAttribute("height")),
      x: Number(dot.getAttribute("cx")),
      y: Number(dot.getAttribute("cy")),
      cards: [...el.querySelectorAll(".solution-note > rect.note-outline")].map(
        (card) => ({
          x: Number(card.getAttribute("x")),
          y: Number(card.getAttribute("y")),
          width: Number(card.getAttribute("width")),
          height: Number(card.getAttribute("height")),
        }),
      ),
    };
  });
  for (const [index, card] of grid.cards.entries()) {
    expect((card.x - grid.x) % grid.step).toBe(0);
    expect((card.y - grid.y) % grid.step).toBe(0);
    expect(card.width).toBe(7 * grid.step);
    expect(card.height).toBe(3 * grid.step);
    if (index)
      expect(card.y - grid.cards[index - 1]!.y - card.height).toBe(
        2 * grid.step,
      );
  }
  for (const outline of await page.locator(".hero-art .note-outline").all()) {
    await expect(outline).toHaveCSS("fill", "none");
  }
  for (const width of [1920, 1280, 900, 390, 320]) {
    await page.setViewportSize({ width, height: 1080 });
    await page.evaluate(() => document.fonts.ready);
    if (width === 1920) {
      expect(
        await page
          .locator("h1")
          .evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
      ).toBeLessThanOrEqual(68);
    }
    if (width <= 390) {
      const heading = await page.locator("h1").evaluate((el) => ({
        height: el.getBoundingClientRect().height,
        size: parseFloat(getComputedStyle(el).fontSize),
      }));
      expect(heading.height).toBeLessThan(heading.size * 3.5);
    }
    const captions = page.locator(".art-caption");
    await expect(captions).toHaveCount(2);
    for (const caption of await captions.all()) {
      expect(
        await caption.evaluate((el) => getComputedStyle(el).fontFamily),
      ).toContain("DM Sans");
      expect(
        await caption.evaluate((el) =>
          parseFloat(getComputedStyle(el).fontSize),
        ),
      ).toBeGreaterThanOrEqual(17);
    }
    const labelsFit = await page.locator(".hero-art svg").evaluate((el) => {
      const paper = el
        .querySelector<SVGGraphicsElement>(".notebook-paper")!
        .getBBox();
      const inside = (text: DOMRect, box: DOMRect) =>
        text.x >= box.x &&
        text.y >= box.y &&
        text.x + text.width <= box.x + box.width &&
        text.y + text.height <= box.y + box.height;
      return [
        ...el.querySelectorAll<SVGGraphicsElement>(
          ".context-note text, .solution-note text, .art-caption",
        ),
      ].every((label) => {
        const text = label.getBBox();
        if (label.classList.contains("art-caption")) return inside(text, paper);
        const boxes = [
          ...label
            .closest(".context-note, .solution-note")!
            .querySelectorAll<SVGGraphicsElement>(".note-outline"),
        ];
        return (
          getComputedStyle(label).fontFamily.includes("Caveat") &&
          parseFloat(getComputedStyle(label).fontSize) >= 22 &&
          boxes.some((rect) => inside(text, rect.getBBox()))
        );
      });
    });
    expect(labelsFit).toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
});

test("contact traps keyboard focus, supports Escape, preserves text and reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mockVerification(page);
  await openContact(page);
  const close = page.getByRole("button", { name: "Close panel" });
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    page.getByRole("button", { name: "Send message" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.getByLabel("Your name").fill("Keep my name");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(
    page.getByRole("button", { name: "Get in touch" }).first(),
  ).toBeFocused();
  await page.getByRole("button", { name: "Get in touch" }).first().click();
  await expect(page.getByLabel("Your name")).toHaveValue("Keep my name");
  expect(
    await page
      .getByRole("dialog")
      .evaluate((el) => parseFloat(getComputedStyle(el).animationDuration)),
  ).toBeLessThan(0.01);
});

test("validates, handles provider failure, preserves input, and submits once", async ({
  page,
}) => {
  await mockVerification(page);
  let calls = 0;
  await page.route("**/api/contact", async (route) => {
    calls++;
    await new Promise((resolve) => setTimeout(resolve, 100));
    await route.fulfill({
      status: calls === 1 ? 503 : 200,
      json: { ok: calls > 1 },
    });
  });
  await openContact(page);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("alert")).toContainText("Please enter your name");
  await fillForm(page);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(
    page.getByText("Your message could not be submitted.", { exact: false }),
  ).toBeVisible();
  await expect(page.getByLabel("Your name")).toHaveValue("A Visitor");
  await page.getByRole("button", { name: "Send message" }).dblclick();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Your message has been submitted" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "A thoughtful next step." }),
  ).toBeVisible();
  expect(calls).toBe(2);
});

test("blocked security scripts cannot submit and give a retry path", async ({
  page,
}) => {
  await mockVerification(page, "blocked");
  await openContact(page);
  await expect(
    page.getByText("Verification could not load.", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Send message" }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Retry verification" }),
  ).toBeVisible();
});

test("expired verification blocks submission until refreshed", async ({
  page,
}) => {
  await mockVerification(page);
  await openContact(page);
  await expect(
    page.getByRole("button", { name: "Send message" }),
  ).toBeEnabled();
  await page.evaluate(() => {
    const scope = window as unknown as {
      testVerificationOptions: { "error-callback": () => void };
    };
    scope.testVerificationOptions["error-callback"]();
  });
  await expect(
    page.getByRole("button", { name: "Send message" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Retry verification" }).click();
  await expect(
    page.getByRole("button", { name: "Send message" }),
  ).toBeEnabled();
});

test("final Manrope wordmark matches line widths with a slight optical offset", async ({
  page,
}) => {
  await page.goto("/?wordmark=editorial");
  await expect(
    page.getByRole("button", { name: "Get in touch" }).first(),
  ).toBeEnabled();
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => document.fonts.ready);
    const typography = await page.locator(".wordmark").evaluate((el) => {
      const name = el.querySelector<HTMLElement>(".wordmark-name")!;
      const sub = el.querySelector<HTMLElement>(".wordmark-sub")!;
      const first = sub.firstElementChild!.getBoundingClientRect();
      const last = sub.lastElementChild!.getBoundingClientRect();
      const top = name.getBoundingClientRect();
      return {
        nameFont: getComputedStyle(name).fontFamily,
        subFont: getComputedStyle(sub).fontFamily,
        offset: first.left - top.left,
        rightDifference: last.right - top.right,
        widthDifference: top.width - (last.right - first.left),
        letters: sub.textContent,
      };
    });
    expect(typography.nameFont).toContain("Manrope");
    expect(typography.nameFont).toBe(typography.subFont);
    expect(typography.offset).toBeGreaterThan(0);
    expect(typography.offset).toBeLessThan(1.5);
    expect(Math.abs(typography.rightDifference)).toBeLessThan(0.5);
    expect(typography.widthDifference).toBeLessThan(1.5);
    expect(typography.letters).toBe("INFORMATICS");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await expect(page.locator(".context-note")).toHaveCount(4);
  await expect(page.locator(".context-note").last()).toContainText(
    /Data\s*sources/,
  );
  await expect(page.locator(".closing-motif")).toBeAttached();
  await expect(page.locator(".closing-line")).toHaveCount(0);
  await expect(
    page.getByText("described without client-identifying details", {
      exact: false,
    }),
  ).toHaveCount(0);
});

test("320px layout has no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await mockVerification(page);
  await openContact(page);
  expect(
    await page
      .getByRole("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await page.getByRole("button", { name: "Close panel" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
